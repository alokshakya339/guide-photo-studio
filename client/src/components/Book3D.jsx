import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { THEMES, bookFaces, label, themeOf, useNarrow } from '../pages/Albums.jsx';
import { fontsReady, paintFace, palOf, toTexture } from './albumPaint.js';

/**
 * The album as a real three.js book: paper sheets that bend as they turn (GSAP drives each turn),
 * a hardcover and spine, and page artwork painted from the same layouts as the CSS book.
 * Spread mode on wide screens (two pages); one page at a time on phones held upright.
 */

const PW = 3; // page width and height (scene units)
const PH = 4;
const GAP = 0.006; // space between stacked sheets
const SEG = 30; // bend resolution across the page
const WINDOW = 4; // sheets either side of the open spread that keep painted textures
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function mirrored(tex) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.x = -1;
  tex.offset.x = 1;
  return tex;
}

/* ---------- one paper sheet: front (right-hand page) and back (left-hand page) ---------- */

function Sheet({ k, prog, sheets, mats, single }) {
  const group = useRef();
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(PW, PH, SEG, 1);
    g.translate(PW / 2, 0, 0); // hinge on the spine (x = 0)
    g.userData.base = g.attributes.position.array.slice();
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  const bent = useRef(false);

  useFrame(() => {
    const v = prog[k].v;
    const g = group.current;
    if (!g) return;
    g.rotation.y = -v * Math.PI;
    // stacked on the right before turning, on the left after; lifted a little mid-turn
    const zr = (sheets - k) * GAP; const zl = (k + 1) * GAP;
    g.position.z = zr + (zl - zr) * v + Math.sin(v * Math.PI) * 0.05;
    // phones: pages already turned swing out of view
    g.visible = !(single && v >= 0.999);

    const turning = v > 0.001 && v < 0.999;
    if (!turning && !bent.current) return;
    const pos = geo.attributes.position.array;
    const base = geo.userData.base;
    const curl = Math.sin(v * Math.PI) * 0.85; // how far the free edge lags behind
    for (let i = 0; i < pos.length; i += 3) {
      const t = base[i] / PW;
      const a = curl * t * t; // bend angle grows toward the free edge
      pos[i] = base[i] * Math.cos(a * 0.5);
      pos[i + 2] = turning ? -Math.sin(a) * PW * 0.32 * t : 0;
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    bent.current = turning;
  });

  return (
    <group ref={group}>
      <mesh geometry={geo} material={mats.front} />
      <mesh geometry={geo} material={mats.back} />
    </group>
  );
}

/* ---------- covers, spine and the page blocks under the sheets ---------- */

function Boards({ leather, paper, prog, sheets, single }) {
  const left = useRef(); const right = useRef(); const spine = useRef(); const lBlock = useRef(); const rBlock = useRef();
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: leather, roughness: 0.6 }), [leather]);
  const pmat = useMemo(() => new THREE.MeshStandardMaterial({ color: paper, roughness: 0.9 }), [paper]);
  useEffect(() => () => { mat.dispose(); pmat.dispose(); }, [mat, pmat]);
  useFrame(() => {
    let l = 0;
    for (let k = 0; k < sheets; k += 1) l += prog[k].v;
    const r = sheets - l;
    const open = !single && l > 0.45;
    left.current.visible = open; spine.current.visible = open; lBlock.current.visible = open && l > 1.2;
    const depthR = Math.max(0.001, (r - 1) * GAP); const depthL = Math.max(0.001, (l - 1) * GAP);
    rBlock.current.scale.z = depthR; rBlock.current.position.z = depthR / 2;
    lBlock.current.scale.z = depthL; lBlock.current.position.z = depthL / 2;
  });
  return (
    <group>
      <mesh ref={right} position={[PW / 2 + 0.02, 0, -0.035]} material={mat}><boxGeometry args={[PW + 0.1, PH + 0.12, 0.06]} /></mesh>
      <mesh ref={left} position={[-PW / 2 - 0.02, 0, -0.035]} material={mat}><boxGeometry args={[PW + 0.1, PH + 0.12, 0.06]} /></mesh>
      <mesh ref={spine} position={[0, 0, -0.05]} material={mat}><boxGeometry args={[0.14, PH + 0.12, 0.05]} /></mesh>
      <mesh ref={rBlock} position={[PW / 2, 0, 0]} material={pmat}><boxGeometry args={[PW - 0.04, PH - 0.04, 1]} /></mesh>
      <mesh ref={lBlock} position={[-PW / 2, 0, 0]} material={pmat}><boxGeometry args={[PW - 0.04, PH - 0.04, 1]} /></mesh>
    </group>
  );
}

/* ---------- soft shadow the book casts on the backdrop ---------- */

