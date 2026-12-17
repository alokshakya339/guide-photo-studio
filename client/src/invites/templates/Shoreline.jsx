import { useEffect, useRef, useState } from 'react';
import { Countdown, CalendarButtons, MusicToggle, fmtDate, mapLink, useInviteReveal } from '../parts.jsx';
import { Tilt, useOpening, useParallax, Lightbox, paragraphs } from '../three.jsx';
import Tail from '../tail.jsx';

/**
 * Shoreline: a beach wedding in sea-glass teal, warm sand, coral and foam white.
 * Opening: the couple's names are written in wet sand; tapping lets a wave roll in over the screen.
 * Hero: a sunset over a layered, moving sea with swaying palms and drifting gulls (pointer parallax).
 * Then: invocation, blessings of both families, the invitation, a story told in footprints along the
 * shore, cabana-striped event cards, "Things to know" (weather, stay, parking…), tide-pool countdown,
 * and postcards washed up on the sand for the gallery.
 */

const Shell = ({ className = '' }) => (
  <svg className={`sho-shell ${className}`} viewBox="0 0 60 52" aria-hidden="true">
    <path className="is-body" d="M30 48 7 23C8 9 18 3 30 3s22 6 23 20Z" />
    {[[11, 18], [16, 11], [23, 6], [30, 4], [37, 6], [44, 11], [49, 18]].map(([x, y], i) => <path key={i} className="is-rib" d={`M30 46 ${x} ${y}`} />)}
    <path className="is-hinge" d="M23 46h14l-3 5h-8Z" />
  </svg>
);

