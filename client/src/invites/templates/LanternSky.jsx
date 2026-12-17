import { useMemo, useRef, useState } from 'react';
import { Countdown, MusicToggle, Rsvp, Wishes, Share, Film, fmtDate, mapLink, useInviteReveal } from '../parts.jsx';
import { useOpening, useParallax, Lightbox, paragraphs, waLink } from '../three.jsx';
import { useGurmukhiFont, Icon } from './Phulkari.jsx';

/**
 * Lantern Sky: an Anand Karaj at dusk.
 * The one bold moment is the opening scene: a plum-to-amber sky full of paper lanterns, with the palki,
 * the couple and the sangat as silhouettes against the glowing horizon, rim-lit in gold.
 * Everything after it is deliberately quiet: deep aubergine pages, hairline gold, light Cormorant type,
 * arched photo frames, and a few lanterns still drifting past.
 */

// Deterministic pseudo-random: same scene on every render (and on the server).
const r01 = (i, k = 1) => Math.abs((Math.sin(i * 9301 + k * 49297) * 233280) % 1);

/* ---------- paper lanterns ---------- */
function Lanterns({ count, seed = 1, className = '', near = 1 }) {
  const items = useMemo(() => Array.from({ length: count }, (_, i) => {
    const z = r01(i + seed, 1) * near; // 0 far … 1 near
    return {
      '--x': `${(r01(i + seed, 2) * 100).toFixed(1)}%`,
      '--y': `${(r01(i + seed, 3) * 100).toFixed(1)}%`,
      '--w': `${(8 + z * z * 46).toFixed(0)}px`,
      '--b': `${((1 - z) * 1.2).toFixed(2)}px`,
      '--o': (0.45 + z * 0.55).toFixed(2),
      '--t': `${(34 + (1 - z) * 50).toFixed(0)}s`,
      '--dl': `${(-r01(i + seed, 4) * 80).toFixed(1)}s`,
      '--fl': `${(2 + r01(i + seed, 5) * 3).toFixed(1)}s`,
      '--r': `${((r01(i + seed, 6) - 0.5) * 10).toFixed(1)}deg`,
    };
  }), [count, seed, near]);
  return <div className={`lsk-lanterns ${className}`} aria-hidden="true">{items.map((s, i) => <span key={i} className="lsk-lantern" style={s}><i /></span>)}</div>;
}

