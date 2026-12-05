import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'motion/react';
import { fit, fontsReady, loadImg, paintCover, toTexture } from './albumPaint.js';

/**
 * /albums in 3D: the albums stand in a velvet-lined case (three.js via React Three Fiber).
 * GSAP runs the scene's choreography (settling in, turning the carousel, opening a cover);
 * Motion animates the caption under the album in front. Loaded only in the browser, only here.
 */

const W = 2.4; // album width, height and thickness (scene units)
const H = 3.1;
const T = 0.42;
const BOARD = 0.05;

const LEATHER = {
  wedding: { leather: '#3a1418', paper: '#f4ede0' },
  prewedding: { leather: '#e9d6cf', paper: '#fbf5f1' },
  mocktail: { leather: '#1d1626', paper: '#f2ecf4' },
};
const themeKey = (a) => (LEATHER[a?.theme] ? a.theme : 'wedding');
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- textures: the printed cover (shared painter) and the first page ---------- */

const CW = 900;
const CH = Math.round(CW * (H / W));
const drawCover = (a) => paintCover(a, themeKey(a), CW, CH);

async function drawFirstPage(a) {
  const im = await loadImg(a.peek?.[0] || a.cover);
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const x = c.getContext('2d');
  x.fillStyle = LEATHER[themeKey(a)].paper; x.fillRect(0, 0, CW, CH);
  if (im) fit(x, im, 70, 70, CW - 140, CH - 250);
  x.fillStyle = '#7a6a58'; x.textAlign = 'center';
  x.font = 'italic 400 44px "Cormorant Garamond"'; x.fillText(a.title, CW / 2, CH - 100);
  const g = x.createLinearGradient(0, 0, 60, 0); // gutter shade
  g.addColorStop(0, 'rgba(0,0,0,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 60, CH);
  return toTexture(c);
}

let edgeTex = null;
function pageEdges() {
  if (edgeTex) return edgeTex;
  const c = document.createElement('canvas'); c.width = 8; c.height = 256;
  const x = c.getContext('2d');
  for (let y = 0; y < 256; y += 2) { x.fillStyle = y % 4 ? '#efe7d8' : '#ddd1bd'; x.fillRect(0, y, 8, 2); }
  edgeTex = toTexture(c);
  edgeTex.wrapS = edgeTex.wrapT = THREE.RepeatWrapping;
  return edgeTex;
}

/* ---------- one album ---------- */

function Album({ album, tex, k, active, spacing, narrow, onPick, onOpen, dragged, opening, introDone, parts }) {
  const root = useRef();
  const inner = useRef();
  const hinge = useRef();
  const [hover, setHover] = useState(false);
  const d = k - active;
  const isFront = d === 0;
  const pal = LEATHER[themeKey(album)];
  useEffect(() => { parts.current[k] = { hinge: hinge.current, root: root.current }; return () => { delete parts.current[k]; }; }, [k, parts]);

  const mats = useMemo(() => {
    const leather = new THREE.MeshStandardMaterial({ color: pal.leather, roughness: 0.62, metalness: 0.05 });
    const edges = new THREE.MeshStandardMaterial({ map: pageEdges(), roughness: 0.9 });
    const paper = new THREE.MeshStandardMaterial({ color: pal.paper, roughness: 0.9 });
    const cover = new THREE.MeshStandardMaterial({ map: tex.cover, roughness: 0.48, metalness: 0.02 });
    const first = new THREE.MeshStandardMaterial({ map: tex.page, roughness: 0.85 });
    return {
      cover: [leather, leather, leather, leather, cover, paper], // +x -x +y -y +z(front) -z(inside)
      block: [edges, leather, edges, edges, first, paper],
      back: leather,
    };
  }, [tex, pal]);
  useEffect(() => () => { [...mats.cover, ...mats.block].forEach((m) => m.dispose()); }, [mats]);

  // where this album stands in the carousel
  useEffect(() => {
    const g = root.current;
    const to = { x: d * spacing, z: -Math.abs(d) * (narrow ? 1.6 : 1.25) - (isFront ? 0 : 0.2), ry: -Math.sign(d) * Math.min(Math.abs(d), 2) * 0.42 };
    const dur = !introDone.current || reduce() ? 0 : 0.9;
    gsap.to(g.position, { x: to.x, z: to.z, duration: dur, ease: 'power3.inOut', overwrite: 'auto' });
    gsap.to(g.rotation, { y: to.ry, duration: dur, ease: 'power3.inOut', overwrite: 'auto' });
    gsap.to(g.scale, { x: isFront ? 1.06 : 0.94, y: isFront ? 1.06 : 0.94, z: isFront ? 1.06 : 0.94, duration: dur, ease: 'power3.inOut', overwrite: 'auto' });
  }, [d, spacing, narrow, isFront, introDone]);

  // settle into the case, one after another
  useEffect(() => {
    if (reduce()) return undefined;
    const tw = gsap.from(root.current.position, { y: 4.2, duration: 1.5, delay: 0.25 + k * 0.16, ease: 'power4.out' });
    return () => tw.kill();
  }, [k]);

  useFrame((state, dt) => {
    if (!inner.current) return;
    const t = state.clock.elapsedTime;
    const lift = hover && isFront && !opening.current;
    inner.current.position.y = Math.sin(t * 0.7 + k * 1.7) * 0.045;
    inner.current.position.z = THREE.MathUtils.damp(inner.current.position.z, lift ? 0.3 : 0, 6, dt);
    const px = isFront ? state.pointer.x * 0.22 : 0;
    const py = isFront ? -state.pointer.y * 0.1 : 0;
    inner.current.rotation.y = THREE.MathUtils.damp(inner.current.rotation.y, px, 4, dt);
    inner.current.rotation.x = THREE.MathUtils.damp(inner.current.rotation.x, py, 4, dt);
    if (!opening.current) hinge.current.rotation.y = THREE.MathUtils.damp(hinge.current.rotation.y, lift ? -0.32 : 0, 5, dt);
  });

  const over = (e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; };
  const out = () => { setHover(false); document.body.style.cursor = ''; };
  useEffect(() => () => { document.body.style.cursor = ''; }, []);
  const click = (e) => {
    e.stopPropagation();
    if (dragged.current || opening.current) return;
    if (isFront) onOpen(k, hinge.current, root.current); else onPick(k);
  };

  return (
    <group ref={root}>
      <group ref={inner} onPointerOver={over} onPointerOut={out} onClick={click}>
        <mesh position={[0, 0, -T / 2 + BOARD / 2]} castShadow material={mats.back}>
          <boxGeometry args={[W, H, BOARD]} />
        </mesh>
        <mesh position={[0.03, 0, 0]} material={mats.block}>
          <boxGeometry args={[W - 0.1, H - 0.1, T - BOARD * 2]} />
        </mesh>
        <mesh position={[-W / 2 - 0.015, 0, 0]} material={mats.back}>
          <boxGeometry args={[0.05, H, T]} />
        </mesh>
        <group ref={hinge} position={[-W / 2, 0, T / 2 - BOARD / 2]}>
          <mesh position={[W / 2, 0, 0]} castShadow material={mats.cover}>
            <boxGeometry args={[W, H, BOARD]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* ---------- camera: eases in, follows the pointer a little ---------- */

function Rig({ narrow, opening }) {
  const { camera } = useThree();
  const baseZ = narrow ? 10.4 : 9.6;
  useEffect(() => {
    if (opening.current) return undefined;
    if (reduce()) { camera.position.set(0, 0.7, baseZ); return undefined; }
    const tw = gsap.fromTo(camera.position, { z: baseZ + 6, y: 2.6 }, { z: baseZ, y: 0.7, duration: 2.2, ease: 'power3.out' });
    return () => tw.kill();
  }, [baseZ, camera, opening]);
  useFrame((state, dt) => {
    if (opening.current) return;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, state.pointer.x * 0.5, 2.5, dt);
    camera.lookAt(0, -0.1, 0);
  });
  return null;
}

/* ---------- the case ---------- */

export default function AlbumCase3D({ albums }) {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const [tex, setTex] = useState(null);
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 700px)').matches);
  const dragged = useRef(false);
  const opening = useRef(false);
  const introDone = useRef(false);
  const camRef = useRef(null);
  const parts = useRef({});
  const n = albums.length;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 700px)');
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // draw every cover once the cover fonts are ready
  useEffect(() => {
    let live = true;
    (async () => {
      await fontsReady();
      const all = await Promise.all(albums.map(async (a) => ({ cover: await drawCover(a), page: await drawFirstPage(a) })));
      if (live) setTex(all); else all.forEach((t) => { t.cover.dispose(); t.page.dispose(); });
    })();
    return () => { live = false; };
  }, [albums]);
  useEffect(() => () => tex?.forEach((t) => { t.cover.dispose(); t.page.dispose(); }), [tex]);
  useEffect(() => {
    if (!tex) return undefined;
    const t = setTimeout(() => { introDone.current = true; }, 50);
    return () => clearTimeout(t);
  }, [tex]);

  const go = useCallback((k) => setActive(Math.max(0, Math.min(n - 1, k))), [n]);
  const open = useCallback((k, hinge, root) => {
    const a = albums[k];
    if (!a) return;
    const to = () => navigate(`/albums/${a.slug}`);
    if (reduce() || !hinge || !camRef.current) { to(); return; }
    opening.current = true;
    const cam = camRef.current;
    const target = new THREE.Vector3(root.position.x, 0, root.position.z);
    gsap.timeline({ onComplete: to })
      .to(hinge.rotation, { y: -2.5, duration: 1.1, ease: 'power3.inOut' })
      .to(cam.position, { x: target.x + 0.9, y: 0.2, z: target.z + 4.6, duration: 1.2, ease: 'power3.inOut', onUpdate: () => cam.lookAt(target.x + 0.6, 0, target.z) }, 0.15);
  }, [albums, navigate]);

  useEffect(() => {
    const on = (e) => {
      if (e.target.closest?.('input, textarea, select')) return;
      if (e.key === 'ArrowRight') go(active + 1);
      else if (e.key === 'ArrowLeft') go(active - 1);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [active, go]);

  // swipe / drag sideways to turn the carousel
  const start = useRef(null);
  const down = (e) => { start.current = e.clientX; dragged.current = false; };
  const up = (e) => {
    if (start.current == null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) > 40) { dragged.current = true; go(active + (dx < 0 ? 1 : -1)); setTimeout(() => { dragged.current = false; }, 0); }
  };

  const a = albums[active];
  const where = [a?.place, a?.date].filter(Boolean).join(', ');
  const spacing = narrow ? 2.75 : 3.15;

  return (
    <div className="alv3d">
      <div className="alv3d__stage" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { start.current = null; }}>
        <Canvas
          dpr={[1, 1.8]}
          gl={{ antialias: true, alpha: true }}
          camera={{ fov: 32, position: [0, 0.7, 16] }}
          onCreated={({ camera }) => { camRef.current = camera; }}
          aria-hidden="true"
        >
          <fog attach="fog" args={['#3a121a', 11, 26]} />
          <ambientLight intensity={0.55} color="#ffe9dc" />
          <spotLight position={[2.5, 7, 7]} angle={0.55} penumbra={0.9} intensity={160} color="#fff1e0" />
          <pointLight position={[-5, 2.5, -3]} intensity={26} color="#ff9fb1" />
          <directionalLight position={[-3, 2, 5]} intensity={0.6} color="#ffd9c0" />
          <Rig narrow={narrow} opening={opening} />
          {/* velvet floor: sheen gives the soft light-catching pile */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -H / 2 - 0.03, 0]}>
            <planeGeometry args={[60, 60]} />
            <meshPhysicalMaterial color="#3b1219" roughness={0.95} sheen={1} sheenColor="#c25a6c" sheenRoughness={0.45} />
          </mesh>
          {/* back wall of the case, so the floor meets velvet instead of ending at a horizon line */}
          <mesh position={[0, 4, -7]}>
            <planeGeometry args={[60, 16]} />
            <meshPhysicalMaterial color="#331017" roughness={0.95} sheen={1} sheenColor="#a84a5c" sheenRoughness={0.5} />
          </mesh>
          <ContactShadows position={[0, -H / 2 - 0.02, 0]} opacity={0.8} scale={18} blur={2.4} far={4.5} color="#000000" />
          {tex && albums.map((al, k) => (
            <Album key={al._id || al.slug} album={al} tex={tex[k]} k={k} active={active} spacing={spacing} narrow={narrow}
              onPick={go} onOpen={open} dragged={dragged} opening={opening} introDone={introDone} parts={parts} />
          ))}
        </Canvas>
      </div>

      <div className="alv3d__bar">
        <button type="button" className="alv3d__nav" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous album">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
        </button>
        <div className="alv3d__cap" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
              transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <strong>{a?.title}</strong>
              {where && <span>{where}</span>}
              <button type="button" className="alv3d__open" onClick={() => open(active, parts.current[active]?.hinge, parts.current[active]?.root)}>Open album</button>
            </motion.div>
          </AnimatePresence>
        </div>
        <button type="button" className="alv3d__nav" onClick={() => go(active + 1)} disabled={active === n - 1} aria-label="Next album">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
        </button>
      </div>
      <p className="alv3d__count" aria-hidden="true">{active + 1} of {n}</p>
    </div>
  );
}
