import * as THREE from 'three';
import gsap from 'gsap';
import { createCloudPuffTexture, createSoftGlowTexture } from '../utils/threeHelpers';

export const ATMOSPHERE_PRESETS = {
  day: {
    skyTop: '#5FA8E6',
    skyMid: '#9FD4F7',
    skyHorizon: '#EFF8FF',
    sunGlowColor: '#FFF4D6',
    sunDir: [0.35, 0.58, -0.73],
    sunHaloStrength: 0.45,
    fogColor: '#DCEFF9',
    fogDensity: 0.0062,
    sunColor: '#FFF6E3',
    sunIntensity: 1.55,
    sunPos: [18, 26, -24],
    hemiSky: '#DDF1FF',
    hemiGround: '#6B8D63',
    hemiIntensity: 1.0,
    cloudTint: '#FFFFFF',
    cloudOpacity: 0.72,
    waterColor: '#5B9FC7',
    moonOpacity: 0.24,
    moonSkyTint: '#9FD4F7',
    starOpacity: 0.0,
    fireflyOpacity: 0.12,
  },
  village: {
    skyTop: '#6DB3EB',
    skyMid: '#B8DFF8',
    skyHorizon: '#FFF3E8',
    sunGlowColor: '#FFE8CE',
    sunDir: [0.42, 0.5, -0.75],
    sunHaloStrength: 0.5,
    fogColor: '#F2ECE7',
    fogDensity: 0.0062,
    sunColor: '#FFF1DB',
    sunIntensity: 1.5,
    sunPos: [20, 22, -16],
    hemiSky: '#F8F2EE',
    hemiGround: '#829978',
    hemiIntensity: 1.05,
    cloudTint: '#FFF8F3',
    cloudOpacity: 0.74,
    waterColor: '#69A8CA',
    moonOpacity: 0.22,
    moonSkyTint: '#B8DFF8',
    starOpacity: 0.0,
    fireflyOpacity: 0.18,
  },
  sunset: {
    skyTop: '#2E3B6E',
    skyMid: '#BA7B9A',
    skyHorizon: '#FFB68A',
    sunGlowColor: '#FFD6A5',
    sunDir: [0.0, 0.11, -0.99],
    sunHaloStrength: 1.15,
    fogColor: '#E8A89A',
    fogDensity: 0.0072,
    sunColor: '#FFAC7A',
    sunIntensity: 1.65,
    sunPos: [0, 5.5, -48],
    hemiSky: '#FFCAB0',
    hemiGround: '#595061',
    hemiIntensity: 0.88,
    cloudTint: '#FFD2B8',
    cloudOpacity: 0.82,
    waterColor: '#B87B8C',
    moonOpacity: 0.55,
    moonSkyTint: '#8C6E9B',
    starOpacity: 0.35,
    fireflyOpacity: 0.65,
  },
  night: {
    skyTop: '#070F22',
    skyMid: '#132245',
    skyHorizon: '#2D487D',
    sunGlowColor: '#6478B8',
    sunDir: [-0.45, 0.34, -0.82],
    sunHaloStrength: 0.15,
    fogColor: '#1E325C',
    fogDensity: 0.0068,
    sunColor: '#C9D6FF',
    sunIntensity: 0.92,
    sunPos: [-22, 20, -24],
    hemiSky: '#687EC2',
    hemiGround: '#1D2C45',
    hemiIntensity: 0.84,
    cloudTint: '#4D6496',
    cloudOpacity: 0.52,
    waterColor: '#1C3159',
    moonOpacity: 1.0,
    moonSkyTint: '#16284F',
    starOpacity: 0.98,
    fireflyOpacity: 1.0,
  },
  secret: {
    skyTop: '#23204E',
    skyMid: '#7C5D99',
    skyHorizon: '#F2B5CA',
    sunGlowColor: '#FFE0EC',
    sunDir: [0.22, 0.28, 0.93],
    sunHaloStrength: 0.68,
    fogColor: '#766196',
    fogDensity: 0.0068,
    sunColor: '#FFE6EE',
    sunIntensity: 1.2,
    sunPos: [8, 16, 26],
    hemiSky: '#E9D6F8',
    hemiGround: '#597262',
    hemiIntensity: 0.96,
    cloudTint: '#F2D3E6',
    cloudOpacity: 0.7,
    waterColor: '#686CA8',
    moonOpacity: 0.85,
    moonSkyTint: '#624B85',
    starOpacity: 0.75,
    fireflyOpacity: 0.95,
  },
};

