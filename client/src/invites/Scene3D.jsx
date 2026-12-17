/*
 * A real three.js layer shared by every invitation theme.
 *
 *   gate    – before the guest opens it: a slow 3D vortex of the theme's objects framing the opener
 *   burst   – on "open": the vortex rushes past the camera while the theme's own doors / envelope open
 *   ambient – afterwards: a sparse field drifting in depth, reacting to the pointer and to scrolling
 *
 * Themes pick their objects (rose petals, marigolds, gold diamonds, embers, lanterns, bokeh…) from PRESETS.
 * Loaded lazily on the client only; never rendered for prefers-reduced-motion or without WebGL.
 */
import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const CAM_Z = 8;
const FOV = 45;
const BURST = 2.2; // seconds the vortex takes to fly past
const FADE = 1.6; // seconds the ambient field takes to fade in

/* ---------- what each theme floats ---------- */

const PRESETS = {
  royal: [{ k: 'petal', n: 46, c: ['#c21d45', '#e04a6a', '#f08aa0', '#a3122f'] }, { k: 'flake', n: 26, c: ['#d9b45a', '#f0d48a', '#b8892f'], gold: true }],
  editorial: [{ k: 'petal', n: 34, c: ['#f3c9cf', '#e8a1ad', '#fff4ee', '#d98394'] }, { k: 'flake', n: 22, c: ['#c9a24f', '#e8cf8f'], gold: true }],
  floral: [{ k: 'petal', n: 44, c: ['#f7c6d0', '#f1a7b8', '#fde3e6', '#f6cdb6', '#ffffff'] }, { k: 'leaf', n: 12, c: ['#7f9d6c', '#a3b98c', '#5f7f52'] }],
  marigold: [{ k: 'bloom', n: 16, c: ['#ffb21a', '#ffd000', '#ff8a14'] }, { k: 'petal', n: 40, c: ['#f6a313', '#ffc626', '#ef7d10', '#d4421c'] }],
  midnight: [{ k: 'diamond', n: 34, c: ['#d8b45c', '#f2d98d', '#b38a35'], gold: true }, { k: 'glow', n: 40, c: ['#ffe7a8', '#fff6dc'] }],
  minimal: [{ k: 'paper', n: 20, c: ['#ffffff', '#f4f1ec', '#e9e4dc'], keep: 0.35 }],
  temple: [{ k: 'glow', n: 80, c: ['#ffb347', '#ff9028', '#ffd27a'], rise: true }, { k: 'flake', n: 16, c: ['#d9a441', '#f1c76a'], gold: true }],
  scroll: [{ k: 'glow', n: 60, c: ['#e0a640', '#ffcf73'], rise: true, blend: 'normal' }, { k: 'flake', n: 22, c: ['#c99a3e', '#e6c27a'], gold: true }],
  codex: [{ k: 'flake', n: 40, c: ['#d4af37', '#f0d98a', '#a6802b'], gold: true }, { k: 'glow', n: 36, c: ['#ffcf80'], rise: true }],
  rajwada: [{ k: 'lantern', n: 12, c: ['#ff9a3c', '#ffb84d', '#ff7a2e'], rise: true, keep: 0.4 }, { k: 'glow', n: 50, c: ['#ffc46b', '#ffdd99'], rise: true, keep: 0.3 }],
  shoreline: [{ k: 'petal', n: 30, c: ['#fff6e3', '#ffe0a3', '#f7b79c', '#ffffff'] }, { k: 'glow', n: 46, c: ['#e6fffb', '#bdeee8', '#fff4dc'], rise: true, blend: 'normal' }],
  phulkari: [{ k: 'petal', n: 36, c: ['#f6a313', '#ffc626', '#ef7d10', '#d9476b'] }, { k: 'flake', n: 24, c: ['#e9b23a', '#f5d27a', '#c8962e'], gold: true }],
  lanternsky: [{ k: 'glow', n: 40, c: ['#ffb35c', '#ff7a9c', '#ffe2a0'], rise: true, blend: 'normal' }],
  cinema: [{ k: 'glow', n: 40, c: ['#e8b86a', '#f3cf92', '#d9a05a'], big: true, blend: 'normal' }, { k: 'flake', n: 26, c: ['#c9a24f', '#e8cf8f'], gold: true }],
};

/** Pale themes need more fill light, or soft pinks and whites shade to grey. */
const LIGHT_THEMES = new Set(['floral', 'editorial', 'minimal', 'shoreline', 'phulkari']);

