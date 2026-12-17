import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme, type Theme } from '../context/ThemeContext';

const SPREAD_RADIUS = 1.15;

const THEME_PALETTES: Record<
  Theme,
  {
    color: number;
    blending: THREE.Blending;
    opacityScale: number;
  }
> = {
  dark: {
    color: 0xf4f4f8,
    blending: THREE.NormalBlending,
    opacityScale: 1.0,
  },
  light: {
    color: 0x0c0c12,
    blending: THREE.NormalBlending,
    opacityScale: 0.92,
  },
};

const VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aScatter;

  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vWorldY;
  varying float vWorldZ;
  varying float vScatter;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(-mvPos.z, 0.5);
    float boost = 1.0 + aScatter * 0.25;
    float rawSize = aSize * boost * uPixelRatio * (14.5 / dist);
    gl_PointSize = clamp(rawSize, 1.6 * uPixelRatio, 5.2 * uPixelRatio);
    gl_Position = projectionMatrix * mvPos;

    vAlpha = aAlpha;
    vWorldY = position.y;
    vWorldZ = position.z;
    vScatter = aScatter;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uOpacityScale;

  varying float vAlpha;
  varying float vWorldY;
  varying float vWorldZ;
  varying float vScatter;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    float disc = smoothstep(0.5, 0.34, dist);
    float depthAtten = mix(0.28, 1.0, smoothstep(-1.7, 1.6, vWorldZ));
    float scanline = 0.92 + 0.08 * sin(vWorldY * 32.0 - uTime * 2.8);
    float alpha = clamp((vAlpha * depthAtten * scanline + vScatter * 0.28) * disc * uOpacityScale, 0.0, 1.0);

    gl_FragColor = vec4(uColor, alpha);
  }
