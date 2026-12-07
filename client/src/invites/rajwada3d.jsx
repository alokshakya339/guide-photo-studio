/*
 * Rajwada Royal in three.js.
 *
 *  Gate3D        – the opening screen as a lit palace entrance: maroon damask façade with a pointed Mughal arch,
 *                  gold trim and finial, carved doors (real thickness, brass studs, ring knockers, the theme's
 *                  elephant artwork) left a little ajar with warm light seeping through, a marigold toran.
 *                  On "open" the doors swing inward and the camera walks through into the couple's photo.
 *  HeroGarlands  – marigold ladis and brass bells hanging in front of the hero photo, swaying, with depth
 *                  parallax from the pointer and from scrolling. Pauses while off screen.
 *
 * Loaded lazily and only when WebGL is available and reduced motion is off (see can3D in three.jsx).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const GOLD = '#d9a54a';
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const easeIn = (x) => x * x * x;

/* ---------- shared bits ---------- */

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

function useDispose(...things) {
  useEffect(() => () => things.forEach((t) => t?.dispose?.()), things); // eslint-disable-line react-hooks/exhaustive-deps
}

const goldMat = () => new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.3, envMapIntensity: 1.3 });

/** A ruffled marigold head. */
function marigoldGeo(r = 0.05) {
  const g = new THREE.IcosahedronGeometry(r, 2);
  const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 1) {
    v.fromBufferAttribute(p, i);
    const k = 1 + 0.16 * Math.sin((v.x / r) * 11) * Math.sin((v.y / r) * 9) * Math.sin((v.z / r) * 10);
    v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

const FLOWER_COLORS = ['#e8730c', '#e8730c', '#f29a12', '#f5b21a', '#f29a12', '#e8730c', '#c9480c'];

/** Flowers along points; instanced, coloured in blocks like a real string of marigolds. */
function Flowers({ points, r = 0.05, block = 4 }) {
  const ref = useRef();
  const geo = useMemo(() => marigoldGeo(r), [r]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.9, emissive: '#5a1e00', emissiveIntensity: 0.25, envMapIntensity: 0.25 }), []);
  useDispose(geo, mat);
  useEffect(() => {
    const m = ref.current; const o = new THREE.Object3D(); const c = new THREE.Color();
    points.forEach((pt, i) => {
      o.position.copy(pt); o.rotation.set(i * 1.3, i * 2.1, 0); o.scale.setScalar(0.85 + ((i * 37) % 10) / 30); o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(FLOWER_COLORS[Math.floor(i / block) % FLOWER_COLORS.length]));
    });
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
  }, [points, block]);
  return <instancedMesh ref={ref} args={[geo, mat, points.length]} frustumCulled={false} />;
}

/** A small brass bell with a clapper. */
function Bell({ s = 1, mat }) {
  const geo = useMemo(() => {
    const pts = [[0, 0.07], [0.012, 0.068], [0.02, 0.05], [0.028, 0.02], [0.045, -0.01], [0.05, -0.02], [0, -0.02]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 20);
  }, []);
  useDispose(geo);
  return (
    <group scale={s}>
      <mesh geometry={geo} material={mat} />
      <mesh position={[0, -0.028, 0]} material={mat}><sphereGeometry args={[0.012, 10, 8]} /></mesh>
    </group>
  );
}

/** A hanging string (ladi) of marigolds ending in a bell; sways from its top point. */
function Ladi({ x, y, z = 0, len, sway = 1, phase = 0, r = 0.05, bellMat }) {
  const g = useRef();
  const points = useMemo(() => {
    const n = Math.max(3, Math.floor(len / (r * 1.55)));
    return Array.from({ length: n }, (_, i) => new THREE.Vector3(0, -i * r * 1.55, 0));
  }, [len, r]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (g.current) { g.current.rotation.z = Math.sin(t * 0.9 + phase) * 0.035 * sway; g.current.rotation.x = Math.sin(t * 0.7 + phase * 1.7) * 0.03 * sway; }
  });
  return (
    <group ref={g} position={[x, y, z]}>
      <Flowers points={points} r={r} />
      <group position={[0, -points.length * r * 1.55 - r * 0.4, 0]}><Bell s={r / 0.05} mat={bellMat} /></group>
    </group>
  );
}