const SIZE = { petal: 0.34, leaf: 0.34, flake: 0.14, diamond: 0.2, paper: 0.3, bloom: 0.3, lantern: 0.34 };
const SPEED = { petal: 0.3, leaf: 0.3, flake: 0.22, diamond: 0.14, paper: 0.18, bloom: 0.26, lantern: 0.12, glow: 0.16 };

/* ---------- geometries ---------- */

function petalGeo(sx = 1, sy = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(0.42, -0.3, 0.36, 0.32, 0, 0.5);
  s.bezierCurveTo(-0.36, 0.32, -0.42, -0.3, 0, -0.5);
  const g = new THREE.ShapeGeometry(s, 12);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i); const y = p.getY(i);
    p.setXYZ(i, x * sx, y * sy, x * x * 0.9 - (y + 0.5) ** 2 * 0.12); // cupped, tip curling back
  }
  g.computeVertexNormals();
  return g;
}

function flakeGeo() {
  const g = new THREE.PlaneGeometry(1, 1, 3, 3);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) p.setZ(i, Math.sin(i * 12.9898) * 0.12); // crumpled leaf
  g.computeVertexNormals();
  return g;
}

function bloomGeo() {
  const g = new THREE.IcosahedronGeometry(0.5, 3);
  const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 1) {
    v.fromBufferAttribute(p, i);
    const ruffle = 1 + 0.14 * Math.sin(v.x * 23) * Math.sin(v.y * 19) * Math.sin(v.z * 21);
    v.multiplyScalar(ruffle); v.y *= 0.72;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function lanternGeo() {
  const g = new THREE.CylinderGeometry(0.34, 0.26, 0.85, 12, 4, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) { const y = p.getY(i); const k = 1 + 0.18 * Math.cos(y * 3.4); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  g.computeVertexNormals();
  return g;
}

const GEOS = {
  petal: () => petalGeo(),
  leaf: () => petalGeo(0.5, 1.35),
  flake: flakeGeo,
  diamond: () => new THREE.OctahedronGeometry(0.5).scale(1, 1.45, 1),
  paper: () => new THREE.PlaneGeometry(1, 1.3),
  bloom: bloomGeo,
  lantern: lanternGeo,
};

/** Sky-lantern paper: lit from inside, bright through the middle, darker toward the rims. */
let lanternTex;
function lanternTexture() {
  if (lanternTex) return lanternTex;
  const c = document.createElement('canvas'); c.width = 8; c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, '#3a1200'); gr.addColorStop(0.18, '#c25a10'); gr.addColorStop(0.55, '#ffe2a0'); gr.addColorStop(0.85, '#ff9a3c'); gr.addColorStop(1, '#5a1c00');
  x.fillStyle = gr; x.fillRect(0, 0, 8, 64);
  lanternTex = new THREE.CanvasTexture(c);
  lanternTex.colorSpace = THREE.SRGBColorSpace;
  return lanternTex;
}

function makeMat(spec) {
  if (spec.k === 'lantern') {
    return new THREE.MeshStandardMaterial({ transparent: true, side: THREE.DoubleSide, roughness: 0.8, emissive: '#ffffff', emissiveMap: lanternTexture(), emissiveIntensity: 0.95 });
  }
  if (spec.k === 'bloom') {
    return new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.75, emissive: '#c25a00', emissiveIntensity: 0.45 });
  }
  return new THREE.MeshStandardMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    roughness: spec.gold ? 0.28 : spec.k === 'paper' ? 0.9 : 0.55,
    metalness: spec.gold ? 0.9 : 0,
    envMapIntensity: spec.gold ? 1.4 : 0.6,
  });
}

let glowTex;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

/* ---------- motion ---------- */

const mod = (a, m) => ((a % m) + m) % m;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Shared per-frame state, advanced once per frame by whichever swarm asks first. */
function step(G, t) {
  if (G.t === t) return G;
  const dt = G.t < 0 ? 0 : Math.min(0.05, t - G.t);
  G.t = t;
  G.scroll += (G.scrollTarget - G.scroll) * Math.min(1, dt * 4);
  if (G.mode === 'gate' && G.scrollTarget > 0.5) { G.mode = 'ambient'; G.t0 = t; } // opened without telling us
  if (G.mode === 'burst' && t - G.t0 >= BURST) { G.mode = 'ambient'; G.t0 = t; }
  if (G.mode === 'gate') { G.a = Math.min(1, t / 1.2); G.e = 0; }
  else if (G.mode === 'burst') { G.e = (t - G.t0) / BURST; G.a = 1 - smooth(0.65, 1, G.e); }
  else { G.e = 0; G.a = smooth(0, FADE, t - G.t0); }
  return G;
}

