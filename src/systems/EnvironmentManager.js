import * as THREE from 'three';
import gsap from 'gsap';
import { createCloudPuffTexture, createSoftGlowTexture } from '../utils/threeHelpers';

export const ATMOSPHERE_PRESETS = {
  day: {
    skyTop: '#89C5EE',
    skyHorizon: '#E9F7FF',
    fogColor: '#DCF0FB',
    fogDensity: 0.011,
    sunColor: '#FFF5E0',
    sunIntensity: 1.5,
    sunPos: [18, 24, -18],
    hemiSky: '#DFF2FF',
    hemiGround: '#7B9B72',
    hemiIntensity: 1.05,
    waterColor: '#76B5D8',
    moonOpacity: 0.1,
    starOpacity: 0.0,
    fireflyOpacity: 0.12,
    sunSpriteOpacity: 0.9,
    sunSpriteY: 19,
  },
  village: {
    skyTop: '#95CBF0',
    skyHorizon: '#FFF3E8',
    fogColor: '#F3EEEB',
    fogDensity: 0.011,
    sunColor: '#FFF0DA',
    sunIntensity: 1.45,
    sunPos: [20, 22, -14],
    hemiSky: '#F8F2EE',
    hemiGround: '#8CA381',
    hemiIntensity: 1.08,
    waterColor: '#81BBD9',
    moonOpacity: 0.12,
    starOpacity: 0.0,
    fireflyOpacity: 0.15,
    sunSpriteOpacity: 0.85,
    sunSpriteY: 17,
  },
  sunset: {
    skyTop: '#5E6FA8',
    skyHorizon: '#FFB99E',
    fogColor: '#F4BEAD',
    fogDensity: 0.013,
    sunColor: '#FFAF84',
    sunIntensity: 1.42,
    sunPos: [0, 6.5, -44],
    hemiSky: '#FFD2BC',
    hemiGround: '#6C6470',
    hemiIntensity: 0.92,
    waterColor: '#DE9B99',
    moonOpacity: 0.45,
    starOpacity: 0.35,
    fireflyOpacity: 0.55,
    sunSpriteOpacity: 0.95,
    sunSpriteY: 5.5,
  },
  night: {
    skyTop: '#0D182F',
    skyHorizon: '#23365E',
    fogColor: '#172747',
    fogDensity: 0.014,
    sunColor: '#C9D3FA',
    sunIntensity: 0.78,
    sunPos: [-22, 18, 12],
    hemiSky: '#5C6CA8',
    hemiGround: '#1D2940',
    hemiIntensity: 0.82,
    waterColor: '#233B6A',
    moonOpacity: 1.0,
    starOpacity: 0.95,
    fireflyOpacity: 0.98,
    sunSpriteOpacity: 0.0,
    sunSpriteY: -8,
  },
  secret: {
    skyTop: '#2E2B5F',
    skyHorizon: '#ECAFC3',
    fogColor: '#6E5D8F',
    fogDensity: 0.012,
    sunColor: '#FFE5EC',
    sunIntensity: 1.15,
    sunPos: [8, 16, 24],
    hemiSky: '#E9D6F8',
    hemiGround: '#5F7765',
    hemiIntensity: 0.98,
    waterColor: '#7B7BB5',
    moonOpacity: 0.75,
    starOpacity: 0.72,
    fireflyOpacity: 0.92,
    sunSpriteOpacity: 0.35,
    sunSpriteY: 8,
  },
};

export class EnvironmentManager {
  constructor(scene, quality = 'medium') {
    this.scene = scene;
    this.currentMode = 'day';
    this.clouds = [];

    const preset = ATMOSPHERE_PRESETS.day;
    scene.fog = new THREE.FogExp2(preset.fogColor, preset.fogDensity);

    // Sky Dome Shader
    this.skyUniforms = {
      uTopColor: { value: new THREE.Color(preset.skyTop) },
      uHorizonColor: { value: new THREE.Color(preset.skyHorizon) },
    };

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(85, 32, 20),
      new THREE.ShaderMaterial({
        uniforms: this.skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uHorizonColor;
          varying vec3 vWorldPos;
          void main() {
            float h = clamp((vWorldPos.y + 6.0) / 52.0, 0.0, 1.0);
            vec3 col = mix(uHorizonColor, uTopColor, smoothstep(0.0, 0.85, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    scene.add(skyDome);

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(preset.hemiSky, preset.hemiGround, preset.hemiIntensity);
    scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(preset.sunColor, preset.sunIntensity);
    this.sunLight.position.set(...preset.sunPos);
    if (quality !== 'low') {
      this.sunLight.castShadow = true;
      const mapSize = quality === 'high' ? 2048 : 1024;
      this.sunLight.shadow.mapSize.set(mapSize, mapSize);
      this.sunLight.shadow.camera.near = 2;
      this.sunLight.shadow.camera.far = 95;
      this.sunLight.shadow.camera.left = -38;
      this.sunLight.shadow.camera.right = 38;
      this.sunLight.shadow.camera.top = 38;
      this.sunLight.shadow.camera.bottom = -38;
    }
    scene.add(this.sunLight);

    // Sun Visual Sprite
    const sunTex = createSoftGlowTexture('rgba(255, 245, 215, 0.96)', 'rgba(255, 190, 150, 0)');
    this.sunSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: sunTex, transparent: true, opacity: preset.sunSpriteOpacity, depthWrite: false })
    );
    this.sunSprite.position.set(0, preset.sunSpriteY, -54);
    this.sunSprite.scale.set(16, 16, 1);
    scene.add(this.sunSprite);

    // Crescent Moon + Halo
    const moonGroup = new THREE.Group();
    moonGroup.position.set(-28, 22, -32);
    this.moonDisc = new THREE.Mesh(
      new THREE.CircleGeometry(2.5, 32),
      new THREE.MeshBasicMaterial({ color: 0xe9eafb, transparent: true, opacity: preset.moonOpacity })
    );
    this.moonDisc.lookAt(0, 0, 0);
    const moonHaloTex = createSoftGlowTexture('rgba(233, 234, 251, 0.8)', 'rgba(201, 185, 232, 0)');
    this.moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: moonHaloTex, transparent: true, opacity: preset.moonOpacity * 0.8, depthWrite: false })
    );
    this.moonHalo.scale.set(13, 13, 1);
    moonGroup.add(this.moonHalo, this.moonDisc);
    scene.add(moonGroup);

