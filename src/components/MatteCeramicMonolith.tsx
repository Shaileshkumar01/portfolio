import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme, type Theme } from '../context/ThemeContext';

const THEME_PALETTES: Record<
  Theme,
  {
    baseColor: number;
    midColor: number;
    rimColor: number;
    rimStrength: number;
    grainStrength: number;
    reticleColor: number;
    dashedOpacity: number;
    ticksOpacity: number;
    meridianOpacity: number;
  }
> = {
  dark: {
    baseColor: 0x0d0d10,
    midColor: 0x32323a,
    rimColor: 0xe5e5e7,
    rimStrength: 0.72,
    grainStrength: 0.032,
    reticleColor: 0xe4e4e7,
    dashedOpacity: 0.34,
    ticksOpacity: 0.48,
    meridianOpacity: 0.14,
  },
  light: {
    baseColor: 0xd6d4cc,
    midColor: 0xf8f7f3,
    rimColor: 0x1f1f26,
    rimStrength: 0.42,
    grainStrength: 0.026,
    reticleColor: 0x18181b,
    dashedOpacity: 0.32,
    ticksOpacity: 0.45,
    meridianOpacity: 0.15,
  },
};

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  vec3 displace(vec3 dir, float t) {
    float wave =
      sin(dir.x * 2.4 + t * 1.1) *
      cos(dir.y * 2.3 + t * 0.9) *
      sin(dir.z * 2.4 + t * 0.75);
    float secondary = sin(dir.y * 4.2 - t * 0.65) * 0.25;
    float radius = 1.62 * (1.0 + (wave + secondary) * uAmp);
    return dir * radius;
  }

  void main() {
    vec3 dir = normalize(position);
    vec3 displaced = displace(dir, uTime);

    // Finite-difference tangent-space normal for silky matte studio shading
    vec3 up = abs(dir.y) < 0.98 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent1 = normalize(cross(up, dir));
    vec3 tangent2 = cross(dir, tangent1);

    float eps = 0.012;
    vec3 p1 = displace(normalize(dir + tangent1 * eps), uTime);
    vec3 p2 = displace(normalize(dir + tangent2 * eps), uTime);
    vec3 objNormal = normalize(cross(p1 - displaced, p2 - displaced));
    if (dot(objNormal, dir) < 0.0) {
      objNormal = -objNormal;
    }

    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vNormal = normalize(normalMatrix * objNormal);
    vViewDir = normalize(-mvPos.xyz);
    vLocalPos = displaced;

    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform vec3 uMidColor;
  uniform vec3 uRimColor;
  uniform float uRimStrength;
  uniform float uGrainStrength;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  float hash13(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);

    vec3 keyLight = normalize(vec3(-0.48, 0.60, 0.64));
    vec3 fillLight = normalize(vec3(0.55, -0.35, 0.45));

    float keyDiff = max(dot(N, keyLight), 0.0);
    float fillDiff = max(dot(N, fillLight), 0.0) * 0.22;
    float diffuse = clamp(pow(keyDiff, 1.15) + fillDiff, 0.0, 1.0);

    vec3 surface = mix(uBaseColor, uMidColor, diffuse);

    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.2);
    surface = mix(surface, uRimColor, clamp(rim * uRimStrength, 0.0, 1.0));

    float grain = (hash13(vLocalPos * 42.0) - 0.5) * uGrainStrength;
    surface = clamp(surface + grain, 0.0, 1.0);

    gl_FragColor = vec4(surface, 1.0);
  }