/** Where particle `sd` is at time t (writes into out). */
function place(out, sd, t, G, spec, vp) {
  const [r1, r2, r3, r4, r5, r6, r7] = sd;
  const X = vp.w * 0.56; const Y = vp.h * 0.58; // half-extents, a little past the screen edge
  if (G.mode === 'ambient') {
    const z = -5 + r6 * 8; // -5…3
    const depth = (z + 5) / 8;
    const wide = 1 + (-Math.min(0, z)) * 0.13; // deeper rows spread wider to still fill the screen
    const fall = SPEED[spec.k] * (0.6 + r5 * 0.8);
    const yy = mod(r4 * 2 * Y + t * fall + G.scroll * (1 + depth * 1.6), 2 * Y * wide);
    out.x = (r1 * 2 - 1) * X * wide + Math.sin(t * (0.25 + r2 * 0.4) + r3 * 6.283) * (0.3 + r7 * 0.5);
    out.y = spec.rise ? -Y * wide + yy : Y * wide - yy;
    out.z = z;
    return;
  }
  // gate vortex (and its burst toward the camera)
  const ang = r1 * 6.283 + t * (0.12 + r2 * 0.12);
  const rr = 0.62 + r3 * 0.5; // a ring around the opener card, mostly near the screen edges
  let x = Math.cos(ang) * (vp.w / 2) * rr;
  let y = Math.sin(ang) * (vp.h / 2) * rr + Math.sin(t * 0.7 + r4 * 6) * 0.15;
  let z = -3 + r6 * 4.5;
  if (G.mode === 'burst') {
    const e = G.e; const k = 1 + e * e * 1.4;
    x *= k; y *= k; z += e * e * (12 + r5 * 4);
  }
  out.x = x; out.y = y; out.z = z;
}

function useSeeds(count) {
  return useMemo(() => Array.from({ length: count }, () => Array.from({ length: 8 }, Math.random)), [count]);
}

/* ---------- one kind of object ---------- */

function Meshes({ spec, G, vp, count }) {
  const ref = useRef();
  const geo = useMemo(() => GEOS[spec.k](), [spec.k]);
  const mat = useMemo(() => makeMat(spec), [spec]);
  const seeds = useSeeds(count);
  const keep = Math.max(3, Math.round(count * (spec.keep ?? 0.45)));
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const p = useMemo(() => ({ x: 0, y: 0, z: 0 }), []);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  useEffect(() => {
    const m = ref.current; const c = new THREE.Color();
    for (let i = 0; i < count; i += 1) m.setColorAt(i, c.set(spec.c[i % spec.c.length]));
    m.instanceColor.needsUpdate = true;
  }, [count, spec]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    step(G, t);
    const m = ref.current;
    for (let i = 0; i < count; i += 1) {
      const sd = seeds[i];
      place(p, sd, t, G, spec, vp);
      dummy.position.set(p.x, p.y, p.z);
      const hidden = G.mode === 'ambient' && i >= keep;
      let s = hidden ? 0 : SIZE[spec.k] * (0.65 + sd[6] * 0.7);
      if (G.mode === 'burst') s *= 1 + G.e * 0.6;
      dummy.scale.setScalar(s);
      if (spec.k === 'lantern') {
        dummy.rotation.set(0, t * 0.3 + sd[0] * 6, Math.sin(t + sd[1] * 6) * 0.08);
      } else if (spec.k === 'diamond') {
        dummy.rotation.set(Math.sin(t * 0.5 + sd[2] * 6) * 0.4, t * (0.6 + sd[1]) + sd[0] * 6, 0);
      } else {
        const sp = spec.k === 'paper' ? 0.5 : 1;
        dummy.rotation.set(t * (0.6 + sd[1]) * 1.2 * sp + sd[2] * 6, t * (0.4 + sd[7]) * 0.9 * sp + sd[0] * 6, Math.sin(t * 0.8 + sd[3] * 6) * 0.8);
      }
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    mat.opacity = (spec.k === 'paper' ? 0.85 : 0.95) * G.a;
    m.visible = G.a > 0.002;
  });

  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
}