`;

interface ParticleCloudData {
  count: number;
  basePositions: Float32Array;
  sizes: Float32Array;
  alphas: Float32Array;
  isAmbient: Uint8Array;
  phases: Float32Array;
}

function buildAstronautPointCloud(): ParticleCloudData {
  const pts: Array<{
    x: number;
    y: number;
    z: number;
    size: number;
    alpha: number;
    ambient: number;
    phase: number;
  }> = [];

  const pushPt = (
    x: number,
    y: number,
    z: number,
    size: number,
    alpha: number,
    ambient = 0
  ) => {
    pts.push({ x, y, z, size, alpha, ambient, phase: Math.random() * Math.PI * 2 });
  };

  // 1. Outer Helmet Dome (~2,500 particles across 36 fine horizontal scan-bands + visor cutout)
  const R = 1.48;
  const centerY = 0.25;
  const bands = 36;
  let domeAdded = 0;
  let guard = 0;
  while (domeAdded < 2500 && guard < 18000) {
    guard++;
    const band = domeAdded % bands;
    const phi = ((band + 0.5 + (Math.random() - 0.5) * 0.38) / bands) * Math.PI;
    const theta = Math.random() * Math.PI * 2;
    const r = R + (Math.random() - 0.5) * 0.015;

    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = centerY + r * Math.cos(phi) * 1.04;
    const z = r * Math.sin(phi) * Math.sin(theta);

    // Cut out front curved visor opening
    const vx = x / 1.02;
    const vy = (y - 0.30) / 0.68;
    if (z > 0.35 && vx * vx + vy * vy < 0.92) {
      // Sparse crisp diagonal glass-glint particles across visor
      if (Math.random() < 0.04 && Math.abs(vx * 0.8 + vy * 0.6 - 0.15) < 0.24) {
        pushPt(x * 0.96, y, z * 0.96, 0.85, 0.34);
        domeAdded++;
      }
      continue;
    }

    const rimWeight = Math.abs(z) < 0.35 ? 1.0 : 0.82;
    pushPt(
      x,
      y,
      z,
      0.85 + Math.random() * 0.42,
      (0.45 + Math.random() * 0.42) * rimWeight
    );
    domeAdded++;
  }

  // 2. Luminous Visor Bezel & Upper Sunshield Brow (~760 dense crisp particles)
  for (let i = 0; i < 540; i++) {
    const ang = (i / 540) * Math.PI * 2;
    const jitter = (Math.random() - 0.5) * 0.015;
    const vx = Math.cos(ang) * (1.02 + jitter);
    const vy = 0.30 + Math.sin(ang) * (0.68 + jitter);
    const dyNorm = (vy - centerY) / 1.04;
    const vz = Math.sqrt(Math.max(0.06, R * R - vx * vx - dyNorm * dyNorm));
    pushPt(vx, vy, vz + 0.035, 1.2 + Math.random() * 0.35, 0.92 + Math.random() * 0.08);
  }
  // Upper sunshield brow ridge above visor
  for (let i = 0; i < 220; i++) {
    const t = i / 219;
    const ang = -0.35 * Math.PI + t * 0.7 * Math.PI;
    const vx = Math.sin(ang) * 1.12;
    const vy = 1.06 + Math.cos(ang) * 0.14;
    const dyNorm = (vy - centerY) / 1.04;
    const vz = Math.sqrt(Math.max(0.06, R * R - vx * vx - dyNorm * dyNorm));
    pushPt(vx, vy, vz + 0.07, 1.2 + Math.random() * 0.3, 0.94);
  }

  // 3. Side Comms Pods & Vertical Antenna (~580 particles)
  for (let i = 0; i < 470; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const ang = Math.random() * Math.PI * 2;
    const isRing = i % 3 === 0;
    const podR = isRing ? 0.34 : 0.1 + Math.random() * 0.24;
    const px = side * (1.51 + (isRing ? 0.05 : Math.random() * 0.11));
    const py = 0.18 + Math.sin(ang) * podR;
    const pz = Math.cos(ang) * podR;
    pushPt(px, py, pz, isRing ? 1.25 : 0.95, isRing ? 0.94 : 0.72);
  }
  // Vertical comms antenna on right pod
  for (let i = 0; i < 110; i++) {
    const t = i / 109;
    const ax = 1.64 + (Math.random() - 0.5) * 0.015;
    const ay = 0.35 + t * 1.0;
    const az = -0.08 + (Math.random() - 0.5) * 0.015;
    pushPt(ax, ay, az, t > 0.9 ? 1.55 : 1.05, t > 0.9 ? 1.0 : 0.85);
  }

  // 4. Double-Ring Pressure Collar & Upper Spacesuit Shoulders (~1,060 particles)
  for (let i = 0; i < 460; i++) {
    const ang = (i / 460) * Math.PI * 2 * 2;
    const upper = i < 230;
    const r = (upper ? 1.18 : 1.24) + (Math.random() - 0.5) * 0.015;
    const y = (upper ? -1.12 : -1.24) + (Math.random() - 0.5) * 0.012;
    pushPt(Math.cos(ang) * r, y, Math.sin(ang) * r, 1.22, 0.95);
  }
  for (let i = 0; i < 600; i++) {
    const t = Math.random();
    const ang = Math.random() * Math.PI * 2;
    const y = -1.26 - t * 0.69; // -1.26 -> -1.95
    const rx = 1.26 + t * 0.92;
    const rz = 1.12 + t * 0.25;
    const frontChest = Math.sin(ang) > 0.2 ? 0.88 : 0.62;
    pushPt(
      Math.cos(ang) * rx,
      y,
      Math.sin(ang) * rz,
      0.92 + Math.random() * 0.4,
      frontChest * (0.5 + (1 - t) * 0.45)
    );
  }

  // 5. Ambient Micro-Dust (~300 ultra-fine specks)
  for (let i = 0; i < 300; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.acos(2 * Math.random() - 1);
    const rad = 1.7 + Math.random() * 1.15;
    pushPt(
      rad * Math.sin(v) * Math.cos(u),
      -0.1 + rad * Math.cos(v) * 0.95,
      rad * Math.sin(v) * Math.sin(u),
      0.7 + Math.random() * 0.3,
      0.22 + Math.random() * 0.16,
      1
    );
  }

  const count = pts.length;
  const basePositions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const isAmbient = new Uint8Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const p = pts[i];
    basePositions[i * 3] = p.x;
    basePositions[i * 3 + 1] = p.y;
    basePositions[i * 3 + 2] = p.z;
    sizes[i] = p.size;
    alphas[i] = p.alpha;
    isAmbient[i] = p.ambient;
    phases[i] = p.phase;
  }

  return { count, basePositions, sizes, alphas, isAmbient, phases };
}

export function AstronautHologram() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef<Theme>(theme);
  themeRef.current = theme;

  const [webglFailed, setWebglFailed] = useState(false);

  const matRef = useRef<THREE.ShaderMaterial | null>(null);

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
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    renderer.setPixelRatio(pixelRatio);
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
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, -0.1, 6.4);

    const cloud = buildAstronautPointCloud();
    const { count, basePositions, sizes, alphas, isAmbient, phases } = cloud;

    const positions = new Float32Array(count * 3);
    positions.set(basePositions);
    const offsets = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const scatterAttrArr = new Float32Array(count);

    const geometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    const scatterAttr = new THREE.BufferAttribute(scatterAttrArr, 1);
    geometry.setAttribute('position', posAttr);
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute('aScatter', scatterAttr);

    const palette = THEME_PALETTES[themeRef.current];
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: palette.blending,
      uniforms: {
        uColor: { value: new THREE.Color(palette.color) },
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uOpacityScale: { value: palette.opacityScale },
      },
    });
    matRef.current = material;

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const pointer = {
      ndcX: 0,
      ndcY: 0,
      worldX: 0,
      worldY: 0,
      smoothTiltX: 0,
      smoothTiltY: 0,
      active: false,
    };

    const updateWorldCursor = () => {
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
      const halfW = halfH * camera.aspect;
      pointer.worldX = pointer.ndcX * halfW;
      pointer.worldY = pointer.ndcY * halfH + camera.position.y;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      pointer.ndcX = nx;
      pointer.ndcY = ny;
      pointer.active = Math.abs(nx) <= 1.05 && Math.abs(ny) <= 1.05;
      updateWorldCursor();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            const w = Math.max(entry.contentRect.width, 1);
            const h = Math.max(entry.contentRect.height, 1);
            const pr = Math.min(window.devicePixelRatio || 1, 2);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setPixelRatio(pr);
            renderer.setSize(w, h);
            material.uniforms.uPixelRatio.value = pr;
            updateWorldCursor();
          })
        : null;
    resizeObserver?.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      material.uniforms.uTime.value = prefersReducedMotion ? 0 : t;

      const targetTiltX = pointer.active ? pointer.ndcX * 0.28 : 0;
      const targetTiltY = pointer.active ? -pointer.ndcY * 0.16 : 0;
      pointer.smoothTiltX += (targetTiltX - pointer.smoothTiltX) * 0.05;
      pointer.smoothTiltY += (targetTiltY - pointer.smoothTiltY) * 0.05;

      const ry = (prefersReducedMotion ? -0.25 : Math.sin(t * 0.42) * 0.52) + pointer.smoothTiltX;
      const rx = 0.06 + pointer.smoothTiltY;

      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);

      const spreadSq = SPREAD_RADIUS * SPREAD_RADIUS;

      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        let bx = basePositions[ix];
        let by = basePositions[ix + 1];
        let bz = basePositions[ix + 2];

        if (!prefersReducedMotion && isAmbient[i] === 1) {
          const ph = phases[i];
          bx += Math.sin(t * 0.55 + ph) * 0.08;
          by += Math.cos(t * 0.48 + ph * 1.3) * 0.08;
          bz += Math.sin(t * 0.42 + ph * 0.7) * 0.08;
        }

        // Rotate base coordinate into world space
        const x1 = bx * cy + bz * sy;
        const z1 = -bx * sy + bz * cy;
        const y2 = by * cx - z1 * sx;
        const z2 = by * sx + z1 * cx;

        let ox = offsets[ix];
        let oy = offsets[ix + 1];
        let oz = offsets[ix + 2];

        const curX = x1 + ox;
        const curY = y2 + oy;

        let vx = velocities[ix];
        let vy = velocities[ix + 1];
        let vz = velocities[ix + 2];

        if (pointer.active) {
          const dx = curX - pointer.worldX;
          const dy = curY - pointer.worldY;
          const distSq = dx * dx + dy * dy;

          if (distSq < spreadSq && distSq > 0.0004) {
            const dist = Math.sqrt(distSq);
            const strength = 1 - dist / SPREAD_RADIUS;
            const impulse = strength * strength * 0.085;
            const nx = dx / dist;
            const ny = dy / dist;

            // Radial outward burst + subtle curl swirl + 3D Z-puff
            vx += nx * impulse - ny * impulse * 0.34;
            vy += ny * impulse + nx * impulse * 0.34;
            vz += (phases[i] > Math.PI ? 1 : -1) * impulse * 0.55;
          }
        }

        // Spring restoration & viscous damping
        vx += -ox * 0.042;
        vy += -oy * 0.042;
        vz += -oz * 0.042;
        vx *= 0.89;
        vy *= 0.89;
        vz *= 0.89;

        ox += vx;
        oy += vy;
        oz += vz;

        offsets[ix] = ox;
        offsets[ix + 1] = oy;
        offsets[ix + 2] = oz;
        velocities[ix] = vx;
        velocities[ix + 1] = vy;
        velocities[ix + 2] = vz;

        positions[ix] = x1 + ox;
        positions[ix + 1] = y2 + oy;
        positions[ix + 2] = z2 + oz;

        const scatterMag = Math.sqrt(ox * ox + oy * oy + oz * oz);
        scatterAttrArr[i] = Math.min(1, scatterMag / 0.85);
      }

      posAttr.needsUpdate = true;
      scatterAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      resizeObserver?.disconnect();
      matRef.current = null;

      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update hologram color, opacity, and blending mode reactively on theme switch
  useEffect(() => {
    const mat = matRef.current;
    if (!mat) return;
    const palette = THEME_PALETTES[theme];

    mat.uniforms.uColor.value.setHex(palette.color);
    mat.uniforms.uOpacityScale.value = palette.opacityScale;
    if (mat.blending !== palette.blending) {
      mat.blending = palette.blending;
      mat.needsUpdate = true;
    }
  }, [theme]);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none flex h-full w-full items-center justify-center opacity-55"
      >
        <svg viewBox="0 0 260 280" className="h-72 w-72 sm:h-96 sm:w-96">
          <g fill="none" stroke="var(--text-primary)" strokeWidth="1.2" strokeDasharray="3 4">
            <circle cx="130" cy="115" r="76" />
            <ellipse cx="130" cy="112" rx="48" ry="32" strokeDasharray="none" />
            <path d="M54 100 v28 M206 100 v28 M212 100 v-44" />
            <ellipse cx="130" cy="198" rx="60" ry="12" />
            <path d="M64 214 c18 -12 114 -12 132 0 l14 36 H50 z" />
          </g>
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