/* ---------- the ceremony, in silhouette ---------- */
/** A seated guest from behind: turban or covered head, and shoulders. Colour is set by depth. */
function Figure({ x, y, s, i, fill }) {
  const woman = r01(i, 7) > 0.5;
  const lean = (r01(i, 10) - 0.5) * 5;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)}) rotate(${lean.toFixed(1)})`} fill={fill}>
      <path d="M-30 30C-31 8-22-10 0-12 22-10 31 8 30 30Z" />
      {woman
        ? <path d="M-13-12C-15-28-8-38 0-38 8-38 15-28 13-12L20 6C8 10-8 10-20 6Z" />
        : <path d="M-7-12h14v-4H-7ZM-14-16C-16-32-8-42 0-42 8-42 16-32 14-16Z" />}
    </g>
  );
}

function Scene() {
  const left = (y) => 770 - 330 * ((y - 520) / 380);
  const right = (y) => 830 + 330 * ((y - 520) / 380);
  const guests = useMemo(() => {
    const out = []; let n = 0;
    for (let row = 0; row < 8; row++) {
      const y = 548 + row * 44 + row * row * 3.2;
      const s = 0.42 + row * 0.11;
      const t = row / 7; // 0 far … 1 near: far rows take the haze colour, near rows go dark
      const fill = `rgb(${Math.round(120 - t * 92)},${Math.round(52 - t * 38)},${Math.round(78 - t * 46)})`;
      const step = 58 * s;
      for (let x = left(y) - 36 * s; x > -60; x -= step) out.push({ x: x + (r01(n, 11) - 0.5) * 6, y, s, i: n++, fill });
      for (let x = right(y) + 36 * s; x < 1660; x += step) out.push({ x: x + (r01(n, 11) - 0.5) * 6, y, s, i: n++, fill });
    }
    return out;
  }, []);
  return (
    <svg className="lsk-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="lsk-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9c4762" /><stop offset="0.18" stopColor="#5a2547" /><stop offset="0.55" stopColor="#2c1232" /><stop offset="1" stopColor="#211026" />
        </linearGradient>
        <radialGradient id="lsk-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd08a" stopOpacity="0.95" /><stop offset="0.35" stopColor="#f29a5c" stopOpacity="0.55" /><stop offset="1" stopColor="#f29a5c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lsk-inner" cx="50%" cy="70%" r="60%">
          <stop offset="0" stopColor="#ffcf7d" stopOpacity="0.9" /><stop offset="1" stopColor="#c2563c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lsk-aisle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a1d44" /><stop offset="1" stopColor="#211026" />
        </linearGradient>
      </defs>

      {/* horizon glow behind the palki */}
      <ellipse cx="800" cy="470" rx="520" ry="200" fill="url(#lsk-glow)" />
      <rect x="0" y="460" width="1600" height="440" fill="url(#lsk-ground)" />
      <rect x="0" y="456" width="1600" height="10" fill="#f3b37a" opacity="0.35" />

      {/* palki: dark against the light, lamplight inside, gold on its edges */}
      <g className="lsk-palki">
        <rect x="700" y="330" width="200" height="170" fill="url(#lsk-inner)" />
        <g fill="#2a1230" stroke="#e6b36a" strokeWidth="1.3" strokeOpacity="0.85">
          <path d="M800 140v-24" fill="none" />
          <path d="M700 300C700 230 744 182 800 172c56 10 100 58 100 128Z" />
          <path d="M688 300h224v14H688Z" /><path d="M680 314h240l-8 12H688Z" />
          <path d="M716 300c0-22 8-34 18-38 10 4 18 16 18 38Z" /><path d="M848 300c0-22 8-34 18-38 10 4 18 16 18 38Z" />
          <path d="M694 326h10v176h-10ZM896 326h10v176h-10Z" />
          <path d="M704 326c18 40 22 100 10 172h10c8-70 18-130 50-172Z" />
          <path d="M896 326c-18 40-22 100-10 172h-10c-8-70-18-130-50-172Z" />
          <path d="M660 502h280l18 22H642Z" />
        </g>
        <circle cx="800" cy="112" r="5" fill="#f1c47a" />
        <path d="M704 326Q800 366 896 326" fill="none" stroke="#e6b36a" strokeWidth="1.2" opacity="0.8" />
      </g>

      {/* aisle */}
      <path d="M770 524H830L1160 900H440Z" fill="url(#lsk-aisle)" />
      <path d="M770 524 440 900M830 524 1160 900" stroke="#c9a45c" strokeWidth="1.2" opacity="0.45" />

      {/* the couple, seated before the palki */}
      <g fill="#1f0c24" stroke="#f0b870" strokeWidth="1.1" strokeOpacity="0.8">
        <path d="M748 560C742 528 752 508 772 505 792 508 802 528 798 560Z" />
        <path d="M760 505C758 486 768 476 776 476 786 476 794 486 790 505L800 548 744 548Z" />
        <path d="M806 560C802 528 812 510 830 507 850 510 858 528 854 560Z" />
        <path d="M818 503C816 487 824 478 831 478 839 478 846 487 843 503Z" />
      </g>

      {guests.map((g) => <Figure key={g.i} {...g} />)}
    </svg>
  );
}

/** A thin-lined gold medallion that opens the map. */
const Seal = ({ href, place }) => (
  <a className="lsk-seal" href={href} target="_blank" rel="noreferrer">
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="96" /><circle cx="100" cy="100" r="70" />
      {Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2; const r1 = 74; const r2 = i % 2 ? 84 : 92; return <path key={i} d={`M${(100 + Math.cos(a) * r1).toFixed(1)} ${(100 + Math.sin(a) * r1).toFixed(1)}L${(100 + Math.cos(a) * r2).toFixed(1)} ${(100 + Math.sin(a) * r2).toFixed(1)}`} />; })}
    </svg>
    <span className="lsk-seal__t">Directions</span>
    <span className="lsk-seal__s">to {place}</span>
  </a>
);

/** Arched photo strip; swipe on phones, arrows on desktop. */
function Strip({ photos }) {
  const [big, setBig] = useState(-1);
  const ref = useRef(null);
  const go = (d) => { const el = ref.current; if (el) el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: 'smooth' }); };
  return (
    <div className="lsk-strip">
      <div className="lsk-strip__row" ref={ref}>
        {photos.map((src, i) => (
          <button key={src} type="button" className="lsk-strip__card" onClick={() => setBig(i)} aria-label={`Open photo ${i + 1}`}><img src={src} alt="" loading="lazy" /></button>
        ))}
      </div>
      {photos.length > 2 && <>
        <button type="button" className="lsk-strip__nav is-prev" onClick={() => go(-1)} aria-label="Previous photos">‹</button>
        <button type="button" className="lsk-strip__nav is-next" onClick={() => go(1)} aria-label="Next photos">›</button>
      </>}
      <Lightbox photos={photos} index={big} setIndex={setBig} />
    </div>
  );
}

const Rule = () => <span className="lsk-rule" aria-hidden="true"><i /></span>;

export default function LanternSky({ inv, slug, token, preview }) {
  useGurmukhiFont();
  const { f, opened, leaving, open, playing, setPlaying } = useOpening(inv, 1900);
  const root = useRef(null);
  useParallax(root, opened);
  useInviteReveal(opened);

  const c = inv.couple || {};
  const draft = inv.preview && inv.status !== 'published';
  const date = fmtDate(inv.weddingDate);
  const notes = [
    ...(inv.hashtag && !(inv.essentials || []).some((e) => /hashtag/i.test(e.label)) ? [{ label: 'Hashtag', text: `Share your photos with ${inv.hashtag}.` }] : []),
    ...(inv.essentials || []),
  ];
  const gallery = inv.gallery || [];
  const photos = [...gallery, ...(gallery.includes(inv.couplePhoto) || !inv.couplePhoto ? [] : [inv.couplePhoto])].slice(0, 8);
  const portrait = inv.couplePhoto || inv.coverPhoto || gallery[0];
  const main = (inv.events || []).find((e) => /anand|karaj|laav|wedding/i.test(e.name) && mapLink(e)) || (inv.events || []).find((e) => mapLink(e));

  return (
    <div ref={root} className={`lsk ${opened ? 'is-open' : ''}`}>
      {!opened && (
        <div className={`lsk-open ${leaving ? 'is-opening' : ''}`} role="dialog" aria-label="Open the invitation" onClick={open}>
          <span className="lsk-stars" aria-hidden="true" />
          <Lanterns count={26} seed={40} className="lsk-lanterns--gate" />
          <div className="lsk-open__card">
            <p className="lsk-open__k">The Anand Karaj of</p>
            <p className="lsk-open__names"><span>{inv.partner1}</span><i>&amp;</i><span>{inv.partner2}</span></p>
            {date && <p className="lsk-open__date">{date}</p>}
          </div>
          <button type="button" className="lsk-open__btn" onClick={(e) => { e.stopPropagation(); open(); }}>Open the invitation</button>
        </div>
      )}

      <MusicToggle src={inv.music} title={inv.musicTitle} playing={playing} setPlaying={setPlaying} />
      {opened && <Lanterns count={9} seed={90} near={0.5} className="lsk-lanterns--page" />}

      <header className="lsk-hero">
        <div className="lsk-sky" aria-hidden="true"><span className="lsk-stars" /></div>
        <Lanterns count={34} seed={1} className="lsk-lanterns--sky" />
        <div className="lsk-hero__text">
          <p className="lsk-om" lang="pa">ੴ</p>
          <h1 className="lsk-names"><span>{inv.partner1}</span><i>weds</i><span>{inv.partner2}</span></h1>
          {date && <p className="lsk-date">{date}{inv.city ? <><br />{inv.city}</> : null}</p>}
        </div>
        <div className="lsk-stagewrap"><Scene /></div>
      </header>

      <main className="lsk-page">
        <section className="lsk-sec lsk-mool">
          <p className="lsk-mool__text" lang="pa">ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ<br />ਅਕਾਲ ਮੂਰਤਿ ਅਜੂਨੀ ਸੈਭੰ ਗੁਰ ਪ੍ਰਸਾਦਿ ॥</p>
          <p className="lsk-khanda" aria-hidden="true">☬</p>
          {inv.families && (
            <>
              <p className="lsk-lead">With the blessings of Waheguru and our families</p>
              <p className="lsk-families">{inv.families}</p>
            </>
          )}
        </section>

        <section className="lsk-sec lsk-invite" data-inv-reveal>
          <p className="lsk-lead">request the pleasure of your company at the wedding of</p>
          <div className="lsk-pair">
            {[1, 2].map((n) => (
              <div key={n} className="lsk-pair__who">
                <p className="lsk-gold lsk-pair__name">{inv[`partner${n}`]}</p>
                {c[`p${n}Parents`] && <p className="lsk-pair__par">{c[`p${n}Parents`]}</p>}
              </div>
            ))}
            <span className="lsk-pair__amp" aria-hidden="true">&amp;</span>
          </div>
        </section>

        {inv.events?.length > 0 && (
          <section className="lsk-sec lsk-sec--wide">
            <h2 className="lsk-h2">The celebrations</h2>
            <Rule />
            <div className="lsk-events">
              {inv.events.map((e, i) => {
                const pic = gallery.length ? gallery[i % gallery.length] : portrait;
                return (
                  <article key={`${e.name}-${i}`} className="lsk-event">
                    <div className="lsk-arch">{pic ? <img src={pic} alt="" loading="lazy" /> : <span className="lsk-arch__k">☬</span>}</div>
                    <h3>{e.name}</h3>
                    {e.date && <p className="lsk-event__date">{fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}{e.time ? `, ${e.time}` : ''}</p>}
                    {e.venue && <p>{e.venue}</p>}
                    {e.address && <p className="lsk-event__addr">{e.address}</p>}
                    {e.dressCode && <p className="lsk-event__dress">{e.dressCode}</p>}
                    {mapLink(e) && <a href={mapLink(e)} target="_blank" rel="noreferrer">Get directions</a>}
                  </article>
                );
              })}
            </div>
            {main && <Seal href={mapLink(main)} place={main.venue || main.name} />}
          </section>
        )}

        {portrait && (
          <section className="lsk-sec lsk-sec--wide lsk-couple">
            <div className="lsk-window"><img src={portrait} alt={`${inv.partner1} and ${inv.partner2}`} loading="lazy" /></div>
            <div className="lsk-couple__text">
              <h2 className="lsk-h2">Meet the bride and groom</h2>
              {[1, 2].map((n) => c[`p${n}Bio`] && <p key={n}><b>{inv[`partner${n}`]}.</b> {c[`p${n}Bio`]}</p>)}
              {inv.story && paragraphs(inv.story).map((p, i) => <p key={`s${i}`} className="lsk-couple__msg">{p}</p>)}
              {inv.story && <p className="lsk-couple__sign">{inv.partner1} &amp; {inv.partner2}</p>}
            </div>
          </section>
        )}

        {photos.length > 0 && <Strip photos={photos} />}
        {inv.videoId && <section className="lsk-sec lsk-film"><Film id={inv.videoId} poster={inv.couplePhoto} /></section>}

        {inv.timeline?.length > 0 && (
          <section className="lsk-sec">
            <h2 className="lsk-h2">How we got here</h2>
            <Rule />
            <ol className="lsk-story">
              {inv.timeline.map((t, i) => <li key={i}><span className="lsk-story__y">{t.year}</span><span className="lsk-story__t">{t.title}</span>{t.text && <span className="lsk-story__x">{t.text}</span>}</li>)}
            </ol>
          </section>
        )}

        {inv.rsvpEnabled && (
          <section className="lsk-sec lsk-rsvp" id="rsvp">
            <h2 className="lsk-h2">We hope you can join us</h2>
            {inv.rsvpDeadline && <p className="lsk-lead">Please reply by {fmtDate(inv.rsvpDeadline, { day: 'numeric', month: 'long' })}</p>}
            <div className="lsk-card"><Rsvp inv={inv} slug={slug} token={token} preview={preview} /></div>
          </section>
        )}

        {notes.length > 0 && (
          <section className="lsk-sec lsk-sec--wide">
            <h2 className="lsk-h2">Things to know</h2>
            <Rule />
            <ul className="lsk-know">
              {notes.map((n, i) => (
                <li key={i}><Icon label={n.label} /><h3>{n.label}</h3><p>{n.text}</p></li>
              ))}
            </ul>
          </section>
        )}

        <section className="lsk-sec lsk-night">
          <div className="lsk-moon" aria-hidden="true" />
          <h2 className="lsk-h2">Share the joy</h2>
          {inv.hashtag && <p className="lsk-gold lsk-tag">{inv.hashtag}</p>}
          <Share inv={inv} />
        </section>

        {inv.wishesEnabled && (
          <section className="lsk-sec">
            <h2 className="lsk-h2">Leave your asees</h2>
            <Rule />
            <Wishes slug={slug} preview={preview} draft={draft} />
          </section>
        )}

        {f.countdown && inv.weddingDate && (
          <section className="lsk-sec lsk-countdown">
            <p className="lsk-lead">Until the Anand Karaj</p>
            <Countdown date={inv.weddingDate} />
          </section>
        )}

        {inv.contacts?.length > 0 && (
          <section className="lsk-sec">
            <p className="lsk-lead">Questions? Reach the family</p>
            <ul className="lsk-contacts">
              {inv.contacts.map((p, i) => <li key={i}><b>{p.name}</b>{p.role && <span>{p.role}</span>}{p.phone && <a href={waLink(p.phone)} target="_blank" rel="noreferrer">Message on WhatsApp</a>}</li>)}
            </ul>
          </section>
        )}

        <section className="lsk-sec lsk-close">
          <p className="lsk-khanda lsk-khanda--sm" aria-hidden="true">☬</p>
          <p className="lsk-lead">Our families are excited that you are able to join us in celebrating what we hope will be one of the happiest days of our lives.</p>
          <p className="lsk-gold lsk-close__names">{inv.partner1} &amp; {inv.partner2}</p>
        </section>

        <footer className="lsk-foot">
          <a href="/" target="_blank" rel="noreferrer">Invitation crafted by <b>Guide Studio</b></a>
          {inv.showStudioCta && <a className="lsk-foot__cta" href="/contact?type=Wedding" target="_blank" rel="noreferrer">Planning your own wedding? See our photography</a>}
        </footer>
      </main>
    </div>
  );
}