/** Points along a sagging swag between two ends. */
function swagPoints(x0, x1, y, sag, z, r) {
  const len = Math.abs(x1 - x0) * 1.15;
  const n = Math.max(4, Math.floor(len / (r * 1.5)));
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    return new THREE.Vector3(x0 + (x1 - x0) * u, y - sag * (1 - (2 * u - 1) ** 2), z);
  });
}

/* ---------- the palace gate ---------- */

const FOV = 40;
const CAM_Z = 6;

/** Outline of a pointed Mughal arch: straight jambs from y0 to the spring line ys, then two curves to the apex. */
function archShape(W, y0, ys, apex, half = 0) {
  const s = new THREE.Shape(); const c = ys + (apex - ys) * 0.78;
  if (half < 0) { // left leaf only, hinge at x = 0 (shifted by +W/2)
    s.moveTo(0, y0); s.lineTo(W / 2, y0); s.lineTo(W / 2, apex); s.quadraticCurveTo(0, c, 0, ys); s.closePath();
  } else if (half > 0) { // right leaf only, hinge at x = 0 (shifted by -W/2)
    s.moveTo(-W / 2, y0); s.lineTo(0, y0); s.lineTo(0, ys); s.quadraticCurveTo(0, c, -W / 2, apex); s.closePath();
  } else {
    s.moveTo(-W / 2, y0); s.lineTo(W / 2, y0); s.lineTo(W / 2, ys); s.quadraticCurveTo(W / 2, c, 0, apex); s.quadraticCurveTo(-W / 2, c, -W / 2, ys); s.closePath();
  }
  return s;
}

function archCurve(W, y0, ys, apex, z) {
  const c = ys + (apex - ys) * 0.78; const V = (x, y) => new THREE.Vector3(x, y, z);
  const p = new THREE.CurvePath();
  p.add(new THREE.LineCurve3(V(-W / 2, y0), V(-W / 2, ys)));
  p.add(new THREE.QuadraticBezierCurve3(V(-W / 2, ys), V(-W / 2, c), V(0, apex)));
  p.add(new THREE.QuadraticBezierCurve3(V(0, apex), V(W / 2, c), V(W / 2, ys)));
  p.add(new THREE.LineCurve3(V(W / 2, ys), V(W / 2, y0)));
  return p;
}

/** Remap a shape geometry's UVs to 0…1 over its bounding box (ExtrudeGeometry gives world-unit UVs). */
function fitUV(g) {
  g.computeBoundingBox(); const b = g.boundingBox; const w = b.max.x - b.min.x; const h = b.max.y - b.min.y;
  const p = g.attributes.position; const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i += 1) uv.setXY(i, (p.getX(i) - b.min.x) / w, (p.getY(i) - b.min.y) / h);
  uv.needsUpdate = true;
  return g;
}

function quatrefoil(x, cx, cy, r) {
  for (let a = 0; a < 4; a += 1) { x.beginPath(); x.ellipse(cx + Math.cos((a * Math.PI) / 2) * r, cy + Math.sin((a * Math.PI) / 2) * r, r * 0.75, r * 0.45, (a * Math.PI) / 2, 0, Math.PI * 2); x.fill(); }
  x.beginPath(); x.arc(cx, cy, r * 0.35, 0, Math.PI * 2); x.fill();
}

