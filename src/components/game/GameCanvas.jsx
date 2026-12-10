import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { buildWorldScene } from '../../scenes/WorldScene';
import { getAreaAtPosition, getWorldHeight } from '../../scenes/WorldTerrain';
import { PlayerController } from '../../systems/PlayerController';
import { CameraController } from '../../systems/CameraController';
import { InteractionManager } from '../../systems/InteractionManager';
import { disposeThreeResources } from '../../utils/threeHelpers';
import { prefersReducedMotion } from '../../utils/webgl';

export default function GameCanvas({
  screen,
  saveState,
  activeOverlay,
  dialogueOpen,
  iceCreamShopOpen,
  joystickRef,
  cinematicEvent,
  onClearCinematic,
  onAreaChange,
  onPlayerMove,
  onNearbyChange,
  onInteract,
  onTriggerObjective,
  onToggleJournal,
  onToggleInventory,
  onTogglePause,
  onReady,
}) {
  const mountRef = useRef(null);
  const worldRef = useRef(null);
  const playerCtrlRef = useRef(null);
  const camCtrlRef = useRef(null);
  const cameraObjRef = useRef(null);

  const screenRef = useRef(screen);
  const saveRef = useRef(saveState);
  const pausedInputRef = useRef(false);
  const areaRef = useRef('meadow');

  const callbacksRef = useRef({
    onAreaChange,
    onPlayerMove,
    onNearbyChange,
    onInteract,
    onTriggerObjective,
    onToggleJournal,
    onToggleInventory,
    onTogglePause,
    onClearCinematic,
    onReady,
  });

  useEffect(() => {
    callbacksRef.current = {
      onAreaChange,
      onPlayerMove,
      onNearbyChange,
      onInteract,
      onTriggerObjective,
      onToggleJournal,
      onToggleInventory,
      onTogglePause,
      onClearCinematic,
      onReady,
    };
  });

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  useEffect(() => {
    saveRef.current = saveState;
    if (worldRef.current?.village) {
      const flavorColorMap = {
        strawberry: '#F4A6B8',
        vanilla: '#FFF5E4',
        chocolate: '#7A5042',
        blueberry: '#9CBCE8',
      };
      worldRef.current.village.setFlavorColor(flavorColorMap[saveState.selectedFlavor] || '#F4A6B8');
    }
  }, [saveState]);

  useEffect(() => {
    pausedInputRef.current =
      screen !== 'playing' || !!activeOverlay || dialogueOpen || iceCreamShopOpen;
  }, [screen, activeOverlay, dialogueOpen, iceCreamShopOpen]);

  // Trigger GSAP Cinematic Sequences (Welcome fly-in, Sunset Viewpoint, Moonlight, Secret Garden Finale)
  useEffect(() => {
    if (!cinematicEvent || !camCtrlRef.current || !cameraObjRef.current || !worldRef.current) return;

    const camCtrl = camCtrlRef.current;
    const camera = cameraObjRef.current;
    const world = worldRef.current;
    const player = playerCtrlRef.current?.mesh;
    const reduced = prefersReducedMotion();

    if (cinematicEvent.type === 'reset_camera' && player) {
      player.position.set(0, getWorldHeight(0, 12.5), 12.5);
      player.rotation.y = Math.PI;
      camCtrl.reset(player.position);
      callbacksRef.current.onClearCinematic();
      return;
    }

    if (cinematicEvent.type === 'welcome' && player) {
      player.position.set(0, getWorldHeight(0, 12.5), 12.5);
      player.rotation.y = Math.PI;
      camCtrl.isCinematic = true;
      const anim = {
        cx: camera.position.x,
        cy: camera.position.y,
        cz: camera.position.z,
        tx: 0,
        ty: 1.5,
        tz: 6,
      };
      gsap.to(anim, {
        cx: 0,
        cy: getWorldHeight(0, 12.5) + 3.4,
        cz: 18.8,
        tx: 0,
        ty: getWorldHeight(0, 12.5) + 1.1,
        tz: 12.5,
        duration: reduced ? 0.1 : 2.1,
        ease: 'power3.inOut',
        onUpdate: () => {
          camera.position.set(anim.cx, anim.cy, anim.cz);
          camera.lookAt(anim.tx, anim.ty, anim.tz);
        },
        onComplete: () => {
          camCtrl.reset(player.position);
          camCtrl.isCinematic = false;
          callbacksRef.current.onClearCinematic();
        },
      });
    } else if (cinematicEvent.type === 'sunset') {
      world.setAtmosphere('sunset');
      camCtrl.isCinematic = true;
      const anim = {
        cx: camera.position.x,
        cy: camera.position.y,
        cz: camera.position.z,
      };
      gsap.to(anim, {
        cx: 0,
        cy: getWorldHeight(0, -25.5) + 3.8,
        cz: -18.5,
        duration: reduced ? 0.1 : 2.0,
        ease: 'power2.inOut',
        onUpdate: () => {
          camera.position.set(anim.cx, anim.cy, anim.cz);
          camera.lookAt(0, getWorldHeight(0, -25.5) + 2.2, -38);
        },
        onComplete: () => {
          setTimeout(() => {
            camCtrl.isCinematic = false;
            callbacksRef.current.onClearCinematic();
          }, 1200);
        },
      });
    } else if (cinematicEvent.type === 'moonlight') {
      world.setAtmosphere('night');
      camCtrl.isCinematic = true;
      const anim = {
        cx: camera.position.x,
        cy: camera.position.y,
        cz: camera.position.z,
      };
      gsap.to(anim, {
        cx: -26,
        cy: 4.5,
        cz: 11.5,
        duration: reduced ? 0.1 : 2.0,
        ease: 'power2.inOut',
        onUpdate: () => {
          camera.position.set(anim.cx, anim.cy, anim.cz);
          camera.lookAt(-26, 2.2, -2);
        },
        onComplete: () => {
          setTimeout(() => {
            camCtrl.isCinematic = false;
            callbacksRef.current.onClearCinematic();
          }, 1200);
        },
      });
    } else if (cinematicEvent.type === 'finale' && player) {
      world.setAtmosphere('secret');
      camCtrl.isCinematic = true;

      const tl = gsap.timeline({
        onComplete: () => {
          camCtrl.isCinematic = false;
          callbacksRef.current.onClearCinematic();
        },
      });

      // Walk character gently near gift box & move camera close
      tl.to(player.position, {
        x: -1.4,
        z: 33.4,
        y: getWorldHeight(-1.4, 33.4),
        duration: reduced ? 0.1 : 1.3,
        ease: 'power2.out',
      })
        .to(
          camera.position,
          {
            x: 2.8,
            y: getWorldHeight(0, 34.8) + 2.6,
            z: 39.2,
            duration: reduced ? 0.1 : 1.6,
            ease: 'power2.inOut',
            onUpdate: () => camera.lookAt(0, getWorldHeight(0, 34.8) + 1.1, 34.8),
          },
          0
        )
        // Open gift box lid
        .to(world.secret.lidGroup.rotation, {
          x: -1.8,
          duration: 0.9,
          ease: 'back.out(1.4)',
        })
        // Bloom the 3D bouquet out of the gift box!
        .add(() => {
          world.secret.finaleBouquet.visible = true;
        })
        .to(world.secret.finaleBouquet.scale, {
          x: 1.5,
          y: 1.5,
          z: 1.5,
          duration: 1.4,
          ease: 'elastic.out(1, 0.65)',
        });
    }
  }, [cinematicEvent]);

  // Main Three.js World Lifecycle
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const quality = saveRef.current.settings.quality || 'medium';
    const reduced = prefersReducedMotion();
    const dprCap = quality === 'low' ? 1 : quality === 'medium' ? 1.5 : 2;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      54,
      container.clientWidth / container.clientHeight,
      0.1,
      160
    );
    cameraObjRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: quality !== 'low',
      powerPreference: 'high-performance',
    });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(container.clientWidth, container.clientHeight);
    if (quality !== 'low') {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    container.appendChild(renderer.domElement);

    const world = buildWorldScene(scene, quality);
    worldRef.current = world;

    const playerCtrl = new PlayerController(world.playerMesh, saveRef.current.playerPosition);
    playerCtrlRef.current = playerCtrl;

    const camCtrl = new CameraController(camera);
    camCtrl.reset(playerCtrl.mesh.position);
    camCtrlRef.current = camCtrl;

    const interactionMgr = new InteractionManager();
    interactionMgr.setInteractables(world.interactables);

    // Input listeners
    const keys = new Set();
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastNearbyId = null;

    const dom = renderer.domElement;
    const onPointerDown = (e) => {
      if (pausedInputRef.current) return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!isDragging || pausedInputRef.current) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      camCtrl.rotate(dx, dy);
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onWheel = (e) => {
      if (pausedInputRef.current) return;
      e.preventDefault();
      camCtrl.zoom(e.deltaY);
    };

    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'escape' && screenRef.current === 'playing') {
        callbacksRef.current.onTogglePause();
        return;
      }
      if (pausedInputRef.current) return;

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      if (k === 'j') {
        callbacksRef.current.onToggleJournal();
        return;
      }
      if (k === 'i') {
        callbacksRef.current.onToggleInventory();
        return;
      }
      if (k === 'e') {
        const near = interactionMgr.findNearest(playerCtrl.mesh.position, saveRef.current);
        if (near) callbacksRef.current.onInteract(near);
        return;
      }
      keys.add(k);
    };
    const onKeyUp = (e) => {
      keys.delete(e.key.toLowerCase());
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let tabHidden = document.visibilityState === 'hidden';
    const onVis = () => {
      tabHidden = document.visibilityState === 'hidden';
    };
    document.addEventListener('visibilitychange', onVis);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    callbacksRef.current.onReady?.();

    const clock = new THREE.Clock();
    let rafId = 0;
    let saveAccumulator = 0;
    let bridgeDone = (saveRef.current.objectives.cross_bridge || 0) >= 1;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (tabHidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (screenRef.current === 'menu') {
        camCtrl.updateMenuOrbit(reduced ? 0 : dt, playerCtrl.mesh.position);
      } else if (!pausedInputRef.current) {
        const input = {
          forward: keys.has('w') || keys.has('arrowup') ? 1 : 0,
          backward: keys.has('s') || keys.has('arrowdown') ? 1 : 0,
          left: keys.has('a') || keys.has('arrowleft') ? 1 : 0,
          right: keys.has('d') || keys.has('arrowright') ? 1 : 0,
          run: keys.has('shift'),
          joyX: joystickRef.current?.x || 0,
          joyY: joystickRef.current?.y || 0,
        };

        const secretUnlocked = saveRef.current.unlockedAreas.includes('secret');
        playerCtrl.update(dt, elapsed, input, camCtrl.yaw, world.colliders, secretUnlocked);
        camCtrl.updateFollow(dt, playerCtrl.mesh.position, world.colliders);

        // Area detection & dynamic atmosphere transition
        const nextArea = getAreaAtPosition(playerCtrl.mesh.position.x, playerCtrl.mesh.position.z);
        if (nextArea !== areaRef.current) {
          areaRef.current = nextArea;
          callbacksRef.current.onAreaChange(nextArea);
          const atmosMap = {
            meadow: 'day',
            village: 'village',
            sunset: 'sunset',
            moonlight: 'night',
            secret: 'secret',
          };
          world.setAtmosphere(atmosMap[nextArea] || 'day');
        }

        // Mission 04 bridge crossing check
        if (
          !bridgeDone &&
          saveRef.current.currentMissionId === 'mission_04' &&
          playerCtrl.mesh.position.x < -28.5 &&
          Math.abs(playerCtrl.mesh.position.z - 4) < 2.2
        ) {
          bridgeDone = true;
          callbacksRef.current.onTriggerObjective('cross_bridge', 1, 'cross_bridge_done');
        }

        // Interaction proximity check
        const nearest = interactionMgr.findNearest(playerCtrl.mesh.position, saveRef.current);
        if ((nearest?.id || null) !== lastNearbyId) {
          lastNearbyId = nearest?.id || null;
          callbacksRef.current.onNearbyChange(nearest);
        }

        // Periodically save player position (every 0.6s) to avoid React re-render overhead
        saveAccumulator += dt;
        if (saveAccumulator >= 0.6) {
          saveAccumulator = 0;
          callbacksRef.current.onPlayerMove({
            x: Number(playerCtrl.mesh.position.x.toFixed(2)),
            z: Number(playerCtrl.mesh.position.z.toFixed(2)),
            yaw: Number(playerCtrl.mesh.rotation.y.toFixed(2)),
          });
        }
      }

      world.update(dt, elapsed, playerCtrl.mesh.position, saveRef.current);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
      disposeThreeResources(scene, renderer);
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [saveState.settings.quality, joystickRef]);

  return <div ref={mountRef} className="fixed inset-0 z-10 touch-none" />;
}
