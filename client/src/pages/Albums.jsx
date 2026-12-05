import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useApi } from '../api.js';
import { Loader, ErrorNote, useTitle } from '../components/common.jsx';
import { IconArrow } from '../components/Icons.jsx';

/**
 * Digital wedding albums, in three styles the visitor can switch between:
 *  - Book:    a 3D album whose pages turn (CSS 3D, no library)
 *  - Gallery: a 3D coverflow you swipe through
 *  - Story:   a cinematic slideshow (Ken Burns motion, title & end cards)
 */

export const STYLES = [
  { id: 'book', label: 'Book', hint: 'Turn the pages',
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5C5.5 4.5 8.5 4.5 12 6.5v13c-3.5-2-6.5-2-9-1z" /><path d="M21 5.5c-2.5-1-5.5-1-9 1v13c3.5-2 6.5-2 9-1z" /></svg> },
  { id: 'gallery', label: 'Gallery', hint: '3D coverflow',
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="4" width="8" height="16" rx="1" /><path d="M5 6.5 2 7.5v9l3 1M19 6.5l3 1v9l-3 1" /></svg> },
  { id: 'story', label: 'Story', hint: 'Watch it play',
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="m10 9.2 5 2.8-5 2.8z" /></svg> },
];

/** Each theme changes the colours (albums.css → .alb-t--*), the page decorations and the words on the pages. */
export const THEMES = {
  wedding: {
    label: 'Wedding', opener: 'Our story', intro: 'The wedding of',
    scripts: ['Little moments', 'Forever & always', 'Just us', 'With love'],
    wish: [['Wedding Day', 'May your love grow stronger each and every passing year'], ['Together', 'Two hearts, one beautiful beginning']],
    love: 'Love', loveText: 'May your love continue to grow stronger with every passing day. Wishing you a lifetime of happiness, laughter and togetherness.',
    close: ['Happily', 'ever after'], closeText: 'Celebrating the beautiful start of a journey, and the love that will keep growing.',
    end: ['Thank you', 'for letting us tell your story.'],
  },
  prewedding: {
    label: 'Pre-wedding', opener: 'Before forever', intro: 'The love story of',
    scripts: ['Just us', 'Our little adventure', 'Stolen glances', 'You & me'],
    wish: [['Love Story', 'Every love story is beautiful, but ours is our favourite'], ['Forever starts', 'with a yes, and a lifetime of us']],
    love: 'Yes!', loveText: 'The question, the ring, the happy tears. Here’s to the beginning of forever.',
    close: ['Save', 'the date'], closeText: 'The countdown has begun. See you at the wedding!',
    end: ['To be continued…', 'see you at the wedding.'],
  },
  mocktail: {
    label: 'Mocktail party', opener: 'Cheers to', intro: 'The mocktail night of',
    scripts: ['Sip sip hooray', 'Raise a glass', 'Let’s dance', 'Party mode'],
    wish: [['Cheers!', 'To love, laughter and a night to remember'], ['Let’s Party', 'Good friends, great music, endless mocktails']],
    love: 'Cheers', loveText: 'Here’s to the couple, the music, the dance floor and every glass raised tonight.',
    close: ['What', 'a night'], closeText: 'Thank you for dancing, laughing and raising a glass with us.',
    end: ['Cheers!', 'to a night we’ll never forget.'],
  },
};
export const themeOf = (a) => (THEMES[a?.theme] ? a.theme : 'wedding');

const pad = (n) => String(n).padStart(2, '0');
/** "Anisha & Paresh" → ["A", "P"] */
const monogram = (title = '') => String(title).split(/\s*(?:&|\band\b|\+|,)\s*/i).map((w) => w.trim()[0]).filter(Boolean).slice(0, 2).map((c) => c.toUpperCase());
const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Monogram({ title, className = '' }) {
  const [a, b] = monogram(title);
  return (
    <span className={`alb-mono ${className}`} aria-hidden="true">
      <span>{a}</span>{b && <><i /><span>{b}</span></>}
    </span>
  );
}

/* ============================== /albums ============================== */

// The 3D album case (three.js + React Three Fiber + GSAP + Motion) loads only in browsers with WebGL.
const AlbumCase3D = lazy(() => import('../components/AlbumCase3D.jsx'));
const Book3D = lazy(() => import('../components/Book3D.jsx'));
function canWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

const WAYS = {
  book: 'Turn the pages of the designed album, spread by spread.',
  gallery: 'Flick through every photo, then tap one to see it large.',
  story: 'Sit back while the day plays as a slideshow, start to finish.',
};

export function Albums() {
  useTitle('Wedding Albums');
  const { data, loading, error } = useApi('/albums');
  const count = data?.length || 0;
  const [three, setThree] = useState(false); // false on the server and first paint: the velvet slots
  useEffect(() => { setThree(canWebGL()); }, []);
  const slots = count > 0 && (
    <ul className="alv__case" aria-label="Albums">
      {data.map((a, n) => (
        <li key={a._id} className="alv__slot" style={{ '--i': n }}>
          <AlbumCard a={a} n={n} />
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <section className="alv">
        <div className="container alv__head">
          <h1>Wedding albums</h1>
          <p>Weddings we photographed, bound as albums. Open one to turn its pages, browse every photo, or watch it play.</p>
        </div>
        <div className="container">
          {loading && <Loader />}
          <ErrorNote error={error} />
          {data && !count && (
            <div className="alv__empty">
              <p>No albums are online yet. Until they are, the photographs are in the portfolio.</p>
              <Link to="/portfolio" className="ebtn ebtn--light">See the portfolio</Link>
            </div>
          )}
        </div>
        {count > 0 && (three ? (
          <Suspense fallback={slots}>
            <AlbumCase3D albums={data} />
            <ul className="sr-only" aria-label="All albums">
              {data.map((a) => <li key={a._id}><Link to={`/albums/${a.slug}`}>{a.title}</Link></li>)}
            </ul>
          </Suspense>
        ) : slots)}
      </section>

      {count > 0 && (
        <section className="alv-ways">
          <div className="container alv-ways__inner">
            <h2>Every album opens three ways</h2>
            <ul>
              {STYLES.map((s) => (
                <li key={s.id}>
                  <span className="alv-ways__icon">{s.icon}</span>
                  <b>{s.label}</b>
                  <span>{WAYS[s.id]}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

function AlbumCard({ a, n }) {
  const where = [a.place, a.date].filter(Boolean).join(', ');
  const kind = `${THEMES[themeOf(a)].label} album${a.count ? `, ${a.count} pages` : ''}`;
  return (
    <Link to={`/albums/${a.slug}`} className={`alb-card alb-t--${themeOf(a)}`}>
      <div className="alb-card__stage">
        <div className="alb-card__book">
          <span className="alb-card__pages" aria-hidden="true" />
          <span className="alb-card__peek" aria-hidden="true">{a.peek?.[1] && <img src={a.peek[1]} alt="" loading="lazy" />}</span>
          <div className="alb-card__cover">
            {a.cover && <img src={a.cover} alt={`${a.title} album cover`} loading={n < 3 ? 'eager' : 'lazy'} />}
            <span className="alb-card__frame" aria-hidden="true" />
            <span className="alb-card__shade" aria-hidden="true" />
            <span className="alb-card__title">
              <Monogram title={a.title} />
              <strong>{a.title}</strong>
              <small>{a.subtitle || 'The Wedding'}</small>
            </span>
            <span className="alb-card__spine" aria-hidden="true" />
          </div>
        </div>
        <span className="alb-card__floor" aria-hidden="true" />
      </div>
      <span className="alb-card__body">
        <strong>{a.title}</strong>
        {where && <small>{where}</small>}
        <small className="alb-card__kind">{kind}</small>
      </span>
    </Link>
  );
}

/* ============================== /albums/:slug ============================== */

export function Album() {
  const { slug } = useParams();
  const { data: a, loading, error } = useApi(`/albums/${slug}`, [slug]);
  const [params, setParams] = useSearchParams();
  const style = STYLES.some((s) => s.id === params.get('view')) ? params.get('view') : a?.style || 'book';
  const setStyle = (id) => setParams(id === (a?.style || 'book') ? {} : { view: id }, { replace: true });
  const stage = useRef(null);
  // fs: false | 'native' (Fullscreen API) | 'css' (fixed overlay, for iPhone where the API is missing)
  const [fs, setFs] = useState(false);
  const [hint, setHint] = useState(false);
  const landPhone = useNarrow('(orientation: landscape) and (max-height: 540px)'); // phone turned sideways
  const full = Boolean(fs) || landPhone;
  const [three, setThree] = useState(false); // the three.js book, once in a browser with WebGL
  useEffect(() => { setThree(canWebGL()); }, []);
  useTitle(a ? `${a.title} — Wedding Album` : 'Wedding Album');

  // Phones: the album takes the whole screen (no tab bar / chat button over the controls).
  useEffect(() => {
    document.body.classList.add('alb-immersive');
    return () => document.body.classList.remove('alb-immersive');
  }, []);
  useEffect(() => {
    document.body.classList.toggle('alb-fs-lock', full);
    return () => document.body.classList.remove('alb-fs-lock');
  }, [full]);
  useEffect(() => {
    const on = () => setFs((cur) => (fsElement() ? 'native' : cur === 'css' ? 'css' : false));
    document.addEventListener('fullscreenchange', on);
    document.addEventListener('webkitfullscreenchange', on);
    return () => { document.removeEventListener('fullscreenchange', on); document.removeEventListener('webkitfullscreenchange', on); };
  }, []);
  useEffect(() => {
    if (fs !== 'css') return undefined;
    const on = (e) => { if (e.key === 'Escape') setFs(false); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [fs]);
  useEffect(() => {
    if (!hint) return undefined;
    const t = setTimeout(() => setHint(false), 4200);
    return () => clearTimeout(t);
  }, [hint]);
  const enterFs = async () => {
    const el = stage.current;
    const req = el?.requestFullscreen || el?.webkitRequestFullscreen;
    let native = false;
    if (req) { try { await req.call(el, { navigationUI: 'hide' }); native = true; } catch { /* fall back below */ } }
    if (!native) setFs('css');
    // Phones: turn the album sideways for the two-page spread (Android; iPhone shows a hint instead).
    if (window.matchMedia('(pointer: coarse)').matches) {
      try { await window.screen.orientation.lock('landscape'); } catch { if (window.matchMedia('(orientation: portrait)').matches) setHint(true); }
    }
  };
  const exitFs = () => {
    try { window.screen.orientation?.unlock?.(); } catch { /* not supported */ }
    if (fsElement()) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
    setFs(false);
    setHint(false);
  };

  if (loading) return <div className="section alb-pad"><Loader /></div>;
  if (error || !a) {
    return (
      <section className="section alb-pad">
        <div className="container alb-empty">
          <p className="eyebrow">Album</p>
          <h1 className="etitle">This album isn’t <em>available</em></h1>
          <p className="esub">It may have been moved or made private.</p>
          <Link to="/albums" className="ebtn ebtn--dark">All albums <IconArrow width={16} height={16} /></Link>
        </div>
      </section>
    );
  }
  const pages = a.pages || [];
  const theme = themeOf(a);
  const meta = [a.date, a.place, `${pages.length} photos`].filter(Boolean);

  return (
    <div className={`alb-view alb-t--${theme}`}>
      <section className={`alb-show is-${style} ${full ? 'is-fs' : ''}`}>
        {a.cover && <img className="alb-show__bg" src={a.cover} alt="" aria-hidden="true" />}
        <header className="container alb-show__head">
          <div className="alb-show__title">
            <Link to="/albums" className="alb-back"><IconArrow width={14} height={14} /> All albums</Link>
            <p className="alb-show__kicker"><span>{THEMES[theme].label}</span>{a.subtitle && !a.subtitle.toLowerCase().replace(/[^a-z]/g, '').includes(THEMES[theme].label.toLowerCase().replace(/[^a-z]/g, '')) && <> · {a.subtitle}</>}</p>
            <h1>{a.title}</h1>
            <p className="alb-view__meta">{meta.map((m, i) => <span key={i}>{m}</span>)}</p>
          </div>
          <div className="alb-tools">
            <StyleSwitch style={style} setStyle={setStyle} />
            {pages.length > 0 && (
              <button type="button" className="alb-fs" onClick={enterFs} aria-label="Full screen" title="Full screen">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
              </button>
            )}
          </div>
        </header>

        <div ref={stage} className={`alb-stage alb-stage--${style} alb-t--${theme} ${full ? 'is-fs' : ''} ${fs === 'css' || (landPhone && fs !== 'native') ? 'is-fixed' : ''}`}>
          {full && pages.length > 0 && (
            <div className="alb-fsbar">
              <Link to="/albums" className="alb-fsbar__back" aria-label="All albums"><IconArrow width={14} height={14} /></Link>
              <strong>{a.title}</strong>
              <StyleSwitch style={style} setStyle={setStyle} compact />
              {fs ? (
                <button type="button" className="alb-fsbar__btn" onClick={exitFs} aria-label="Exit full screen" title="Exit full screen">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /></svg>
                </button>
              ) : (
                <button type="button" className="alb-fsbar__btn" onClick={enterFs} aria-label="Full screen" title="Full screen">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
                </button>
              )}
            </div>
          )}
          {pages.length === 0 ? <p className="alb-stage__empty">Pages are being added to this album.</p> : (
            <>
              {style === 'book' && (three
                ? <Suspense fallback={<BookViewer key="book" album={a} pages={pages} />}><Book3D key="book3d" album={a} pages={pages} /></Suspense>
                : <BookViewer key="book" album={a} pages={pages} />)}
              {style === 'gallery' && <GalleryViewer key="gallery" album={a} pages={pages} />}
              {style === 'story' && <StoryViewer key="story" album={a} pages={pages} />}
            </>
          )}
          {hint && (
            <button type="button" className="alb-rotate" onClick={() => setHint(false)}>
              <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="16" y="6" width="16" height="30" rx="3" /><path d="M22 31h4" /><path d="M38 30a14 14 0 0 1-10 12M28 42l1-4M28 42l4 1" /></svg>
              <span>Turn your phone sideways<br /><small>to see the album as a two-page spread</small></span>
            </button>
          )}
        </div>
      </section>

      {a.note && (
        <section className="alb-about">
          <div className="container alb-about__inner">
            <Monogram title={a.title} className="alb-mono--ink" />
            <blockquote>{a.note}</blockquote>
            <p>{[a.title, a.place, a.date].filter(Boolean).join(' · ')}</p>
          </div>
        </section>
      )}

      <section className="alb-cta">
        <div className="container alb-cta__inner">
          <p className="eyebrow">Your album</p>
          <h2 className="etitle">Want your {theme === 'mocktail' ? 'celebration' : theme === 'prewedding' ? 'love story' : 'wedding'} <em>bound like this?</em></h2>
          <p className="esub">Every Guide shoot can come with a designed album: printed and bound by hand, and as a digital album to share with family.</p>
          <div className="alb-cta__btns">
            <Link to="/contact" className="ebtn ebtn--dark">Check your date <IconArrow width={16} height={16} /></Link>
            <Link to="/albums" className="ebtn ebtn--line">More albums</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

const fsElement = () => (typeof document === 'undefined' ? null : document.fullscreenElement || document.webkitFullscreenElement || null);

/** Book / Gallery / Story switch (full in the page header, icons only in the full-screen bar). */
function StyleSwitch({ style, setStyle, compact = false }) {
  return (
    <div className={`alb-switch ${compact ? 'alb-switch--compact' : ''}`} role="tablist" aria-label="Album style">
      {STYLES.map((s) => (
        <button key={s.id} type="button" role="tab" aria-selected={style === s.id} className={style === s.id ? 'is-on' : ''} onClick={() => setStyle(s.id)} aria-label={compact ? s.label : undefined}>
          {s.icon}<span><b>{s.label}</b><small>{s.hint}</small></span>
        </button>
      ))}
    </div>
  );
}

/* Shared: keyboard + swipe helpers */
function useKeys(prev, next, extra) {
  useEffect(() => {
    const on = (e) => {
      if (e.target.closest?.('input, textarea, select')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      else extra?.(e);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [prev, next, extra]);
}
function swipe(prev, next) {
  let x = null; let y = null;
  return {
    onPointerDown: (e) => { x = e.clientX; y = e.clientY; },
    onPointerUp: (e) => {
      if (x == null) return;
      const dx = e.clientX - x; const dy = e.clientY - y;
      x = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { (dx < 0 ? next : prev)(); e.currentTarget.dataset.swiped = '1'; }
    },
  };
}

/* ============================== 1. Book ============================== */

/**
 * Designed album pages: the photos are laid out in collage templates, like a printed album.
 * The first page is the "Our story" opener (title + photos); the rest cycle through layouts.
 */
const LAYOUTS = { torn4: 4, mosaic9: 9, open7: 7, open3: 3, hero: 1, duo: 2, trio: 3, quad: 4, wide3: 4, pair: 2, prints3: 3, prints5: 5 };
const CYCLE = ['mosaic9', 'hero', 'torn4', 'trio', 'prints3', 'wide3', 'duo', 'quad', 'mosaic9', 'pair', 'torn4', 'prints3', 'trio', 'hero', 'wide3', 'quad'];
function designPages(photos, withClosing) {
  const out = [];
  const first = photos.length >= 9 ? 'open7' : 'open3';
  const nFirst = Math.min(LAYOUTS[first], photos.length);
  out.push({ kind: 'layout', layout: first, photos: photos.slice(0, nFirst) });
  // Keep the last five photos for the closing scrapbook page (with the calendar) when there are enough.
  const closing = withClosing && photos.length - nFirst >= 8 ? 5 : 0;
  const end = photos.length - closing;
  let i = nFirst;
  let c = 0;
  while (i < end) {
    const left = end - i;
    let layout = CYCLE[c % CYCLE.length];
    if (LAYOUTS[layout] > left) layout = { 1: 'hero', 2: 'duo', 3: 'trio' }[left] || 'quad';
    out.push({ kind: 'layout', layout, photos: photos.slice(i, i + LAYOUTS[layout]) });
    i += LAYOUTS[layout];
    c += 1;
  }
  if (closing) out.push({ kind: 'layout', layout: 'prints5', photos: photos.slice(end), closing: true });
  return out.map((p, k) => ({ ...p, n: k + 1 }));
}

/** Jagged "torn paper" outline for clip-path (deterministic, so server and browser render the same). */
function tornPath(seed, edge = 3.2) {
  const r = (k) => { const x = Math.sin(seed * 97.3 + k * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const top = []; const bottom = [];
  for (let x = 0, k = 0; x <= 100; x += 2.5, k += 1) top.push(`${x}% ${(r(k) * edge).toFixed(2)}%`);
  for (let x = 100, k = 60; x >= 0; x -= 2.5, k += 1) bottom.push(`${x}% ${(100 - r(k) * edge).toFixed(2)}%`);
  return `polygon(${[...top, ...bottom].join(', ')})`;
}

/** Month calendar with a heart on the wedding day. */
function Calendar({ date }) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getUTCFullYear(); const m = d.getUTCMonth(); const day = d.getUTCDate();
  const startDow = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells = [...Array(startDow).fill(null), ...Array.from({ length: days }, (_, k) => k + 1)];
  const month = d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <div className="pg__cal" aria-label={`Wedding day: ${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}`}>
      <b>{month}</b>
      <div className="pg__cal-grid">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, k) => <span key={`w${k}`} className="pg__cal-dow">{w}</span>)}
        {cells.map((n, k) => <span key={k} className={n === day ? 'is-day' : ''}>{n || ''}</span>)}
      </div>
    </div>
  );
}

/** Line-art cocktail glasses for the mocktail theme. */
const Glasses = ({ className = '' }) => (
  <svg className={`pg__sprig pg__glasses ${className}`} viewBox="0 0 120 120" aria-hidden="true">
    <path d="M18 30h34L35 58zM35 58v34M24 92h22" /><path d="M24 38h22" />
    <circle cx="48" cy="24" r="5" /><path d="M44 30l12-22" />
    <path d="M70 38h32l-4 40a12 12 0 0 1-24 0zM86 90v-2M76 98h20M86 90v8" /><path d="M72 52h28" />
    <circle cx="96" cy="30" r="4" /><path d="M98 8l-6 30" />
    <path d="M60 12l2 4 4 1-4 2-2 4-2-4-4-2 4-1zM110 60l1.5 3 3 1-3 1.5-1.5 3-1.5-3-3-1.5 3-1z" />
  </svg>
);

/** Line-art sprig in the studio's gold, for the scrapbook pages. */
const Sprig = ({ className = '' }) => (
  <svg className={`pg__sprig ${className}`} viewBox="0 0 200 120" aria-hidden="true">
    <path d="M8 110C50 80 100 55 192 18" />
    {[[40, 88, -30], [62, 76, 20], [84, 66, -28], [104, 56, 18], [126, 46, -26], [146, 38, 16], [166, 30, -22]].map(([x, y, r], k) => (
      <path key={k} d={`M${x} ${y}c${r > 0 ? 6 : -4} ${r > 0 ? -22 : -24} ${r > 0 ? 22 : 18} ${r > 0 ? -26 : -30} ${r > 0 ? 26 : 22} ${r > 0 ? -24 : -26}c-2 ${r > 0 ? 14 : 12}-12 ${r > 0 ? 24 : 26}-26 ${r > 0 ? 24 : 26}z`} transform={`rotate(${r / 3} ${x} ${y})`} />
    ))}
    <circle cx="188" cy="16" r="5" /><circle cx="176" cy="10" r="3.5" /><circle cx="194" cy="28" r="3" />
  </svg>
);

/**
 * The faces of the book, in order. Spread mode: sheet k carries faces 2k (front, right) and 2k+1
 * (back, left once turned). Single mode: one face per sheet; the back is plain paper.
 */
export function bookFaces(pages, single) {
  const designed = designPages(pages, true);
  if (single) return [{ kind: 'cover' }, ...designed, { kind: 'end' }, { kind: 'back' }];
  const f = [{ kind: 'cover' }, { kind: 'intro' }, ...designed, { kind: 'end' }];
  if (f.length % 2 === 0) f.push({ kind: 'blank' });
  f.push({ kind: 'back' });
  return f;
}
export const label = (f) => (!f ? '' : f.kind === 'layout' ? `Page ${f.n}` : { cover: 'Cover', intro: 'Opening', end: 'The end', back: 'Back cover', blank: '' }[f.kind]);

export function useNarrow(q = '(max-width: 700px)') {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}

function BookViewer({ album, pages }) {
  const single = useNarrow(); // phones: one page at a time
  const faces = useMemo(() => bookFaces(pages, single), [pages, single]);
  const sheets = single ? faces.length : faces.length / 2;
  const [flipped, setFlipped] = useState(0); // how many sheets have been turned
  const [from, setFrom] = useState(0);
  const [turning, setTurning] = useState(new Set());
  const timer = useRef(null);
  useEffect(() => { setFlipped(0); setFrom(0); }, [single]);

  const go = useCallback((to) => {
    setFlipped((cur) => {
      const t = Math.max(0, Math.min(single ? sheets - 1 : sheets, to));
      if (t === cur) return cur;
      setFrom(cur);
      const lo = Math.min(cur, t); const hi = Math.max(cur, t);
      setTurning(new Set(Array.from({ length: hi - lo }, (_, i) => lo + i)));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setTurning(new Set()), 1100 + (hi - lo) * 70);
      return t;
    });
  }, [sheets, single]);
  const last = single ? sheets - 1 : sheets;
  const next = useCallback(() => go(flipped + 1), [go, flipped]);
  const prev = useCallback(() => go(flipped - 1), [go, flipped]);
  useKeys(prev, next, useCallback((e) => { if (e.key === 'Home') go(0); if (e.key === 'End') go(last); }, [go, last]));
  useEffect(() => () => clearTimeout(timer.current), []);
  const sw = useMemo(() => swipe(prev, next), [prev, next]);

  const shift = single ? 'is-single' : flipped === 0 ? 'is-closed' : flipped === sheets ? 'is-back' : 'is-open';
  const where = single
    ? label(faces[flipped])
    : [label(flipped > 0 ? faces[flipped * 2 - 1] : null), label(flipped < sheets ? faces[flipped * 2] : null)].filter(Boolean).join(' · ');
  const leftCount = single ? 0 : flipped; const rightCount = single ? sheets - flipped - 1 : sheets - flipped;

  return (
    <div className="bk">
      <div className={`bk__book ${shift}`} {...sw} onClick={(e) => {
        if (e.currentTarget.dataset.swiped) { delete e.currentTarget.dataset.swiped; return; }
        const r = e.currentTarget.getBoundingClientRect();
        (e.clientX - r.left < r.width * (single ? 0.3 : 0.5) ? prev : next)();
      }}>
        <span className="bk__stack bk__stack--l" style={{ '--n': Math.min(leftCount, 14) }} aria-hidden="true" />
        <span className="bk__stack bk__stack--r" style={{ '--n': Math.min(rightCount, 14) }} aria-hidden="true" />
        {Array.from({ length: sheets }, (_, k) => {
          const isFlipped = k < flipped;
          const moving = turning.has(k);
          const near = Math.abs(k - flipped) <= 2 || Math.abs(k - from) <= 1;
          const order = from < flipped ? k - from : from - 1 - k; // turn one after another when jumping
          const front = single ? faces[k] : faces[2 * k];
          const back = single ? { kind: 'paper' } : faces[2 * k + 1];
          return (
            <div
              key={k}
              className={`bk__sheet ${isFlipped ? 'is-flipped' : ''} ${moving ? 'is-turning' : ''}`}
              style={{
                zIndex: moving ? 200 + (from < flipped ? k : sheets - k) : isFlipped ? k + 1 : sheets - k,
                transitionDelay: moving && turning.size > 1 ? `${Math.max(0, order) * 70}ms` : '0ms',
              }}
            >
              <Face face={front} side="front" album={album} near={near} />
              <Face face={back} side="back" album={album} near={near} />
            </div>
          );
        })}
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

/** A designed album page: photos in a collage or as scattered prints, with the couple's name and page number in the margin. */
function LayoutPage({ face, album, near }) {
  const ph = face.photos;
  const img = (k) => (
    <figure key={k} className={`pg__ph pg__ph--${'abcdefghi'[k]}`}>
      {near ? <img src={ph[k]} alt={`${album.title}, page ${face.n}`} draggable="false" loading="lazy" /> : null}
    </figure>
  );
  const isOpen = face.layout.startsWith('open');
  const prints = face.layout.startsWith('prints');
  const names = album.title.split(/\s*&\s*/);
  const T = THEMES[themeOf(album)];
  const Decor = themeOf(album) === 'mocktail' ? Glasses : Sprig;
  return (
    <div className={`pg pg--${face.layout} ${prints ? 'pg--prints' : ''}`}>
      {prints && <Decor className={face.layout === 'prints5' ? 'pg__sprig--top' : 'pg__sprig--corner'} />}
      <div className="pg__grid">
        {isOpen && (
          <div className="pg__title">
            <small>{T.opener}</small>
            <i />
            <strong>{names.map((w, k) => <span key={k}>{k > 0 ? '& ' : ''}{w}</span>)}</strong>
            <i className="pg__rule" />
            {album.date && <em>{album.date}</em>}
          </div>
        )}
        {face.layout === 'torn4' ? (
          <>
            <span className="pg__square" aria-hidden="true" />
            {ph.slice(0, 3).map((_, k) => img(k))}
            {ph[3] && (
              <div className="pg__tear">
                <span className="pg__tear-paper" style={{ clipPath: tornPath(face.n + 1, 5) }} />
                <figure className="pg__tear-img" style={{ clipPath: tornPath(face.n + 7, 4) }}>
                  {near ? <img src={ph[3]} alt={`${album.title}, page ${face.n}`} draggable="false" loading="lazy" /> : null}
                </figure>
              </div>
            )}
            <div className="pg__love">
              <p className="pg__script pg__script--love">{T.love}</p>
              <b>{album.title}</b>
              <p>{T.loveText}</p>
            </div>
          </>
        ) : ph.map((_, k) => img(k))}
        {face.layout === 'mosaic9' && (
          <div className="pg__wish">
            <p className="pg__script pg__script--red">{T.wish[face.n % 2 ? 0 : 1][0]}</p>
            <p className="pg__wish-text">{T.wish[face.n % 2 ? 0 : 1][1]}</p>
          </div>
        )}
        {face.layout === 'prints3' && <p className="pg__script">{T.scripts[face.n % 4]}</p>}
      </div>
      {face.layout === 'prints5' && (
        <div className="pg__close">
          <div className="pg__close-text">
            <p className="pg__script pg__script--big">{T.close[0]}<br />{T.close[1]}</p>
            <p>{T.closeText}</p>
            <b>{album.title}</b>
          </div>
          {album.weddingDate ? <Calendar date={album.weddingDate} /> : <Monogram title={album.title} className="alb-mono--ink pg__close-mono" />}
        </div>
      )}
      <footer className="pg__foot">
        <span>{album.title}</span>
        <span>{pad(face.n)}</span>
      </footer>
    </div>
  );
}

function Face({ face, side, album, near }) {
  const cls = `bk__face bk__face--${side} bk__face--${face.kind}`;
  const T = THEMES[themeOf(album)];
  if (face.kind === 'layout') return <div className={cls}><LayoutPage face={face} album={album} near={near} /></div>;
  if (face.kind === 'cover') {
    return (
      <div className={cls}>
        {album.cover && <img className="bk__cover-img" src={album.cover} alt="" />}
        <span className="bk__cover-grad" aria-hidden="true" />
        <span className="bk__cover-line" aria-hidden="true" />
        <span className="bk__cover-top"><Monogram title={album.title} /></span>
        <span className="bk__cover-title">
          <small>{album.subtitle || T.label}</small>
          <strong>{album.title}</strong>
          {(album.date || album.place) && <em>{[album.date, album.place].filter(Boolean).join(' · ')}</em>}
        </span>
        <span className="bk__cover-brand">Guide Photo Studio</span>
        <span className="bk__sheen" aria-hidden="true" />
        <span className="bk__curl" aria-hidden="true" />
      </div>
    );
  }
  if (face.kind === 'intro') {
    return (
      <div className={cls}>
        <span className="bk__paper">
          <Monogram title={album.title} className="alb-mono--ink" />
          <small className="bk__kicker">{T.intro}</small>
          <strong>{album.title}</strong>
          {(album.date || album.place) && <span className="bk__line">{[album.date, album.place].filter(Boolean).join(' · ')}</span>}
          {album.note && <em>{album.note}</em>}
          <span className="bk__credit">Photographed by Guide Photo Studio</span>
        </span>
      </div>
    );
  }
  if (face.kind === 'end') {
    return (
      <div className={cls}>
        <span className="bk__paper">
          <small className="bk__kicker">Fin</small>
          <strong>{T.end[0]}</strong>
          <em>{T.end[1]}</em>
          <img className="bk__logo" src={themeOf(album) === 'mocktail' ? '/images/brand/logo.png' : '/images/brand/logo-dark.png'} alt="Guide Photo Studio" />
        </span>
      </div>
    );
  }
  if (face.kind === 'back') {
    return (
      <div className={cls}>
        <span className="bk__back">
          <span className="bk__cloth" aria-hidden="true" />
          <img src={themeOf(album) === 'prewedding' ? '/images/brand/logo-dark.png' : '/images/brand/logo.png'} alt="" />
          <small>guidephotostudio.com</small>
        </span>
      </div>
    );
  }
  return <div className={cls}><span className="bk__paper bk__paper--plain" /></div>;
}

/* ============================== 2. Gallery (3D coverflow) ============================== */

function GalleryViewer({ album, pages }) {
  const [i, setI] = useState(0);
  const [big, setBig] = useState(null);
  const n = pages.length;
  const next = useCallback(() => setI((x) => Math.min(n - 1, x + 1)), [n]);
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), []);
  useKeys(prev, next, useCallback((e) => { if (e.key === 'Escape') setBig(null); if (e.key === 'Enter') setBig(i); }, [i]));
  const sw = useMemo(() => swipe(prev, next), [prev, next]);
  const wheel = useRef(0);
  const onWheel = (e) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (!d) return;
    wheel.current += d;
    if (Math.abs(wheel.current) > 60) { (wheel.current > 0 ? next : prev)(); wheel.current = 0; }
  };

  return (
    <div className="cf">
      <div className="cf__ring" {...sw} onWheel={onWheel}>
        {pages.map((src, k) => {
          const d = k - i; const ad = Math.abs(d); const s = Math.sign(d);
          if (ad > 7) return null;
          const tx = d === 0 ? 0 : d * 30 + s * 28; // % of a card's width
          const tz = d === 0 ? 0 : -(160 + ad * 70);
          const ry = d === 0 ? 0 : -s * 50;
          return (
            <button
              type="button"
              key={k}
              className={`cf__card ${d === 0 ? 'is-on' : ''}`}
              style={{ transform: `translateX(${tx}%) translateZ(${tz}px) rotateY(${ry}deg)`, zIndex: 100 - ad, opacity: ad > 6 ? 0 : 1, '--dim': Math.min(ad * 0.13, 0.55) }}
              onClick={(e) => { if (e.currentTarget.parentElement.dataset.swiped) { delete e.currentTarget.parentElement.dataset.swiped; return; } d === 0 ? setBig(k) : setI(k); }}
              aria-label={d === 0 ? `Open photo ${k + 1} large` : `Go to photo ${k + 1}`}
            >
              <img src={src} alt={`${album.title}, photo ${k + 1}`} loading={ad < 4 ? 'eager' : 'lazy'} draggable="false" />
            </button>
          );
        })}
      </div>
      <div className="cf__bar">
        <button type="button" className="alb-nav" onClick={prev} disabled={i === 0} aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg></button>
        <span className="cf__count"><b>{pad(i + 1)}</b> / {pad(n)}</span>
        <button type="button" className="alb-nav" onClick={next} disabled={i === n - 1} aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
      </div>
      <div className="cf__thumbs" role="list">
        {pages.map((src, k) => (
          <button type="button" role="listitem" key={k} className={k === i ? 'is-on' : ''} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}>
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      {big != null && (
        <div className="alb-lb" role="dialog" aria-modal="true" aria-label="Photo" onClick={() => setBig(null)}>
          <img src={pages[big]} alt={`${album.title}, photo ${big + 1}`} />
          <button type="button" className="alb-lb__x" aria-label="Close">×</button>
          <span className="alb-lb__n">{pad(big + 1)} / {pad(n)}</span>
        </div>
      )}
    </div>
  );
}

/* ============================== 3. Story (cinematic) ============================== */

const KB = 4; // Ken Burns variations
const SLIDE_MS = 5200;

function StoryViewer({ album, pages }) {
  // 0 = title card, 1..n = photos, n+1 = end card
  const total = pages.length + 2;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [portrait, setPortrait] = useState({});
  const box = useRef(null);
  const next = useCallback(() => setI((x) => (x + 1 < total ? x + 1 : x)), [total]);
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), []);
  useKeys(prev, next, useCallback((e) => { if (e.key === ' ') { e.preventDefault(); setPlaying((p) => !p); } }, []));
  const sw = useMemo(() => swipe(prev, next), [prev, next]);

  useEffect(() => {
    if (!playing || i >= total - 1) return undefined;
    const t = setTimeout(next, i === 0 ? 4200 : SLIDE_MS);
    return () => clearTimeout(t);
  }, [i, playing, next, total]);
  useEffect(() => { if (i >= total - 1) setPlaying(false); }, [i, total]);
  useEffect(() => { // warm the next photo
    const src = pages[i]; if (src) { const im = new Image(); im.src = src; }
  }, [i, pages]);

  // gentle 3D tilt that follows the pointer
  const onMove = (e) => {
    if (reduceMotion() || !box.current) return;
    const r = box.current.getBoundingClientRect();
    box.current.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -4}deg`);
    box.current.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 6}deg`);
  };
  const onLeave = () => { box.current?.style.setProperty('--rx', '0deg'); box.current?.style.setProperty('--ry', '0deg'); };

  const segs = total <= 26;
  return (
    <div className="st" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={box} className={`st__frame ${playing ? 'is-playing' : 'is-paused'}`} {...sw} onClick={(e) => {
        if (e.currentTarget.dataset.swiped) { delete e.currentTarget.dataset.swiped; return; }
        if (e.target.closest('button, a')) return;
        const r = e.currentTarget.getBoundingClientRect();
        (e.clientX - r.left < r.width * 0.3 ? prev : next)();
      }}>
        <div className="st__progress" aria-hidden="true">
          {segs ? Array.from({ length: total }, (_, k) => (
            <span key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''}>
              <i style={k === i ? { animationDuration: `${i === 0 ? 4200 : SLIDE_MS}ms` } : undefined} />
            </span>
          )) : <span className="is-bar"><i style={{ width: `${(i / (total - 1)) * 100}%` }} /></span>}
        </div>

        {/* title card */}
        <div className={`st__slide st__slide--title ${i === 0 ? 'is-on' : ''}`}>
          {album.cover && <img className="st__blur" src={album.cover} alt="" />}
          <span className="st__card">
            <Monogram title={album.title} />
            <small>{album.subtitle || THEMES[themeOf(album)].label}</small>
            <strong>{album.title.split('').map((c, k) => <span key={k} style={{ '--k': k }}>{c === ' ' ? ' ' : c}</span>)}</strong>
            {(album.date || album.place) && <em>{[album.date, album.place].filter(Boolean).join(' · ')}</em>}
          </span>
        </div>

        {pages.map((src, k) => {
          const idx = k + 1; const on = idx === i;
          if (Math.abs(idx - i) > 2) return null;
          return (
            <div key={k} className={`st__slide ${on ? 'is-on' : ''} ${portrait[k] ? 'is-portrait' : ''} st__kb${k % KB}`}>
              {portrait[k] && <img className="st__blur" src={src} alt="" />}
              <img
                className="st__img"
                src={src}
                alt={`${album.title}, photo ${idx}`}
                onLoad={(e) => { const p = e.currentTarget.naturalHeight > e.currentTarget.naturalWidth; if (p !== Boolean(portrait[k])) setPortrait((m) => ({ ...m, [k]: p })); }}
                draggable="false"
              />
            </div>
          );
        })}

        {/* end card */}
        <div className={`st__slide st__slide--end ${i === total - 1 ? 'is-on' : ''}`}>
          {album.cover && <img className="st__blur" src={album.cover} alt="" />}
          <span className="st__card">
            <small>Fin</small>
            <strong>{THEMES[themeOf(album)].end[0]}</strong>
            <em>{THEMES[themeOf(album)].end[1]}</em>
            <span className="st__end-btns">
              <button type="button" className="ebtn ebtn--light" onClick={() => { setI(0); setPlaying(true); }}>Watch again</button>
              <Link to="/contact" className="ebtn ebtn--line-light">Book your date</Link>
            </span>
          </span>
        </div>

        <span className="st__count">{i === 0 ? 'Title' : i === total - 1 ? 'End' : `${pad(i)} / ${pad(pages.length)}`}</span>
      </div>

      <div className="st__bar">
        <button type="button" className="alb-nav" onClick={prev} disabled={i === 0} aria-label="Previous"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg></button>
        <button type="button" className="alb-nav alb-nav--play" onClick={() => { if (i >= total - 1) setI(0); setPlaying((p) => !p || i >= total - 1); }} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 9 6-9 6z" /></svg>}
        </button>
        <button type="button" className="alb-nav" onClick={next} disabled={i === total - 1} aria-label="Next"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
      </div>
      <div className="st__strip">
        {pages.map((src, k) => (
          <button type="button" key={k} className={k + 1 === i ? 'is-on' : ''} onClick={() => setI(k + 1)} aria-label={`Photo ${k + 1}`}>
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