function damaskTile() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#560b1f'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = 'rgba(217,165,74,0.22)';
  [[128, 128, 22], [0, 0, 22], [256, 0, 22], [0, 256, 22], [256, 256, 22]].forEach(([a, b, r]) => quatrefoil(x, a, b, r));
  x.fillStyle = 'rgba(217,165,74,0.14)';
  [[128, 0], [0, 128], [256, 128], [128, 256]].forEach(([a, b]) => quatrefoil(x, a, b, 9));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

/** Paint one door leaf: damask, carved panels with gold borders, the elephant (from the page's own SVG) below. */
function doorTexture(aspect, mirror, art) {
  const w = 512; const h = Math.min(2048, Math.round(w * aspect));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const paint = () => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6c1129'); gr.addColorStop(1, '#4c0a1c');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(217,165,74,0.2)';
    for (let yy = 30; yy < h; yy += 64) for (let xx = (yy / 64) % 2 ? 32 : 0; xx < w + 32; xx += 64) quatrefoil(x, xx, yy, 9);
    // carved panels (the arched top is trimmed away by the leaf's shape)
    const pad = 46; const lower = [pad, h * 0.52, w - pad * 2, h * 0.44]; const upper = [pad, h * 0.24, w - pad * 2, h * 0.24];
    [lower, upper].forEach(([px, py, pw, ph]) => {
      x.fillStyle = 'rgba(40,4,14,0.28)'; x.fillRect(px, py, pw, ph);
      x.strokeStyle = GOLD; x.lineWidth = 4; x.strokeRect(px, py, pw, ph);
      x.strokeStyle = 'rgba(217,165,74,0.55)'; x.lineWidth = 1.5; x.strokeRect(px + 10, py + 10, pw - 20, ph - 20);
    });
    // medallion in the upper panel
    const [ux, uy, uw, uh] = upper; const mx = ux + uw / 2; const my = uy + uh / 2;
    x.strokeStyle = GOLD; x.lineWidth = 3; x.beginPath(); x.arc(mx, my, Math.min(uw, uh) * 0.32, 0, Math.PI * 2); x.stroke();
    x.fillStyle = 'rgba(233,138,160,0.85)';
    for (let a = 0; a < 8; a += 1) { x.beginPath(); x.ellipse(mx + Math.cos((a * Math.PI) / 4) * 22, my + Math.sin((a * Math.PI) / 4) * 22, 14, 7, (a * Math.PI) / 4, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = GOLD; x.beginPath(); x.arc(mx, my, 10, 0, Math.PI * 2); x.fill();
    // outer gold borders
    x.strokeStyle = GOLD; x.lineWidth = 5; x.strokeRect(18, 18, w - 36, h - 36);
    x.strokeStyle = 'rgba(217,165,74,0.5)'; x.lineWidth = 2; x.strokeRect(30, 30, w - 60, h - 60);
    if (art) {
      const [lx, ly, lw, lh] = lower; const ew = lw * 0.86; const eh = ew * (120 / 132);
      x.save();
      x.translate(lx + lw / 2, ly + lh - eh / 2 - 26);
      if (mirror) x.scale(-1, 1);
      x.drawImage(art, -ew / 2, -eh / 2, ew, eh);
      x.restore();
    }
    tex.needsUpdate = true;
  };
  paint();
  return { tex, paint };
}

/** Turn the page's inline elephant SVG into an image we can paint onto the doors. */
function useSvgImage(root, selector) {
  const [img, setImg] = useState(null);
  useEffect(() => {
    const svg = root?.current?.querySelector(selector);
    if (!svg) return undefined;
    const clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.removeAttribute('class');
    clone.setAttribute('width', '528'); clone.setAttribute('height', '480');
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
    const im = new Image(); let alive = true;
    im.onload = () => { if (alive) setImg(im); URL.revokeObjectURL(url); };
    im.onerror = () => URL.revokeObjectURL(url);
    im.src = url;
    return () => { alive = false; };
  }, [root, selector]);
  return img;
}

function GateScene({ leaving, cover, art, onReady }) {
  const { size, camera } = useThree();
  const L = useMemo(() => {
    const vh = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360);
    const vw = vh * (size.width / Math.max(1, size.height));
    const y0 = -vh / 2 - 0.3; const apex = vh / 2 * 0.93;
    const H = apex - y0;
    const W = Math.min(vw * 0.9, H * 0.6);
    const ys = y0 + H * 0.66;
    return { vh, vw, y0, apex, ys, W, H };
  }, [size.width, size.height]);

  const damask = useMemo(damaskTile, []);
  const gold = useMemo(goldMat, []);
  const sideMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4a0b1c', roughness: 0.7, envMapIntensity: 0.2 }), []);
  const facadeMat = useMemo(() => new THREE.MeshStandardMaterial({ map: damask, roughness: 0.8, envMapIntensity: 0.2 }), [damask]);
  const revealMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3d0817', roughness: 0.8, envMapIntensity: 0.2 }), []);

  const facadeGeo = useMemo(() => {
    const { vw, vh, W, y0, ys, apex } = L; const m = 3;
    const s = new THREE.Shape(); s.moveTo(-vw / 2 - m, -vh / 2 - m); s.lineTo(vw / 2 + m, -vh / 2 - m); s.lineTo(vw / 2 + m, vh / 2 + m); s.lineTo(-vw / 2 - m, vh / 2 + m); s.closePath();
    s.holes.push(archShape(W, y0, ys, apex));
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.45, bevelEnabled: false, curveSegments: 32 });
    g.translate(0, 0, -0.4);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 0.9);
    return g;
  }, [L]);
  const leafGeo = useMemo(() => [-1, 1].map((side) => {
    const { W, y0, ys, apex } = L;
    const g = new THREE.ExtrudeGeometry(archShape(W - 0.01, y0, ys, apex, side), { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 28 });
    return fitUV(g);
  }), [L]);
  const trims = useMemo(() => [
    new THREE.TubeGeometry(archCurve(L.W + 0.02, L.y0, L.ys, L.apex + 0.01, 0.06), 240, 0.03, 10),
    new THREE.TubeGeometry(archCurve(L.W + 0.32, L.y0, L.ys, L.apex + 0.17, 0.06), 240, 0.018, 8),
  ], [L]);
  useDispose(facadeGeo, ...leafGeo, ...trims, damask, gold, sideMat, facadeMat, revealMat);

  const doorTex = useMemo(() => [false, true].map((mirror) => doorTexture((L.H) / (L.W / 2), mirror, art)), [L, art]);
  const doorMats = useMemo(() => doorTex.map(({ tex }) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, envMapIntensity: 0.25 })), [doorTex]);
  useEffect(() => () => { doorTex.forEach(({ tex }) => tex.dispose()); doorMats.forEach((m) => m.dispose()); }, [doorTex, doorMats]);

  // brass studs on each leaf
  const studs = useMemo(() => {
    const { W, y0, ys } = L; const out = [];
    const cols = 3; const rows = Math.max(5, Math.round((ys - y0) / 0.42));
    for (let r = 1; r < rows; r += 1) for (let c = 0; c < cols; c += 1) out.push([(W / 2) * (0.22 + (c * 0.56) / (cols - 1)), y0 + 0.25 + ((ys - y0 - 0.4) * r) / rows]);
    return out;
  }, [L]);
  const studGeo = useMemo(() => new THREE.SphereGeometry(0.03, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), []);
  const studRefs = [useRef(), useRef()];
  useEffect(() => {
    const o = new THREE.Object3D();
    studRefs.forEach((ref, side) => {
      const m = ref.current; if (!m) return;
      studs.forEach(([sx, sy], i) => { o.position.set(side ? -sx : sx, sy, 0.082); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.instanceMatrix.needsUpdate = true;
    });
  }, [studs]); // eslint-disable-line react-hooks/exhaustive-deps
  useDispose(studGeo);

  // the couple's photo, waiting beyond the doors (kept a fixed distance ahead of the camera)
  const photo = useRef(); const glow = useRef(); const spill = useRef(); const left = useRef(); const right = useRef();
  const [photoTex, setPhotoTex] = useState(null);
  useEffect(() => {
    if (!cover) return undefined;
    let alive = true; let tex;
    new THREE.TextureLoader().load(cover, (t) => { if (!alive) { t.dispose(); return; } t.colorSpace = THREE.SRGBColorSpace; tex = t; setPhotoTex(t); });
    return () => { alive = false; tex?.dispose(); };
  }, [cover]);
  const PD = 4; // photo distance ahead of the camera
  const ph = 2 * PD * Math.tan((FOV * Math.PI) / 360) * 1.08; const pw = ph * (size.width / Math.max(1, size.height));
  useEffect(() => {
    if (!photoTex?.image) return;
    const ia = photoTex.image.width / photoTex.image.height; const pa = pw / ph;
    if (ia > pa) { photoTex.repeat.set(pa / ia, 1); photoTex.offset.set((1 - pa / ia) / 2, 0); } else { photoTex.repeat.set(1, ia / pa); photoTex.offset.set(0, (1 - ia / pa) / 2); }
    photoTex.needsUpdate = true;
  }, [photoTex, pw, ph]);

  const S = useRef({ t0: -1, px: 0, py: 0, ready: false });
  useEffect(() => {
    const mv = (e) => { if (e.pointerType === 'touch') return; S.current.px = (e.clientX / window.innerWidth) * 2 - 1; S.current.py = (e.clientY / window.innerHeight) * 2 - 1; };
    window.addEventListener('pointermove', mv, { passive: true });
    return () => window.removeEventListener('pointermove', mv);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime; const st = S.current;
    if (!st.ready) { st.ready = true; onReady?.(); }
    if (leaving && st.t0 < 0) st.t0 = t;
    const k = st.t0 < 0 ? 0 : t - st.t0;
    const open = easeInOut(clamp01((k - 0.05) / 1.5));
    const walk = easeIn(clamp01((k - 0.35) / 1.85));
    const ajar = 0.05 + Math.sin(t * 0.6) * 0.012;
    const ang = ajar + open * 1.62;
    if (left.current) left.current.rotation.y = ang;
    if (right.current) right.current.rotation.y = -ang;
    // camera: gentle pointer parallax, then a walk through the doorway
    const tx = st.px * 0.28 * (1 - walk); const ty = -st.py * 0.16 * (1 - walk) + Math.sin(t * 0.4) * 0.02;
    camera.position.x += (tx - camera.position.x) * 0.05;
    camera.position.y += (ty - camera.position.y) * 0.05;
    camera.position.z = CAM_Z - walk * 9;
    camera.lookAt(camera.position.x * 0.4, camera.position.y * 0.4, camera.position.z - 6);
    if (photo.current) { // never in front of the doors; scaled with distance so it always fills the view
      const z = Math.min(camera.position.z - PD, -1.6); const d = camera.position.z - z;
      photo.current.position.set(camera.position.x * 0.4, camera.position.y * 0.4, z);
      photo.current.scale.setScalar(d / PD);
    }
    if (glow.current) glow.current.material.opacity = 1 - clamp01((k - 0.7) / 1.1); // warm light that fades to the photo
    if (spill.current) spill.current.intensity = 6 * (0.15 + open * 0.85) * (1 - walk * 0.5);
  });

  const { W, y0, ys, apex } = L;
  const toran = useMemo(() => swagPoints(-W / 2 - 0.05, W / 2 + 0.05, ys + 0.08, 0.22, 0.14, 0.055), [W, ys]);
  return (
    <>
      <color attach="background" args={['#2a0610']} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[2.5, 4, 6]} intensity={1.35} color="#fff0d8" />
      <directionalLight position={[-4, 1, 4]} intensity={0.45} color="#ffc9b0" />
      <pointLight ref={spill} position={[0, 0, -0.1]} distance={6} decay={1.5} color="#ffbf6b" intensity={1} />
      <Env />

      {photoTex && <mesh ref={photo}><planeGeometry args={[pw, ph]} /><meshBasicMaterial map={photoTex} toneMapped={false} /></mesh>}
      <mesh ref={glow} position={[0, (y0 + apex) / 2, -0.9]}>
        <planeGeometry args={[W * 3, (apex - y0) * 1.6]} />
        <meshBasicMaterial color="#ffd9a0" transparent toneMapped={false} />
      </mesh>

      <mesh geometry={facadeGeo} material={[facadeMat, revealMat]} />
      {trims.map((g, i) => <mesh key={i} geometry={g} material={gold} />)}
      {/* kalash finial on the apex */}
      <group position={[0, apex + 0.2, 0.08]}>
        <mesh material={gold}><sphereGeometry args={[0.07, 20, 14]} /></mesh>
        <mesh material={gold} position={[0, 0.1, 0]}><coneGeometry args={[0.035, 0.14, 16]} /></mesh>
        <mesh material={gold} position={[0, -0.08, 0]}><cylinderGeometry args={[0.03, 0.06, 0.06, 16]} /></mesh>
      </group>

      {/* door leaves, hinged on the jambs, set back inside the reveal */}
      <group ref={left} position={[-W / 2, 0, -0.3]}>
        <mesh geometry={leafGeo[0]} material={[doorMats[0], sideMat]} />
        <instancedMesh ref={studRefs[0]} args={[studGeo, gold, studs.length]} frustumCulled={false} />
        <mesh material={gold} position={[W / 2 - 0.16, y0 + (ys - y0) * 0.5, 0.1]}><torusGeometry args={[0.07, 0.011, 10, 32]} /></mesh>
        <mesh material={gold} position={[W / 2 - 0.16, y0 + (ys - y0) * 0.5 + 0.07, 0.09]}><sphereGeometry args={[0.022, 12, 8]} /></mesh>
      </group>
      <group ref={right} position={[W / 2, 0, -0.3]}>
        <mesh geometry={leafGeo[1]} material={[doorMats[1], sideMat]} />
        <instancedMesh ref={studRefs[1]} args={[studGeo, gold, studs.length]} frustumCulled={false} />
        <mesh material={gold} position={[-W / 2 + 0.16, y0 + (ys - y0) * 0.5, 0.1]}><torusGeometry args={[0.07, 0.011, 10, 32]} /></mesh>
        <mesh material={gold} position={[-W / 2 + 0.16, y0 + (ys - y0) * 0.5 + 0.07, 0.09]}><sphereGeometry args={[0.022, 12, 8]} /></mesh>
      </group>

      {/* marigold toran across the spring line, with short ladis */}
      <Flowers points={toran} r={0.055} block={3} />
      {[-0.5, -0.25, 0, 0.25, 0.5].map((u, i) => {
        const x = u * W; const yy = ys + 0.08 - 0.22 * (1 - (2 * (u + 0.5) - 1) ** 2);
        return <Ladi key={i} x={x} y={yy - 0.06} z={0.14} len={i % 2 ? 0.28 : 0.42} phase={i * 1.7} r={0.045} bellMat={gold} />;
      })}
      {/* long ladis down the jambs */}
      {[-1, 1].map((sd) => <Ladi key={sd} x={sd * (W / 2 + 0.16)} y={ys + 0.1} z={0.14} len={(ys - y0) * 0.55} phase={sd} sway={0.5} r={0.05} bellMat={gold} />)}
    </>
  );
}