function useShadowTex() {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, 'rgba(40,20,10,0.42)'); g.addColorStop(0.55, 'rgba(40,20,10,0.14)'); g.addColorStop(1, 'rgba(40,20,10,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
}

/* ---------- the scene ---------- */

function Scene({ album, faces, single, flipped, setReady }) {
  const theme = themeOf(album);
  const T = THEMES[theme];
  const P = palOf(theme);
  const sheets = single ? faces.length : faces.length / 2;
  const prog = useMemo(() => Array.from({ length: sheets }, () => ({ v: 0 })), [sheets]);
  const book = useRef();
  const tilt = useRef();
  const flippedRef = useRef(flipped);
  const { camera, size } = useThree();
  const shadow = useShadowTex();

  // one front + one back material per sheet; textures are painted in as the reader gets near
  const mats = useMemo(() => Array.from({ length: sheets }, () => ({
    front: new THREE.MeshStandardMaterial({ color: P.paper, roughness: 0.82, side: THREE.FrontSide }),
    back: new THREE.MeshStandardMaterial({ color: P.paper, roughness: 0.82, side: THREE.BackSide }),
  })), [sheets, P.paper]);
  useEffect(() => () => mats.forEach((m) => { m.front.map?.dispose(); m.back.map?.dispose(); m.front.dispose(); m.back.dispose(); }), [mats]);

  // paint the faces around the open spread (and drop those far away to save memory)
  const res = size.width < 700 ? [600, 800] : [768, 1024];
  // `${k}:front|back` → true; a fresh cache whenever the materials are rebuilt (e.g. spread → single page
  // on phones, where useNarrow flips after mount), otherwise the new pages are skipped and stay blank
  const painted = useMemo(() => ({ current: new Map() }), [mats]);
  const paperBack = useRef(null);
  useEffect(() => {
    let live = true;
    (async () => {
      await fontsReady();
      if (single && !paperBack.current) paperBack.current = mirrored(await paintFace({ kind: 'paper' }, album, T, theme, res[0], res[1], 'back'));
      const want = [];
      for (let k = Math.max(0, flipped - WINDOW); k < Math.min(sheets, flipped + WINDOW); k += 1) want.push(k);
      want.sort((a, b) => Math.abs(a - flipped + 0.5) - Math.abs(b - flipped + 0.5)); // nearest first
      for (const k of want) {
        if (!live) return;
        for (const side of ['front', 'back']) {
          const key = `${k}:${side}`;
          if (painted.current.has(key)) continue;
          const m = mats[k][side];
          let tex;
          if (single && side === 'back') tex = paperBack.current;
          else {
            const face = single ? faces[k] : faces[2 * k + (side === 'back' ? 1 : 0)];
            if (!face) continue;
            tex = await paintFace(face, album, T, theme, res[0], res[1], side);
            if (side === 'back') mirrored(tex);
          }
          if (!live) { if (tex !== paperBack.current) tex.dispose(); return; }
          m.map = tex; m.color.set('#ffffff'); m.needsUpdate = true;
          painted.current.set(key, true);
        }
        if (k === 0) setReady(true);
      }
      // forget faces far from the reader
      for (const key of [...painted.current.keys()]) {
        const k = Number(key.split(':')[0]);
        if (k > 0 && Math.abs(k - flipped) > WINDOW + 2) {
          const side = key.split(':')[1];
          const m = mats[k][side];
          if (m.map && m.map !== paperBack.current) m.map.dispose();
          m.map = null; m.color.set(P.paper); m.needsUpdate = true;
          painted.current.delete(key);
        }
      }
    })();
    return () => { live = false; };
  }, [flipped, sheets, mats, faces, album, T, theme, single, res[0], res[1], P.paper, setReady]); // eslint-disable-line react-hooks/exhaustive-deps

  // turn the sheets: GSAP, one after another when jumping several pages
  const first = useRef(true);
  useEffect(() => {
    const from = flippedRef.current;
    flippedRef.current = flipped;
    const instant = first.current || reduce();
    first.current = false;
    const forward = flipped >= from;
    prog.forEach((p, k) => {
      const target = k < flipped ? 1 : 0;
      if (p.v === target) return;
      const order = forward ? k - from : from - 1 - k;
      gsap.to(p, { v: target, duration: instant ? 0 : 1.05, delay: instant ? 0 : Math.max(0, order) * 0.09, ease: 'power2.inOut', overwrite: true });
    });
    // keep the visible part of the book centred (closed: the cover; at the end: the back cover)
    const x = single ? -PW / 2 : flipped === 0 ? -PW / 2 : flipped === sheets ? PW / 2 : 0;
    gsap.to(book.current.position, { x, duration: instant ? 0 : 0.9, ease: 'power3.inOut', overwrite: true });
  }, [flipped, prog, single, sheets]);

  // frame the book to the canvas
  useEffect(() => {
    const w = (single ? PW : PW * 2) * 1.08 + 0.3;
    const h = PH * 1.1 + 0.2;
    const f = THREE.MathUtils.degToRad(camera.fov / 2);
    const dist = Math.max(h / 2 / Math.tan(f), w / 2 / Math.tan(f) / camera.aspect);
    camera.position.set(0, 0, dist);
    camera.lookAt(0, 0, 0);
  }, [camera, size.width, size.height, single]);

  // a gentle tilt that follows the pointer
  useFrame((state, dt) => {
    if (!tilt.current) return;
    // phones: no pointer to follow (the last tap would leave the page skewed), so just the resting tilt
    const px = single ? 0 : state.pointer.x; const py = single ? 0 : state.pointer.y;
    tilt.current.rotation.y = THREE.MathUtils.damp(tilt.current.rotation.y, px * 0.1, 3, dt);
    tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, -0.12 + py * 0.05, 3, dt);
  });

  return (
    <group ref={tilt}>
      <mesh position={[0, -0.18, -0.4]} scale={[single ? PW * 1.45 : PW * 2.55, PH * 1.22, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <group ref={book}>
        <Boards leather={P.leather} paper={P.paper2} prog={prog} sheets={sheets} single={single} />
        {prog.map((_, k) => <Sheet key={k} k={k} prog={prog} sheets={sheets} mats={mats[k]} single={single} />)}
      </group>
    </group>
  );
}

/* ---------- viewer: canvas + the same controls as the CSS book ---------- */

export default function Book3D({ album, pages }) {
  const single = useNarrow();
  const faces = useMemo(() => bookFaces(pages, single), [pages, single]);
  const sheets = single ? faces.length : faces.length / 2;
  const last = single ? sheets - 1 : sheets;
  const [flipped, setFlipped] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => { setFlipped(0); }, [single]);
  const go = useCallback((t) => setFlipped(Math.max(0, Math.min(last, t))), [last]);
  const next = useCallback(() => setFlipped((f) => Math.min(last, f + 1)), [last]);
  const prev = useCallback(() => setFlipped((f) => Math.max(0, f - 1)), []);

  useEffect(() => {
    const on = (e) => {
      if (e.target.closest?.('input, textarea, select')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(last);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [next, prev, go, last]);

  // tap the right part to turn forward, the left to go back; swipe either way
  const start = useRef(null);
  const swiped = useRef(false);
  const down = (e) => { start.current = { x: e.clientX, y: e.clientY }; swiped.current = false; };
  const up = (e) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x; const dy = e.clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped.current = true; (dx < 0 ? next : prev)(); }
  };
  const click = (e) => {
    if (swiped.current) { swiped.current = false; return; }
    const r = e.currentTarget.getBoundingClientRect();
    (e.clientX - r.left < r.width * (single ? 0.3 : 0.5) ? prev : next)();
  };

  const where = single
    ? label(faces[flipped])
    : [label(flipped > 0 ? faces[flipped * 2 - 1] : null), label(flipped < sheets ? faces[flipped * 2] : null)].filter(Boolean).join(' · ');

  return (
    <div className="bk bk3d">
      <div className={`bk3d__stage ${ready ? 'is-ready' : ''}`} onPointerDown={down} onPointerUp={up} onClick={click} role="img" aria-label={`${album.title} album: ${where || 'cover'}`}>
        <Canvas dpr={[1, 2]} gl={{ antialias: true, alpha: true }} camera={{ fov: 28, position: [0, 0, 12] }} aria-hidden="true">
          <ambientLight intensity={0.9} color="#fff6ec" />
          <directionalLight position={[2, 4, 6]} intensity={1.6} color="#fff3e2" />
          <directionalLight position={[-4, -1, 3]} intensity={0.35} color="#ffe0d0" />
          <Scene album={album} faces={faces} single={single} flipped={flipped} setReady={setReady} />
        </Canvas>
      </div>
      <div className="bk__bar">
        <button type="button" className="alb-nav" onClick={prev} disabled={flipped === 0} aria-label="Previous page">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
        </button>
        <div className="bk__scrub">
          <span className="bk__where" aria-live="polite">{where}</span>
          <input type="range" min="0" max={last} value={flipped} onChange={(e) => go(Number(e.target.value))} aria-label="Go to page" style={{ '--p': `${(flipped / last) * 100}%` }} />
        </div>
        <button type="button" className="alb-nav" onClick={next} disabled={flipped === last} aria-label="Next page">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
        </button>
      </div>
      <p className="bk__tip">Tap or swipe the right page to turn forward, the left to go back<span className="bk__keys"> · Arrow keys work too</span></p>
    </div>
  );
}