    // Starfield
    const starCount = quality === 'low' ? 120 : 240;
    const starGeom = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.43;
      const r = 72;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 4;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starMat = new THREE.PointsMaterial({
      map: createSoftGlowTexture('rgba(233, 234, 251, 1)', 'rgba(233, 234, 251, 0)'),
      size: 0.85,
      transparent: true,
      opacity: preset.starOpacity,
      depthWrite: false,
    });
    scene.add(new THREE.Points(starGeom, this.starMat));

    // Drifting Clouds
    const cloudCount = quality === 'low' ? 8 : quality === 'medium' ? 14 : 18;
    const cloudTex = createCloudPuffTexture('#F8FCFF');
    for (let i = 0; i < cloudCount; i++) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.65, depthWrite: false })
      );
      const scale = 8 + (i % 4) * 3;
      sprite.scale.set(scale * 1.9, scale * 0.85, 1);
      sprite.position.set(-48 + (i / cloudCount) * 96, 17 + (i % 4) * 2.5, -42 + (i % 5) * 18);
      sprite.userData = { speed: 0.35 + (i % 3) * 0.16 };
      scene.add(sprite);
      this.clouds.push(sprite);
    }
  }

  transitionTo(modeKey, waterUniformsList = [], fireflyMat = null, duration = 2.0) {
    if (this.currentMode === modeKey) return;
    this.currentMode = modeKey;
    const target = ATMOSPHERE_PRESETS[modeKey] || ATMOSPHERE_PRESETS.day;

    const topC = new THREE.Color(target.skyTop);
    const horC = new THREE.Color(target.skyHorizon);
    const fogC = new THREE.Color(target.fogColor);
    const sunC = new THREE.Color(target.sunColor);
    const hemiSkyC = new THREE.Color(target.hemiSky);
    const hemiGroundC = new THREE.Color(target.hemiGround);
    const waterC = new THREE.Color(target.waterColor);

    gsap.to(this.skyUniforms.uTopColor.value, { r: topC.r, g: topC.g, b: topC.b, duration, ease: 'power2.inOut' });
    gsap.to(this.skyUniforms.uHorizonColor.value, { r: horC.r, g: horC.g, b: horC.b, duration, ease: 'power2.inOut' });
    gsap.to(this.scene.fog.color, { r: fogC.r, g: fogC.g, b: fogC.b, duration, ease: 'power2.inOut' });
    gsap.to(this.scene.fog, { density: target.fogDensity, duration });

    gsap.to(this.sunLight.color, { r: sunC.r, g: sunC.g, b: sunC.b, duration });
    gsap.to(this.sunLight, { intensity: target.sunIntensity, duration });
    gsap.to(this.sunLight.position, {
      x: target.sunPos[0],
      y: target.sunPos[1],
      z: target.sunPos[2],
      duration,
      ease: 'power2.inOut',
    });

    gsap.to(this.hemiLight.color, { r: hemiSkyC.r, g: hemiSkyC.g, b: hemiSkyC.b, duration });
    gsap.to(this.hemiLight.groundColor, { r: hemiGroundC.r, g: hemiGroundC.g, b: hemiGroundC.b, duration });
    gsap.to(this.hemiLight, { intensity: target.hemiIntensity, duration });

    gsap.to(this.sunSprite.material, { opacity: target.sunSpriteOpacity, duration: duration * 0.8 });
    gsap.to(this.sunSprite.position, { y: target.sunSpriteY, duration, ease: 'power2.inOut' });

    gsap.to(this.moonDisc.material, { opacity: target.moonOpacity, duration });
    gsap.to(this.moonHalo.material, { opacity: target.moonOpacity * 0.8, duration });
    gsap.to(this.starMat, { opacity: target.starOpacity, duration });

    waterUniformsList.forEach((wu) => {
      if (wu?.uWaterColor?.value) {
        gsap.to(wu.uWaterColor.value, { r: waterC.r, g: waterC.g, b: waterC.b, duration });
      }
      if (wu?.uMoonGlow) {
        gsap.to(wu.uMoonGlow, { value: modeKey === 'night' ? 1.0 : modeKey === 'sunset' ? 0.65 : 0.22, duration });
      }
    });

    if (fireflyMat) {
      gsap.to(fireflyMat, { opacity: target.fireflyOpacity, duration });
    }
  }

  update(dt) {
    this.clouds.forEach((c) => {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 50) c.position.x = -50;
    });
  }
}