function Glow({ spec, G, vp, count }) {
  const ref = useRef();
  const seeds = useSeeds(count);
  const keep = Math.max(3, Math.round(count * (spec.keep ?? 0.45)));
  const p = useMemo(() => ({ x: 0, y: 0, z: 0 }), []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const col = new Float32Array(count * 3); const c = new THREE.Color();
    for (let i = 0; i < count; i += 1) { c.set(spec.c[i % spec.c.length]); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, [count, spec]);
  const additive = spec.blend !== 'normal';
  const mat = useMemo(() => new THREE.PointsMaterial({
    size: spec.big ? 0.6 : 0.2, map: glowTexture(), transparent: true, depthWrite: false, vertexColors: true, sizeAttenuation: true,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  }), [spec.big, additive]);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    step(G, t);
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i += 1) {
      if (G.mode === 'ambient' && i >= keep) { arr[i * 3 + 1] = 1e4; continue; }
      place(p, seeds[i], t, G, spec, vp);
      arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = G.a * (0.75 + Math.sin(t * 2.3) * 0.1); // soft breathing flicker
    ref.current.visible = G.a > 0.002;
  });

  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} />;
}

/* ---------- scene plumbing ---------- */

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => { scene.environment = null; env.dispose(); pm.dispose(); };
  }, [gl, scene]);
  return null;
}

/** Pointer parallax + a small dolly during the burst. */
function Rig({ G }) {
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime;
    const tx = G.px * 0.7 + Math.sin(t * 0.21) * 0.15;
    const ty = -G.py * 0.45 + Math.cos(t * 0.17) * 0.1;
    camera.position.x += (tx - camera.position.x) * 0.04;
    camera.position.y += (ty - camera.position.y) * 0.04;
    camera.position.z = CAM_Z - (G.mode === 'burst' ? smooth(0, 1, G.e) * 1.6 : 0);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function Swarms({ presets, G, mobile }) {
  const size = useThree((s) => s.size);
  const vp = useMemo(() => {
    const h = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360);
    return { h, w: h * (size.width / Math.max(1, size.height)) };
  }, [size.width, size.height]);
  return presets.map((spec, i) => {
    const count = Math.max(4, Math.round(spec.n * (mobile ? 0.6 : 1)));
    return spec.k === 'glow'
      ? <Glow key={i} spec={spec} G={G} vp={vp} count={count} />
      : <Meshes key={i} spec={spec} G={G} vp={vp} count={count} />;
  });
}

export default function Scene3D({ theme, gate = true, accent }) {
  const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches;
  const presets = useMemo(() => {
    const base = PRESETS[theme] || PRESETS.royal;
    // a couple-chosen accent colour tints the gold pieces
    return accent ? base.map((s) => (s.gold ? { ...s, c: [accent, ...s.c] } : s)) : base;
  }, [theme, accent]);
  const G = useMemo(() => ({ mode: gate ? 'gate' : 'ambient', t: -1, t0: 0, a: 0, e: 0, px: 0, py: 0, scroll: 0, scrollTarget: 0 }), [gate]);

  useEffect(() => {
    const onOpen = () => { if (G.mode === 'gate') { G.mode = 'burst'; G.t0 = G.t; } };
    const onMove = (e) => { if (e.pointerType === 'touch') return; G.px = (e.clientX / window.innerWidth) * 2 - 1; G.py = (e.clientY / window.innerHeight) * 2 - 1; };
    const onScroll = () => { G.scrollTarget = (window.scrollY / window.innerHeight) * 1.6; };
    window.addEventListener('inv3d:open', onOpen);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('inv3d:open', onOpen); window.removeEventListener('pointermove', onMove); window.removeEventListener('scroll', onScroll); };
  }, [G]);

  const metal = presets.some((s) => s.gold);
  return (
    <Canvas
      className="inv-3d"
      style={{ position: 'fixed', inset: 0, zIndex: 75, pointerEvents: 'none' }}
      aria-hidden="true"
      flat
      dpr={[1, mobile ? 1.5 : 1.75]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.1, far: 60 }}
    >
      <ambientLight intensity={LIGHT_THEMES.has(theme) ? 1.9 : 0.8} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} color="#fff1dc" />
      <directionalLight position={[-4, -2, 3]} intensity={0.5} color="#ffd6e0" />
      {metal && <Env />}
      <Rig G={G} />
      <Swarms presets={presets} G={G} mobile={mobile} />
    </Canvas>
  );
}