/**
 * Generates realistic lunar maria + multi-scale crater albedo and bump textures.
 */
function createRealisticMoonTextures() {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#E6E7F2';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Dark lunar maria patches
  const maria = [
    [160, 190, 88, 0.34],
    [255, 160, 74, 0.28],
    [325, 225, 95, 0.32],
    [210, 295, 68, 0.26],
    [360, 145, 58, 0.25],
    [120, 290, 52, 0.22],
  ];
  maria.forEach(([x, y, r, alpha]) => {
    const g = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
    g.addColorStop(0, `rgba(128, 134, 162, ${alpha})`);
    g.addColorStop(0.65, `rgba(148, 154, 180, ${alpha * 0.6})`);
    g.addColorStop(1, 'rgba(230, 231, 242, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Deterministic pseudo-random craters with rims & shadows
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 95; i++) {
    const cx = 30 + rand() * (size - 60);
    const cy = 30 + rand() * (size - 60);
    const cr = 4 + Math.pow(rand(), 2) * 26;

    // Albedo depression + rim
    const ag = ctx.createRadialGradient(cx, cy, cr * 0.15, cx, cy, cr);
    ag.addColorStop(0, 'rgba(130, 136, 165, 0.26)');
    ag.addColorStop(0.75, 'rgba(165, 170, 195, 0.12)');
    ag.addColorStop(0.92, 'rgba(250, 250, 255, 0.22)');
    ag.addColorStop(1, 'rgba(230, 231, 242, 0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();

    // Bump depression + raised rim
    const bg = bctx.createRadialGradient(cx, cy, cr * 0.1, cx, cy, cr);
    bg.addColorStop(0, 'rgba(40, 40, 40, 0.65)');
    bg.addColorStop(0.76, 'rgba(95, 95, 95, 0.45)');
    bg.addColorStop(0.92, 'rgba(220, 220, 220, 0.7)');
    bg.addColorStop(1, 'rgba(128, 128, 128, 0)');
    bctx.fillStyle = bg;
    bctx.beginPath();
    bctx.arc(cx, cy, cr, 0, Math.PI * 2);
    bctx.fill();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  map.needsUpdate = true;
  bumpMap.needsUpdate = true;
  return { map, bumpMap };
}

export class EnvironmentManager {
  constructor(scene, quality = 'medium') {
    this.scene = scene;
    this.currentMode = 'day';
    this.clouds = [];

    const preset = ATMOSPHERE_PRESETS.day;
    scene.fog = new THREE.FogExp2(preset.fogColor, preset.fogDensity);

    // Realistic Atmospheric Scattering Sky Dome
    this.skyUniforms = {
      uTopColor: { value: new THREE.Color(preset.skyTop) },
      uMidColor: { value: new THREE.Color(preset.skyMid) },
      uHorizonColor: { value: new THREE.Color(preset.skyHorizon) },
      uSunGlowColor: { value: new THREE.Color(preset.sunGlowColor) },
      uSunDir: { value: new THREE.Vector3(...preset.sunDir).normalize() },
      uSunHaloStrength: { value: preset.sunHaloStrength },
    };

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(92, 40, 24),
      new THREE.ShaderMaterial({
        uniforms: this.skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `
          varying vec3 vWorldDir;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldDir = normalize(wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uMidColor;
          uniform vec3 uHorizonColor;
          uniform vec3 uSunGlowColor;
          uniform vec3 uSunDir;
          uniform float uSunHaloStrength;
          varying vec3 vWorldDir;

          void main() {
            vec3 dir = normalize(vWorldDir);
            float h = clamp(dir.y, 0.0, 1.0);

            vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
            col = mix(col, uTopColor, smoothstep(0.24, 0.85, h));

            // Mie forward scattering solar aureole + crisp soft sun disc
            float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
            float broadGlow = pow(sunDot, 5.0) * 0.42 * uSunHaloStrength;
            float tightGlow = pow(sunDot, 42.0) * 0.65 * uSunHaloStrength;
            float sunDisc = smoothstep(0.9982, 0.9994, sunDot) * uSunHaloStrength;

            col += uSunGlowColor * (broadGlow + tightGlow);
            col = mix(col, vec3(1.0, 0.97, 0.9), clamp(sunDisc, 0.0, 1.0));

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
      this.sunLight.shadow.bias = -0.0005;
    }
    scene.add(this.sunLight);

    // Realistic 3D Cratered Moon Sphere with Custom Celestial Shader (immune to scene fog & never black-hole dark)
    const moonGroup = new THREE.Group();
    moonGroup.position.set(-24, 21, -46);

    const { map: moonMap, bumpMap: moonBump } = createRealisticMoonTextures();
    this.moonUniforms = {
      uMap: { value: moonMap },
      uBump: { value: moonBump },
      uOpacity: { value: preset.moonOpacity },
      uSkyTint: { value: new THREE.Color(preset.moonSkyTint) },
      uLightDir: { value: new THREE.Vector3(0.72, 0.35, 0.58).normalize() },
    };

    this.moonMat = new THREE.ShaderMaterial({
      uniforms: this.moonUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormalWorld;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform sampler2D uBump;
        uniform float uOpacity;
        uniform vec3 uSkyTint;
        uniform vec3 uLightDir;
        varying vec2 vUv;
        varying vec3 vNormalWorld;
        varying vec3 vViewDir;

        void main() {
          vec3 texCol = texture2D(uMap, vUv).rgb;
          float craterBump = texture2D(uBump, vUv).r;

          // Subtle crater relief shading
          vec3 n = normalize(vNormalWorld);
          float ndotl = dot(n, normalize(uLightDir));
          float lit = smoothstep(-0.18, 0.55, ndotl);
          float relief = 0.85 + (craterBump - 0.5) * 0.45;

          // Earthshine on unlit crescent limb + translucent sky blend so dark side never looks like a black hole
          vec3 litMoon = texCol * relief * vec3(1.02, 1.01, 1.06);
          vec3 earthshine = mix(uSkyTint * 1.15, texCol * 0.42 + uSkyTint * 0.65, 0.45);
          vec3 finalCol = mix(earthshine, litMoon, lit);

          // Soft atmospheric rim glow on lit edge
          float fresnel = pow(1.0 - max(dot(n, normalize(vViewDir)), 0.0), 3.0);
          finalCol += vec3(0.85, 0.88, 1.0) * fresnel * 0.28 * lit;

          float alpha = mix(uOpacity * 0.45, uOpacity, lit);
          gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 1.0));
        }
      `,
    });

    this.moonSphere = new THREE.Mesh(new THREE.SphereGeometry(3.3, 44, 34), this.moonMat);
    this.moonSphere.rotation.y = 0.45;

    const moonHaloTex = createSoftGlowTexture('rgba(233, 234, 251, 0.65)', 'rgba(180, 192, 245, 0)');
    this.moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: moonHaloTex, transparent: true, opacity: preset.moonOpacity * 0.7, depthWrite: false })
    );
    this.moonHalo.scale.set(14.5, 14.5, 1);
    moonGroup.add(this.moonHalo, this.moonSphere);
    scene.add(moonGroup);

    // Twinkling Starfield
    const starCount = quality === 'low' ? 140 : 280;
    const starGeom = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 76;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 4;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starMat = new THREE.PointsMaterial({
      map: createSoftGlowTexture('rgba(233, 234, 251, 1)', 'rgba(233, 234, 251, 0)'),
      size: 0.9,
      transparent: true,
      opacity: preset.starOpacity,
      depthWrite: false,
    });
    scene.add(new THREE.Points(starGeom, this.starMat));

    // Multi-layered Soft Volumetric-Feel Clouds
    const cloudCount = quality === 'low' ? 10 : quality === 'medium' ? 16 : 22;
    const cloudTex = createCloudPuffTexture('#FFFFFF');
    for (let i = 0; i < cloudCount; i++) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: cloudTex,
          color: new THREE.Color(preset.cloudTint),
          transparent: true,
          opacity: preset.cloudOpacity,
          depthWrite: false,
        })
      );
      const scale = 9 + (i % 4) * 3.2;
      sprite.scale.set(scale * 2.0, scale * 0.85, 1);
      sprite.position.set(-50 + (i / cloudCount) * 100, 16 + (i % 4) * 2.6, -48 + (i % 5) * 19);
      sprite.userData = { speed: 0.35 + (i % 3) * 0.16 };
      scene.add(sprite);
      this.clouds.push(sprite);
    }
  }

  transitionTo(modeKey, waterUniformsList = [], fireflyMat = null, duration = 2.1) {
    if (this.currentMode === modeKey) return;
    this.currentMode = modeKey;
    const target = ATMOSPHERE_PRESETS[modeKey] || ATMOSPHERE_PRESETS.day;

    const topC = new THREE.Color(target.skyTop);
    const midC = new THREE.Color(target.skyMid);
    const horC = new THREE.Color(target.skyHorizon);
    const sunGlowC = new THREE.Color(target.sunGlowColor);
    const fogC = new THREE.Color(target.fogColor);
    const sunC = new THREE.Color(target.sunColor);
    const hemiSkyC = new THREE.Color(target.hemiSky);
    const hemiGroundC = new THREE.Color(target.hemiGround);
    const cloudC = new THREE.Color(target.cloudTint);
    const waterC = new THREE.Color(target.waterColor);
    const sunDir = new THREE.Vector3(...target.sunDir).normalize();

    gsap.to(this.skyUniforms.uTopColor.value, { r: topC.r, g: topC.g, b: topC.b, duration, ease: 'power2.inOut' });
    gsap.to(this.skyUniforms.uMidColor.value, { r: midC.r, g: midC.g, b: midC.b, duration, ease: 'power2.inOut' });
    gsap.to(this.skyUniforms.uHorizonColor.value, { r: horC.r, g: horC.g, b: horC.b, duration, ease: 'power2.inOut' });
    gsap.to(this.skyUniforms.uSunGlowColor.value, { r: sunGlowC.r, g: sunGlowC.g, b: sunGlowC.b, duration });
    gsap.to(this.skyUniforms.uSunDir.value, { x: sunDir.x, y: sunDir.y, z: sunDir.z, duration, ease: 'power2.inOut' });
    gsap.to(this.skyUniforms.uSunHaloStrength, { value: target.sunHaloStrength, duration });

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

    this.clouds.forEach((c) => {
      gsap.to(c.material.color, { r: cloudC.r, g: cloudC.g, b: cloudC.b, duration });
      gsap.to(c.material, { opacity: target.cloudOpacity, duration });
    });

    const moonSkyC = new THREE.Color(target.moonSkyTint);
    gsap.to(this.moonUniforms.uOpacity, { value: target.moonOpacity, duration });
    gsap.to(this.moonUniforms.uSkyTint.value, { r: moonSkyC.r, g: moonSkyC.g, b: moonSkyC.b, duration });
    gsap.to(this.moonHalo.material, { opacity: target.moonOpacity * 0.7, duration });
    gsap.to(this.starMat, { opacity: target.starOpacity, duration });

    waterUniformsList.forEach((wu) => {
      if (wu?.uWaterColor?.value) {
        gsap.to(wu.uWaterColor.value, { r: waterC.r, g: waterC.g, b: waterC.b, duration });
      }
      if (wu?.uMoonGlow) {
        gsap.to(wu.uMoonGlow, {
          value: modeKey === 'night' ? 1.0 : modeKey === 'sunset' ? 0.82 : 0.25,
          duration,
        });
      }
    });

    if (fireflyMat) {
      gsap.to(fireflyMat, { opacity: target.fireflyOpacity, duration });
    }
  }

  update(dt) {
    this.clouds.forEach((c) => {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 52) c.position.x = -52;
    });
    if (this.moonSphere) {
      this.moonSphere.rotation.y += dt * 0.015;
    }
  }
}