`;

export function MatteCeramicMonolith() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef<Theme>(theme);
  themeRef.current = theme;

  const [webglFailed, setWebglFailed] = useState(false);

  const sceneRefs = useRef<{
    orbMat: THREE.ShaderMaterial;
    dashedMat: THREE.LineDashedMaterial;
    ticksMat: THREE.LineBasicMaterial;
    meridianMat: THREE.LineBasicMaterial;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 600;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.replaceChildren();
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.z = 6.1;

    const monolithGroup = new THREE.Group();
    scene.add(monolithGroup);

    const palette = THEME_PALETTES[themeRef.current];

    // 1. Sculptural Matte Ceramic Orb
    const orbGeo = new THREE.SphereGeometry(1.62, 96, 96);
    const orbMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uAmp: { value: 0.044 },
        uBaseColor: { value: new THREE.Color(palette.baseColor) },
        uMidColor: { value: new THREE.Color(palette.midColor) },
        uRimColor: { value: new THREE.Color(palette.rimColor) },
        uRimStrength: { value: palette.rimStrength },
        uGrainStrength: { value: palette.grainStrength },
      },
    });
    const orbMesh = new THREE.Mesh(orbGeo, orbMat);
    monolithGroup.add(orbMesh);

    // 2. Outer Dashed Equatorial Ring (128 points, radius 2.08)
    const dashedPts: THREE.Vector3[] = [];
    const ringSegments = 128;
    const dashedRadius = 2.08;
    for (let i = 0; i <= ringSegments; i++) {
      const a = (i / ringSegments) * Math.PI * 2;
      dashedPts.push(
        new THREE.Vector3(Math.cos(a) * dashedRadius, Math.sin(a) * dashedRadius, 0)
      );
    }
    const dashedGeo = new THREE.BufferGeometry().setFromPoints(dashedPts);
    const dashedMat = new THREE.LineDashedMaterial({
      color: palette.reticleColor,
      dashSize: 0.075,
      gapSize: 0.14,
      transparent: true,
      opacity: palette.dashedOpacity,
    });
    const dashedRing = new THREE.Line(dashedGeo, dashedMat);
    dashedRing.computeLineDistances();
    monolithGroup.add(dashedRing);

    // 3. Four Orthogonal Crosshair Reticle Ticks (N/S/E/W, radius 1.94 -> 2.24)
    const tickInner = 1.94;
    const tickOuter = 2.24;
    const tickVertices = new Float32Array([
      0, tickInner, 0, 0, tickOuter, 0,
      0, -tickInner, 0, 0, -tickOuter, 0,
      tickInner, 0, 0, tickOuter, 0, 0,
      -tickInner, 0, 0, -tickOuter, 0, 0,
    ]);
    const ticksGeo = new THREE.BufferGeometry();
    ticksGeo.setAttribute('position', new THREE.BufferAttribute(tickVertices, 3));
    const ticksMat = new THREE.LineBasicMaterial({
      color: palette.reticleColor,
      transparent: true,
      opacity: palette.ticksOpacity,
    });
    const ticksLines = new THREE.LineSegments(ticksGeo, ticksMat);
    monolithGroup.add(ticksLines);

    // 4. Subtle Tilted Thin Meridian Hairline Ring (radius 1.96)
    const meridianPts: THREE.Vector3[] = [];
    const meridianRadius = 1.96;
    for (let i = 0; i < ringSegments; i++) {
      const a = (i / ringSegments) * Math.PI * 2;
      meridianPts.push(
        new THREE.Vector3(Math.cos(a) * meridianRadius, Math.sin(a) * meridianRadius, 0)
      );
    }
    const meridianGeo = new THREE.BufferGeometry().setFromPoints(meridianPts);
    const meridianMat = new THREE.LineBasicMaterial({
      color: palette.reticleColor,
      transparent: true,
      opacity: palette.meridianOpacity,
    });
    const meridianRing = new THREE.LineLoop(meridianGeo, meridianMat);
    meridianRing.rotation.x = 1.08;
    meridianRing.rotation.y = 0.42;
    monolithGroup.add(meridianRing);

    sceneRefs.current = { orbMat, dashedMat, ticksMat, meridianMat };

    const pointer = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointer.targetX = nx * 0.42;
      pointer.targetY = ny * 0.34;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            const w = Math.max(entry.contentRect.width, 1);
            const h = Math.max(entry.contentRect.height, 1);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          })
        : null;
    resizeObserver?.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      pointer.currentX += (pointer.targetX - pointer.currentX) * 0.045;
      pointer.currentY += (pointer.targetY - pointer.currentY) * 0.045;

      if (!prefersReducedMotion) {
        orbMat.uniforms.uTime.value = t;
        orbMesh.rotation.y = t * 0.14 + pointer.currentX * 0.9;
        orbMesh.rotation.x = t * 0.07 + pointer.currentY * 0.8;

        dashedRing.rotation.z = -t * 0.05;
        dashedRing.rotation.x = pointer.currentY * 0.28;
        dashedRing.rotation.y = pointer.currentX * 0.28;

        ticksLines.rotation.x = pointer.currentY * 0.22;
        ticksLines.rotation.y = pointer.currentX * 0.22;

        meridianRing.rotation.z = t * 0.08;
        meridianRing.rotation.y = 0.42 + pointer.currentX * 0.55;
        meridianRing.rotation.x = 1.08 + pointer.currentY * 0.45;
      } else {
        orbMat.uniforms.uTime.value = 0.6;
        monolithGroup.rotation.y = pointer.currentX * 0.25;
        monolithGroup.rotation.x = pointer.currentY * 0.2;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      resizeObserver?.disconnect();
      sceneRefs.current = null;

      orbGeo.dispose();
      orbMat.dispose();
      dashedGeo.dispose();
      dashedMat.dispose();
      ticksGeo.dispose();
      ticksMat.dispose();
      meridianGeo.dispose();
      meridianMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const palette = THEME_PALETTES[theme];

    refs.orbMat.uniforms.uBaseColor.value.setHex(palette.baseColor);
    refs.orbMat.uniforms.uMidColor.value.setHex(palette.midColor);
    refs.orbMat.uniforms.uRimColor.value.setHex(palette.rimColor);
    refs.orbMat.uniforms.uRimStrength.value = palette.rimStrength;
    refs.orbMat.uniforms.uGrainStrength.value = palette.grainStrength;

    refs.dashedMat.color.setHex(palette.reticleColor);
    refs.dashedMat.opacity = palette.dashedOpacity;
    refs.ticksMat.color.setHex(palette.reticleColor);
    refs.ticksMat.opacity = palette.ticksOpacity;
    refs.meridianMat.color.setHex(palette.reticleColor);
    refs.meridianMat.opacity = palette.meridianOpacity;
  }, [theme]);

  if (webglFailed) {
    const isDark = theme === 'dark';
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none flex h-full w-full items-center justify-center"
      >
        <svg viewBox="0 0 320 320" className="h-72 w-72 sm:h-96 sm:w-96">
          <defs>
            <radialGradient id="monolith-fallback" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor={isDark ? '#3a3a44' : '#f8f7f3'} />
              <stop offset="72%" stopColor={isDark ? '#121216' : '#d6d4cc'} />
              <stop offset="100%" stopColor={isDark ? '#e5e5e7' : '#1f1f26'} stopOpacity="0.45" />
            </radialGradient>
          </defs>
          <circle
            cx="160"
            cy="160"
            r="128"
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          <line x1="160" y1="18" x2="160" y2="38" stroke="var(--text-muted)" strokeWidth="1" />
          <line x1="160" y1="282" x2="160" y2="302" stroke="var(--text-muted)" strokeWidth="1" />
          <line x1="18" y1="160" x2="38" y2="160" stroke="var(--text-muted)" strokeWidth="1" />
          <line x1="282" y1="160" x2="302" y2="160" stroke="var(--text-muted)" strokeWidth="1" />
          <circle cx="160" cy="160" r="98" fill="url(#monolith-fallback)" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full select-none"
    />
  );
}