export function Gate3D({ leaving, cover, artRoot, onReady }) {
  const art = useSvgImage(artRoot, '.rjw-door__ele');
  const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches;
  return (
    <Canvas
      className="rjw-gate3d"
      aria-hidden="true"
      flat
      dpr={[1, mobile ? 1.5 : 2]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.05, far: 40 }}
    >
      <GateScene leaving={leaving} cover={cover} art={art} onReady={onReady} />
    </Canvas>
  );
}

/* ---------- hero garlands ---------- */

function HeroScene({ scrollRef }) {
  const { size, camera } = useThree();
  const gold = useMemo(goldMat, []);
  useDispose(gold);
  const vh = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360);
  const vw = vh * (size.width / Math.max(1, size.height));
  const narrow = size.width < 720;
  const top = vh / 2 + 0.05;

  // ladis hang from the top edge at both sides, longer toward the edges; deeper ones are further back
  const ladis = useMemo(() => {
    const out = []; const n = narrow ? 3 : 5;
    [-1, 1].forEach((sd) => {
      for (let i = 0; i < n; i += 1) {
        const u = i / (n - 1); // 0 = outer edge
        const x = sd * (vw / 2 - 0.12 - u * vw * (narrow ? 0.16 : 0.2));
        const z = -0.4 + ((i * 7) % 5) * 0.25;
        out.push({ x, z, len: vh * (0.62 - u * 0.36) * (1 + ((i * 13) % 4) * 0.04), phase: i * 1.3 + (sd > 0 ? 2 : 0), key: `${sd}${i}` });
      }
    });
    return out;
  }, [vw, vh, narrow]);
  const swags = useMemo(() => {
    const n = narrow ? 3 : 6; const w = vw / n;
    return Array.from({ length: n }, (_, i) => swagPoints(-vw / 2 + i * w, -vw / 2 + (i + 1) * w, top - 0.02, narrow ? 0.14 : 0.18, 0.3, 0.05)).flat();
  }, [vw, top, narrow]);

  const P = useRef({ px: 0, py: 0 });
  useEffect(() => {
    const mv = (e) => { if (e.pointerType === 'touch') return; P.current.px = (e.clientX / window.innerWidth) * 2 - 1; P.current.py = (e.clientY / window.innerHeight) * 2 - 1; };
    window.addEventListener('pointermove', mv, { passive: true });
    return () => window.removeEventListener('pointermove', mv);
  }, []);
  useFrame(() => {
    const s = scrollRef.current || 0;
    camera.position.x += (P.current.px * 0.35 - camera.position.x) * 0.05;
    camera.position.y += (-P.current.py * 0.2 - s * 1.2 - camera.position.y) * 0.08; // scroll pulls the camera down through the garlands
    camera.position.z = CAM_Z;
    camera.lookAt(camera.position.x * 0.5, camera.position.y * 0.8, 0);
  });

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[2, 4, 6]} intensity={1.4} color="#fff3e0" />
      <directionalLight position={[-3, -1, 4]} intensity={0.35} color="#ffd0b0" />
      <Env />
      <Flowers points={swags} r={0.05} block={3} />
      {ladis.map((l) => <Ladi key={l.key} x={l.x} y={top - 0.05} z={l.z} len={l.len} phase={l.phase} bellMat={gold} />)}
    </>
  );
}

export function HeroGarlands() {
  const host = useRef(null);
  const scroll = useRef(0);
  const [on, setOn] = useState(true);
  useEffect(() => {
    const el = host.current?.parentElement;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(el);
    const sc = () => { scroll.current = Math.min(1.2, window.scrollY / window.innerHeight); };
    window.addEventListener('scroll', sc, { passive: true }); sc();
    return () => { io.disconnect(); window.removeEventListener('scroll', sc); };
  }, []);
  const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches;
  return (
    <div ref={host} className="rjw-hero__3d" aria-hidden="true">
      <Canvas
        flat
        frameloop={on ? 'always' : 'never'}
        dpr={[1, mobile ? 1.5 : 2]}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.1, far: 30 }}
      >
        <HeroScene scrollRef={scroll} />
      </Canvas>
    </div>
  );
}
