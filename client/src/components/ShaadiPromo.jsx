import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { IconArrow } from './Icons.jsx';
import '../shaadi-promo.css';

/**
 * Shaadi by Guide campaign placements on the main site:
 *  - <ShaadiBanner />  a home page section in the site's editorial style
 *  - <ShaadiNudge />   a small dismissible card shown once per visitor on other pages (mounted in Layout)
 * Turn the whole campaign off with CAMPAIGN_ON = false.
 */
export const CAMPAIGN_ON = true;
export const CAMPAIGN_PATH = '/shaadi-by-guide';
const LOGO = '/images/shaadi/logo.webp';
const FONTS = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&family=Lobster&display=swap';
const NUDGE_KEY = 'sbg-nudge-dismissed';

/** Loads the campaign's fonts (Lobster + Baloo 2) once, only on pages that show campaign pieces. */
export function useShaadiFonts() {
  useEffect(() => {
    if (!document.querySelector(`link[href="${FONTS}"]`)) {
      document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: FONTS }));
    }
  }, []);
}

// Real Guide Photo Studio frames, shown as vertical reels in the home banner.
const REELS = [
  { src: '/images/wedding/w25.jpg', tag: 'Baraat', pos: '50% 40%' },
  { src: '/images/wedding/w24.jpg', tag: 'Candid', pos: '50% 30%' },
  { src: '/images/wedding/w14.jpg', tag: 'Jaimala', pos: '50% 35%' },
];

function Reel({ src, tag, pos }) {
  return (
    <figure className="sbgp-reel">
      <img src={src} alt="" loading="lazy" style={{ objectPosition: pos }} />
      <span className="sbgp-reel__bars" aria-hidden="true"><i /><i /><i /></span>
      <figcaption>
        <b>@shaadibyguide</b>
        <span>{tag} · same-day reel</span>
      </figcaption>
    </figure>
  );
}

const POINTS = [
  ['Same-day delivery', 'Edited reels on your phone before the function ends.'],
  ['Candid & behind the scenes', 'Getting ready, the entries, the dance floor, the tears.'],
  ['One team, full coverage', 'Photos, film and reels, all from Guide Photo Studio.'],
];

/** Home page campaign section, in the site's own editorial style (only the logo carries the sub-brand). */
export function ShaadiBanner() {
  if (!CAMPAIGN_ON) return null;
  return (
    <section className="esec sbgp-feature" aria-labelledby="sbgp-title">
      <div className="container sbgp-feature__grid">
        <div className="sbgp-feature__media" data-reveal aria-hidden="true">
          <span className="sbgp-feature__frame" />
          <div className="sbgp-reels">{REELS.map((r) => <Reel key={r.src} {...r} />)}</div>
          <span className="sbgp-seal">
            <svg viewBox="0 0 120 120">
              <defs><path id="sbgpSealPath" d="M60,60 m-50,0 a50,50 0 1,1 100,0 a50,50 0 1,1 -100,0" /></defs>
              <text><textPath href="#sbgpSealPath">SAME-DAY WEDDING REELS · SHAADI BY GUIDE · </textPath></text>
            </svg>
            <img src={LOGO} alt="" width="120" height="120" loading="lazy" />
          </span>
        </div>
        <div className="sbgp-feature__copy" data-reveal>
          <p className="eyebrow">New · Shaadi by Guide</p>
          <h2 className="etitle" id="sbgp-title">SAME-DAY <em>reels,</em><br />STRAIGHT TO YOUR FEED.</h2>
          <p>
            Our new wedding content team works alongside our photographers, capturing the candid, behind-the-scenes
            moments and turning them into vertical, Instagram-ready reels, <strong>delivered the same day</strong>,
            from haldi to vidaai.
          </p>
          <ol className="sbgp-points">
            {POINTS.map(([t, d], i) => (
              <li key={t}><span>{String(i + 1).padStart(2, '0')}</span><div><strong>{t}</strong><small>{d}</small></div></li>
            ))}
          </ol>
          <div className="sbgp-feature__ctas">
            <Link to={CAMPAIGN_PATH} className="ebtn ebtn--dark">Explore Shaadi by Guide <IconArrow width={16} height={16} /></Link>
            <Link to={`${CAMPAIGN_PATH}#book`} className="elink">Check your date <IconArrow width={14} height={14} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// Pages where the floating card would get in the way (forms, private areas, the campaign page itself).
const NUDGE_SKIP = [CAMPAIGN_PATH, '/contact', '/admin', '/client', '/account', '/wedding-details', '/invite/'];

export function ShaadiNudge() {
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(true); // assume dismissed until we can read storage (SSR-safe)
  const skip = !CAMPAIGN_ON || NUDGE_SKIP.some((p) => pathname.startsWith(p));

  useEffect(() => {
    try { setDismissed(localStorage.getItem(NUDGE_KEY) === '1'); } catch { setDismissed(false); }
  }, []);

  // Appear after the visitor has spent a little time on the page, and step aside while the
  // "install the app" card (InstallApp.jsx, same corner) is on screen.
  useEffect(() => {
    setShow(false);
    if (skip || dismissed) return undefined;
    let due = false;
    const t = setTimeout(() => { due = true; }, 6000);
    const iv = setInterval(() => setShow(due && !document.querySelector('.pwa-card')), 500);
    return () => { clearTimeout(t); clearInterval(iv); };
  }, [pathname, skip, dismissed]);

  if (skip || dismissed) return null;

  const close = () => {
    setShow(false);
    setDismissed(true);
    try { localStorage.setItem(NUDGE_KEY, '1'); } catch { /* private mode: hides for this visit only */ }
  };

  return (
    <aside className={`sbgp-nudge ${show ? 'is-on' : ''}`} aria-label="Shaadi by Guide" aria-hidden={!show}>
      <button type="button" className="sbgp-nudge__x" onClick={close} aria-label="Close" tabIndex={show ? 0 : -1}>×</button>
      <img src={LOGO} alt="" width="56" height="56" />
      <div className="sbgp-nudge__text">
        <small>New · Shaadi by Guide</small>
        <strong>Same-day wedding reels</strong>
        <span>Vertical, Instagram-ready reels of your wedding, delivered the same day.</span>
      </div>
      <Link to={CAMPAIGN_PATH} className="sbgp-nudge__go" onClick={close} tabIndex={show ? 0 : -1}>See how it works</Link>
    </aside>
  );
}
