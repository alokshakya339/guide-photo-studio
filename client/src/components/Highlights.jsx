import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useApi } from '../api.js';

/**
 * Instagram-style story highlights: a row of round covers; tapping one opens full-screen stories
 * (photos and videos, progress bars, tap left/right, hold to pause, swipe down to close, then on to the next highlight).
 */
const STORY_MS = 5000;
const SEEN_KEY = 'gps-highlights-seen';
const NUDGE_KEY = 'gps-highlights-nudged';
const readSeen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'); } catch { return []; } };
export const isVideo = (u) => /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(String(u || ''));

/** A circle / avatar picture: the photo, or the first frame of a video. */
function Thumb({ src }) {
  if (!src) return null;
  return isVideo(src)
    ? <video src={`${src}#t=0.1`} muted playsInline preload="metadata" aria-hidden="true" />
    : <img src={src} alt="" loading="lazy" draggable="false" />;
}

export default function Highlights() {
  const { data } = useApi('/highlights');
  const list = data || [];
  const [open, setOpen] = useState(null); // index of the highlight being watched
  const [seen, setSeen] = useState([]);
  const row = useRef(null);
  const [edge, setEdge] = useState({ l: false, r: false });

  useEffect(() => { setSeen(readSeen()); }, []);
  const markSeen = useCallback((id) => {
    setSeen((s) => {
      if (s.includes(String(id))) return s;
      const next = [...s, String(id)];
      try { localStorage.setItem(SEEN_KEY, JSON.stringify(next)); } catch { /* private mode */ }
      return next;
    });
  }, []);

  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    // Judge by the first/last circle, not the scroll box: the row's end padding alone shouldn't count as "more".
    const box = el.getBoundingClientRect();
    const first = el.firstElementChild?.getBoundingClientRect();
    const last = el.lastElementChild?.getBoundingClientRect();
    setEdge({ l: !!first && first.left < box.left - 2, r: !!last && last.right > box.right + 2 });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, list.length]);

  // The first time the row comes into view and has more to the right, glide it a little and back:
  // shows people (especially on phones) that it scrolls.
  useEffect(() => {
    const el = row.current;
    if (!el || !list.length || typeof IntersectionObserver === 'undefined') return undefined;
    try { if (sessionStorage.getItem(NUDGE_KEY)) return undefined; } catch { /* ignore */ }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let t1; let t2;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (el.scrollWidth <= el.clientWidth + 4 || el.scrollLeft > 4) return;
      try { sessionStorage.setItem(NUDGE_KEY, '1'); } catch { /* ignore */ }
      t1 = setTimeout(() => el.scrollTo({ left: Math.min(90, el.scrollWidth - el.clientWidth), behavior: 'smooth' }), 700);
      t2 = setTimeout(() => el.scrollTo({ left: 0, behavior: 'smooth' }), 1500);
    }, { threshold: 0.9 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(t1); clearTimeout(t2); };
  }, [list.length]);

  const scrollBy = (d) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.7, behavior: 'smooth' });

  if (!list.length) return null;
  return (
    <section className="hl" aria-label="Story highlights">
      <div className="container">
        <div className="hl__head">
          <span className="hl__kicker">Stories</span>
          <h2 className="hl__heading">Moments from <em>real weddings</em></h2>
          <p className="hl__sub">Tap a circle to watch the story</p>
        </div>
        <div className={`hl__wrap ${edge.l ? 'has-l' : ''} ${edge.r ? 'has-r' : ''}`}>
          {edge.l && <button type="button" className="hl__arrow hl__arrow--l" onClick={() => scrollBy(-1)} aria-label="Scroll highlights left"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg></button>}
          <ul className={`hl__row ${list.length < 6 ? 'hl__row--few' : ''}`} ref={row} onScroll={measure}>
            {list.map((h, i) => {
              const watched = seen.includes(String(h.id));
              const vids = (h.items || []).some(isVideo);
              return (
                <li key={h.id || i} style={{ '--i': i }}>
                  <button type="button" className={`hl__item ${watched ? 'is-seen' : ''}`} onClick={() => setOpen(i)} aria-label={`Watch ${h.title} stories (${h.items?.length || 1})`}>
                    <span className="hl__ring">
                      <span className="hl__pic"><Thumb src={h.cover} /></span>
                      <span className="hl__badge" aria-hidden="true">
                        {vids
                          ? <svg viewBox="0 0 24 24"><rect x="3" y="6.5" width="12" height="11" rx="2.5" /><path d="m15 10.5 6-3.5v10l-6-3.5z" /></svg>
                          : <svg viewBox="0 0 24 24"><path d="m9 6.5 9 5.5-9 5.5z" /></svg>}
                      </span>
                    </span>
                    <span className="hl__title">{h.title}</span>
                    {h.items?.length > 0 && <span className="hl__count">{h.items.length} {h.items.length === 1 ? 'story' : 'stories'}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {edge.r && <button type="button" className="hl__arrow hl__arrow--r" onClick={() => scrollBy(1)} aria-label="Scroll highlights right"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>}
        </div>
      </div>
      {open != null && <StoryViewer list={list} start={open} onSeen={markSeen} onClose={() => setOpen(null)} />}
    </section>
  );
}

function StoryViewer({ list, start, onSeen, onClose }) {
  const [h, setH] = useState(start);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [dur, setDur] = useState(STORY_MS); // this story's length (videos: their real duration)
  const [muted, setMuted] = useState(false);
  const [drag, setDrag] = useState(0);
  const down = useRef(null);
  const vid = useRef(null);
  const hl = list[h];
  const items = hl?.items || [];
  const src = items[i];
  const video = isVideo(src);

  const close = useCallback(() => onClose(), [onClose]);
  const next = useCallback(() => {
    if (i + 1 < items.length) { setI(i + 1); return; }
    if (h + 1 < list.length) { setH(h + 1); setI(0); return; }
    close();
  }, [i, items.length, h, list.length, close]);
  const prev = useCallback(() => {
    if (i > 0) { setI(i - 1); return; }
    if (h > 0) { setH(h - 1); setI(Math.max(0, (list[h - 1]?.items?.length || 1) - 1)); }
  }, [i, h, list]);
  const jump = (d) => { const t = h + d; if (t >= 0 && t < list.length) { setH(t); setI(0); } else if (d > 0) close(); };

  useEffect(() => { if (hl) onSeen(hl.id); }, [hl, onSeen]);
  useEffect(() => { setLoaded(false); setBuffering(false); setDur(STORY_MS); }, [h, i]);
  // photos: auto-advance once loaded (and not while held). Videos advance on "ended".
  useEffect(() => {
    if (video || paused || !loaded) return undefined;
    const t = setTimeout(next, STORY_MS);
    return () => clearTimeout(t);
  }, [video, paused, loaded, next, h, i]);
  // videos: follow pause / hold
  useEffect(() => {
    const v = vid.current;
    if (!v || !video) return;
    if (paused) v.pause();
    else v.play().catch(() => { v.muted = true; setMuted(true); v.play().catch(() => {}); });
  }, [paused, video, loaded, h, i]);
  // warm the next photo
  useEffect(() => {
    const n = items[i + 1] || list[h + 1]?.items?.[0];
    if (n && !isVideo(n)) { const im = new Image(); im.src = n; }
  }, [h, i, items, list]);
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const on = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
      else if (e.key === 'm' || e.key === 'M') setMuted((m) => !m);
    };
    window.addEventListener('keydown', on);
    return () => { document.body.style.overflow = prevOverflow; window.removeEventListener('keydown', on); };
  }, [close, next, prev]);

  if (!hl) return null;
  const onDown = (e) => { down.current = { x: e.clientX, y: e.clientY, t: Date.now() }; setPaused(true); };
  const onMove = (e) => { if (down.current) setDrag(Math.max(0, e.clientY - down.current.y)); };
  const onUp = (e) => {
    const d = down.current; down.current = null; setPaused(false); setDrag(0);
    if (!d) return;
    const dx = e.clientX - d.x; const dy = e.clientY - d.y;
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) { close(); return; }
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { jump(dx < 0 ? 1 : -1); return; }
    if (Date.now() - d.t > 350) return; // a hold, not a tap
    const r = e.currentTarget.getBoundingClientRect();
    (e.clientX - r.left < r.width * 0.33 ? prev : next)();
  };
  const running = !paused && loaded && !buffering;
  const blur = video ? (isVideo(hl.cover) ? null : hl.cover) : src;

  return createPortal(
    <div className="hlv" role="dialog" aria-modal="true" aria-label={`${hl.title} stories`} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      {h > 0 && <button type="button" className="hlv__side hlv__side--l" onClick={() => jump(-1)} aria-label="Previous highlight"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg></button>}
      <div className="hlv__frame" style={drag ? { transform: `translateY(${drag}px) scale(${1 - drag / 1600})`, opacity: 1 - drag / 600 } : undefined} key={h}>
        <div className="hlv__bars" aria-hidden="true">
          {items.map((_, k) => (
            <span key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''}>
              <i style={k === i ? { animationDuration: `${dur}ms`, animationPlayState: running ? 'running' : 'paused' } : undefined} key={`${h}-${i}-${dur}`} />
            </span>
          ))}
        </div>
        <header className="hlv__head">
          <span className="hlv__avatar"><Thumb src={hl.cover} /></span>
          <span className="hlv__who"><b>{hl.title}</b><small>Guide Photo Studio</small></span>
          {video && (
            <button type="button" className="hlv__btn" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Turn sound on' : 'Mute'}>
              {muted
                ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16.5 9.5l5 5M21.5 9.5l-5 5" /></svg>
                : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" /></svg>}
            </button>
          )}
          <button type="button" className="hlv__btn hlv__btn--play" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play' : 'Pause'}>
            {paused ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" /></svg>}
          </button>
          <button type="button" className="hlv__btn" onClick={close} aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </header>
        <div className="hlv__media" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { down.current = null; setPaused(false); setDrag(0); }}>
          {blur && <img className="hlv__blur" src={blur} alt="" aria-hidden="true" />}
          {src && (video ? (
            <video
              ref={vid}
              className={`hlv__img hlv__vid ${loaded ? 'is-in' : ''}`}
              key={src + i}
              src={src}
              playsInline
              autoPlay
              muted={muted}
              preload="auto"
              aria-label={`${hl.title}, video story ${i + 1} of ${items.length}`}
              onLoadedMetadata={(e) => { const d = e.currentTarget.duration; if (Number.isFinite(d) && d > 0) setDur(Math.round(d * 1000)); }}
              onPlaying={() => { setLoaded(true); setBuffering(false); }}
              onWaiting={() => setBuffering(true)}
              onEnded={next}
              onError={() => { setLoaded(true); setTimeout(next, 1200); }}
            />
          ) : (
            <img className={`hlv__img ${loaded ? 'is-in' : ''}`} key={src + i} src={src} alt={`${hl.title}, story ${i + 1} of ${items.length}`} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} draggable="false" />
          ))}
          {(!loaded || buffering) && <span className="hlv__spin" aria-hidden="true" />}
        </div>
        {hl.link && (
          <div className="hlv__foot">
            {/^https?:/i.test(hl.link)
              ? <a className="hlv__cta" href={hl.link} target="_blank" rel="noreferrer">{hl.linkLabel || 'See more'} <Arrow /></a>
              : <Link className="hlv__cta" to={hl.link} onClick={close}>{hl.linkLabel || 'See more'} <Arrow /></Link>}
          </div>
        )}
      </div>
      {h < list.length - 1 && <button type="button" className="hlv__side hlv__side--r" onClick={() => jump(1)} aria-label="Next highlight"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>}
    </div>,
    document.body
  );
}

const Arrow = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>;