const Star = ({ className = '' }) => (
  <svg className={`sho-star ${className}`} viewBox="0 0 50 50" aria-hidden="true">
    <path d="M25 3c2 0 3 10 6 13s14 1 15 3-8 8-8 12 6 13 4 15-11-5-17-5-15 7-17 5 4-11 4-15-9-10-8-12 12 0 15-3 4-13 6-13Z" />
    {[[25, 14], [36, 22], [31, 34], [19, 34], [14, 22]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.4" />)}
  </svg>
);

/** A wave-edged divider; `flip` turns it upside down for the bottom of a coloured band. */
const Wave = ({ className = '', flip = false }) => (
  <svg className={`sho-wave ${flip ? 'is-flip' : ''} ${className}`} viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 30C120 6 240 6 360 30S600 54 720 30 960 6 1080 30s240 24 360 0V60H0Z" />
  </svg>
);

const Palm = ({ className = '' }) => (
  <svg className={`sho-palm ${className}`} viewBox="0 0 220 420" aria-hidden="true">
    <path className="is-trunk" d="M96 420c4-96 10-196 34-306l10 4c-20 108-24 206-24 302Z" />
    {[118, 150, 182, 214, 246, 278, 310, 342, 374].map((y) => <path key={y} className="is-ring" d={`M${100 + (420 - y) * 0.09} ${y}h16`} />)}
    <g className="is-crown">
      <path d="M135 114C100 84 54 84 14 126c42-22 82-26 121-12Z" />
      <path d="M135 114C112 70 72 46 26 52c44 10 80 30 109 62Z" />
      <path d="M135 114c4-46 30-82 70-98-30 30-48 62-70 98Z" />
      <path d="M135 114c40-24 70-20 84 8-28-14-54-14-84-8Z" />
      <path d="M135 114c34 6 62 30 70 70-22-30-44-48-70-70Z" />
      <path d="M135 114c-22 18-34 46-32 86 8-36 18-60 32-86Z" />
      <circle cx="132" cy="120" r="6" /><circle cx="142" cy="122" r="5" />
    </g>
  </svg>
);

const GULLS = [{ x: 18, y: 18, s: 1, d: 0 }, { x: 26, y: 24, s: 0.7, d: -3 }, { x: 64, y: 14, s: 0.9, d: -6 }, { x: 72, y: 20, s: 0.6, d: -9 }];

/** Little line icons for "Things to know", picked from the note's title. */
function Icon({ label }) {
  const l = label.toLowerCase();
  const k = /weather|forecast|climate|temp/.test(l) ? 'sun'
    : /stay|staff|hotel|lodge|room|accommodation/.test(l) ? 'home'
      : /park|valet|car|cab|drive/.test(l) ? 'car'
        : /hashtag|#|insta|social/.test(l) ? 'tag'
          : /travel|airport|flight|train|reach|getting/.test(l) ? 'plane'
            : /dress|wear|attire|outfit/.test(l) ? 'shirt'
              : 'shell';
  const P = {
    sun: <><circle cx="16" cy="18" r="6" /><path d="M16 6v3M6 18h3M8.5 10.5l2 2M23.5 10.5l-2 2M18 27h12a5 5 0 0 0-1-10 7 7 0 0 0-11 3" /></>,
    home: <path d="M5 16 16 6l11 10M8 14v12h16V14M13 26v-7h6v7" />,
    car: <><path d="M5 21v-4l3-6h16l3 6v4ZM5 21v3h4v-3M23 21v3h4v-3M8 17h16" /><circle cx="10" cy="19" r="0.5" /><circle cx="22" cy="19" r="0.5" /></>,
    tag: <path d="M12 6 9 26M22 6l-3 20M6 12h21M5 20h21" />,
    plane: <path d="M4 18 28 8l-6 18-5-7-7 4 2-7Z" />,
    shirt: <path d="M11 5 5 9l3 6 3-2v14h10V13l3 2 3-6-6-4c-1 3-3 4-5 4s-4-1-5-4Z" />,
    shell: <><path d="M16 27 5 15C6 8 10 5 16 5s10 3 11 10Z" /><path d="M16 26 10 9M16 26V6M16 26l6-17" /></>,
  };
  return <svg className="sho-ic" viewBox="0 0 32 32" aria-hidden="true">{P[k]}</svg>;
}

/** Photos as postcards washed up on the sand, tilted at random, in a swipeable row. */
function Postcards({ photos, place }) {
  const [big, setBig] = useState(-1);
  return (
    <>
      <div className="sho-pcs" data-inv-reveal>
        {photos.map((src, i) => (
          <button key={src} type="button" className="sho-pc" style={{ '--r': `${[-4, 3, -2, 4, -3, 2, -1][i % 7]}deg`, '--d': `${i * 90}ms` }} onClick={() => setBig(i)} aria-label={`Open photo ${i + 1}`}>
            <img src={src} alt="" loading="lazy" />
            <span className="sho-pc__stamp" aria-hidden="true"><Shell /></span>
            <span className="sho-pc__post" aria-hidden="true">Greetings from {place}</span>
          </button>
        ))}
      </div>
      <Lightbox photos={photos} index={big} setIndex={setBig} />
    </>
  );
}

export default function Shoreline({ inv, slug, token, preview }) {
  const { f, lux, opened, leaving, open, playing, setPlaying } = useOpening(inv, 2600);
  const root = useRef(null);
  useParallax(root, opened);
  useInviteReveal(opened);

  // Footprints along the story: the trail is uncovered as the section scrolls into view.
  const trail = useRef(null);
  useEffect(() => {
    const el = trail.current;
    if (!el || !opened) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.style.setProperty('--vp', '1'); return undefined; }
    let raf = 0;
    const tick = () => { raf = 0; const r = el.getBoundingClientRect(); el.style.setProperty('--vp', Math.min(1, Math.max(0, (window.innerHeight * 0.8 - r.top) / r.height)).toFixed(3)); };
    const q = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick(); window.addEventListener('scroll', q, { passive: true }); window.addEventListener('resize', q);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', q); window.removeEventListener('resize', q); };
  }, [opened]);

  const c = inv.couple || {};
  const date = fmtDate(inv.weddingDate);
  const place = (inv.city || 'the shore').split(',')[0];
  const notes = [
    ...(inv.hashtag && !(inv.essentials || []).some((e) => /hashtag/i.test(e.label)) ? [{ label: 'Hashtag', text: `Share your photos with ${inv.hashtag} so we can relive every moment.` }] : []),
    ...(inv.essentials || []),
  ];
  const photos = [...(inv.gallery || []), ...(inv.gallery?.includes(inv.couplePhoto) || !inv.couplePhoto ? [] : [inv.couplePhoto])].slice(0, 7);
  const head = (k, t) => (
    <div className="sho-head" data-inv-reveal>
      <p className="sho-k">{k}</p>
      <h2 className="sho-h2">{t}</h2>
      <Shell className="sho-head__shell" />
    </div>
  );

  return (
    <div ref={root} className={`sho ${opened ? 'is-open' : ''}`}>
      {!opened && (
        <div className={`sho-open ${leaving ? 'is-opening' : ''}`} role="dialog" aria-label="Open the invitation" onClick={open}>
          <Star className="sho-open__star" />
          <Shell className="sho-open__shell" />
          <div className="sho-open__sand">
            <span className="sho-open__k">Written in the sand</span>
            <span className="sho-open__names">{inv.partner1}<i>&amp;</i>{inv.partner2}</span>
            <svg className="sho-open__heart" viewBox="0 0 120 40" aria-hidden="true"><path d="M8 30C40 34 70 10 100 22M92 14c4-6 12-4 12 2 0 6-10 10-12 14-2-4-12-8-12-14 0-6 8-8 12-2Z" /></svg>
          </div>
          <div className="sho-open__lap" aria-hidden="true"><Wave /><Wave /></div>
          <div className="sho-open__tide" aria-hidden="true"><Wave /></div>
          <button type="button" className="sho-open__btn" onClick={(e) => { e.stopPropagation(); open(); }}>Let the tide in{inv.music ? ' · with music' : ''}</button>
        </div>
      )}

      <MusicToggle src={inv.music} title={inv.musicTitle} playing={playing} setPlaying={setPlaying} />

      <header className="sho-hero">
        <div className="sho-sky" aria-hidden="true">
          <span className="sho-sun" />
          {GULLS.map((g, i) => (
            <svg key={i} className="sho-gull" viewBox="0 0 24 8" style={{ '--x': `${g.x}%`, '--y': `${g.y}%`, '--s': g.s, '--dl': `${g.d}s` }}><path d="M0 6Q6 0 12 6Q18 0 24 6" /></svg>
          ))}
        </div>
        <div className="sho-sea" aria-hidden="true">
          <span className="sho-glint" />
          {[0, 1, 2].map((n) => <div key={n} className={`sho-sea__band is-${n}`}><Wave /><Wave /></div>)}
        </div>
        <Palm className="sho-palm--l" />
        <Palm className="sho-palm--r" />
        <div className="sho-hero__text">
          <p className="sho-om" lang="hi">॥ श्री गणेशाय नमः ॥</p>
          <p className="sho-kicker">{inv.headline || 'Together by the sea'}</p>
          <h1 className="sho-names"><span>{inv.partner1}</span><i>weds</i><span>{inv.partner2}</span></h1>
          {date && <p className="sho-date">{date}</p>}
          {inv.city && <p className="sho-city">{inv.city}</p>}
        </div>
        <Wave className="sho-hero__shore" />
      </header>

      {(inv.families || c.p1Parents || c.p2Parents) && (
        <section className="sho-sec sho-bless" data-inv-reveal>
          <p className="sho-script">With the heavenly blessings of</p>
          {inv.families && <p className="sho-bless__text">{inv.families}</p>}
          {(c.p1Parents || c.p2Parents) && (
            <div className="sho-bless__pair">
              {[1, 2].map((n) => c[`p${n}Parents`] && (
                <p key={n}><b>{inv[`partner${n}`]}</b><span>{c[`p${n}Parents`]}</span></p>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="sho-sec sho-invite">
        <div className="sho-invite__grid">
          {(inv.coverPhoto || inv.couplePhoto) && (
            <div data-inv-reveal>
              <Tilt className="sho-polaroid" max={6}>
                <img src={inv.couplePhoto || inv.coverPhoto} alt={`${inv.partner1} and ${inv.partner2}`} loading="lazy" />
                <span className="sho-polaroid__cap">{inv.partner1} &amp; {inv.partner2}</span>
                <Star className="sho-polaroid__star" />
              </Tilt>
            </div>
          )}
          <div className="sho-invite__text" data-inv-reveal style={{ '--d': '120ms' }}>
            <p className="sho-k">You are invited</p>
            <p className="sho-invite__lead">to join us in the wedding celebrations of</p>
            <p className="sho-invite__names">{inv.partner1} <i>&amp;</i> {inv.partner2}</p>
            {date && <p className="sho-invite__when">{date}{inv.city ? ` · ${inv.city}` : ''}</p>}
            {inv.rsvpEnabled && <a className="sho-btn" href="#rsvp">Kindly RSVP</a>}
          </div>
        </div>
      </section>

      {(c.p1Bio || c.p2Bio) && (
        <section className="sho-sec sho-band">
          <Wave className="sho-band__top" />
          {head('The couple', 'Two tides, one shore')}
          <div className="sho-couple">
            {[1, 2].map((n) => (c[`p${n}Bio`] || c[`p${n}Photo`]) && (
              <article key={n} className="sho-person" data-inv-reveal style={{ '--d': `${(n - 1) * 140}ms` }}>
                {c[`p${n}Photo`] ? <img src={c[`p${n}Photo`]} alt={inv[`partner${n}`]} loading="lazy" /> : <span className="sho-person__init">{inv[`partner${n}`][0]}</span>}
                <h3>{inv[`partner${n}`]}</h3>
                {c[`p${n}Bio`] && <p>{c[`p${n}Bio`]}</p>}
              </article>
            ))}
          </div>
          <Wave className="sho-band__bot" />
        </section>
      )}

      {(inv.timeline?.length > 0 || inv.story) && (
        <section className="sho-sec sho-story">
          {head('Our story', 'Footprints in the sand')}
          {inv.timeline?.length > 0 ? (
            <div className="sho-trail" ref={trail}>
              <span className="sho-trail__steps" aria-hidden="true" />
              <ol>
                {inv.timeline.map((t, i) => (
                  <li key={i} className={i % 2 ? 'is-r' : 'is-l'} data-inv-reveal>
                    <span className="sho-trail__dot" aria-hidden="true"><Shell /></span>
                    <div className="sho-trail__card">
                      <span className="sho-trail__y">{t.year}</span>
                      <h3>{t.title}</h3>
                      {t.text && <p>{t.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div className="sho-prose" data-inv-reveal>{paragraphs(inv.story).map((p, i) => <p key={i}>{p}</p>)}</div>
          )}
        </section>
      )}

      {inv.events?.length > 0 && (
        <section className="sho-sec sho-sec--wide">
          {head('The celebrations', 'Join us on the shore')}
          <div className="sho-events">
            {inv.events.map((e, i) => (
              <div key={`${e.name}-${i}`} data-inv-reveal style={{ '--d': `${(i % 3) * 110}ms` }}>
                <Tilt as="article" className="sho-event" max={5}>
                  <span className="sho-event__awning" aria-hidden="true" />
                  <h3>{e.name}</h3>
                  {e.date && <p className="sho-event__date">{fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>}
                  {e.time && <p className="sho-event__time">{e.time}</p>}
                  {(e.venue || e.address) && <p className="sho-event__venue"><b>{e.venue}</b>{e.address && <span>{e.address}</span>}</p>}
                  {(e.dressCode || e.colors?.length > 0) && (
                    <p className="sho-event__dress"><span>Dress code</span>{e.dressCode}
                      {e.colors?.length > 0 && <span className="anc-swatches">{e.colors.map((col) => <i key={col} style={{ background: col }} title={col} />)}</span>}
                    </p>
                  )}
                  {e.note && <p className="sho-event__note">{e.note}</p>}
                  <div className="sho-event__actions">
                    {mapLink(e) && <a href={mapLink(e)} target="_blank" rel="noreferrer">Directions</a>}
                    <CalendarButtons inv={inv} event={e} />
                  </div>
                </Tilt>
              </div>
            ))}
          </div>
        </section>
      )}

      {notes.length > 0 && (
        <section className="sho-sec sho-band sho-band--deep">
          <Wave className="sho-band__top" />
          {head('Before you pack', 'Things to know')}
          <ul className="sho-know">
            {notes.map((n, i) => (
              <li key={i} data-inv-reveal style={{ '--d': `${(i % 4) * 90}ms` }}>
                <Icon label={n.label} />
                <h3>{n.label}</h3>
                <p>{n.text}</p>
              </li>
            ))}
          </ul>
          <Wave className="sho-band__bot" />
        </section>
      )}

      {f.countdown && inv.weddingDate && (
        <section className="sho-sec sho-countdown" data-inv-reveal>
          <p className="sho-k">The countdown begins</p>
          <Countdown date={inv.weddingDate} />
          {inv.hashtag && <p className="sho-tag">{inv.hashtag}</p>}
        </section>
      )}

      {photos.length > 0 && (
        <section className="sho-sec sho-sec--wide">
          {head('Moments', 'Postcards from us')}
          <Postcards photos={photos} place={place} />
        </section>
      )}

      <Tail inv={inv} slug={slug} token={token} preview={preview} p="sho" head={head}
        words={{ wishK: 'Blessings', wishT: 'Send a message in a bottle', close: 'Our families are excited to see you there', filmT: 'A little preview' }}
        closeExtra={<div className="sho-close__deco"><Star /><Shell /><Star /></div>} />
      {lux && <span className="sho-bubbles" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--t': `${10 + (i % 4) * 3}s`, '--dl': `${-i * 1.7}s` }} />)}</span>}
    </div>
  );
}
