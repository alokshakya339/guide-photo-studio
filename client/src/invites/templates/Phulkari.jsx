import { useEffect, useRef, useState } from 'react';
import { Countdown, CalendarButtons, MusicToggle, fmtDate, mapLink, useInviteReveal } from '../parts.jsx';
import { Tilt, useOpening, useParallax, Lightbox, paragraphs } from '../three.jsx';
import Tail from '../tail.jsx';

/**
 * Phulkari: a Sikh / Punjabi wedding (Anand Karaj) in phulkari colours: deep madder red cloth,
 * golden silk embroidery, kesri saffron and ivory.
 * Opening: an embroidered phulkari veil with the couple's names; tapping lifts it away.
 * Hero: dawn over white domes and their reflection in a still pool (morning Anand Karaj).
 * Then: Mool Mantar, blessings of both families, the invitation, a story numbered in Gurmukhi,
 * events, "Things to know", a countdown in embroidered diamonds, and arched photo frames.
 */

const GURMUKHI_DIGITS = '੦੧੨੩੪੫੬੭੮੯';
export const gur = (n) => String(n).replace(/\d/g, (d) => GURMUKHI_DIGITS[d]);

/** Loads the Gurmukhi web font only when this design is shown. */
export function useGurmukhiFont() {
  useEffect(() => {
    const id = 'font-gurmukhi';
    if (document.getElementById(id)) return;
    const l = document.createElement('link');
    l.id = id; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Gurmukhi:wght@400;600&display=swap';
    document.head.appendChild(l);
  }, []);
}

/** One phulkari motif: an eight-point star of silk-stitch diamonds. */
const Bagh = ({ className = '' }) => (
  <svg className={`phk-bagh ${className}`} viewBox="0 0 60 60" aria-hidden="true">
    {[0, 45, 90, 135].map((a) => <path key={a} d="M30 4 36 30 30 56 24 30Z" transform={`rotate(${a} 30 30)`} />)}
    <path className="is-core" d="M30 20 40 30 30 40 20 30Z" />
    <circle cx="30" cy="30" r="3" />
  </svg>
);

/** A row of motifs used as a section ornament. */
const Border = ({ className = '' }) => (
  <div className={`phk-border ${className}`} aria-hidden="true"><Bagh /><Bagh className="is-big" /><Bagh /></div>
);

/** White domes with gold finials, mirrored in a pool. */
const Domes = () => (
  <svg className="phk-domes" viewBox="0 0 800 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g className="is-build">
      <rect x="140" y="190" width="520" height="110" />
      <rect x="300" y="150" width="200" height="60" />
      <path d="M330 150C330 96 360 70 400 52c40 18 70 44 70 98Z" />
      <path className="is-gold" d="M396 52h8l-1-26h-6Z" /><circle className="is-gold" cx="400" cy="22" r="6" />
      {[[200, 190, 34], [600, 190, 34], [260, 150, 22], [540, 150, 22]].map(([x, y, r]) => (
        <g key={x}>
          <rect x={x - r} y={y - 6} width={r * 2} height="10" />
          <path d={`M${x - r} ${y - 4}C${x - r} ${y - r * 1.4} ${x} ${y - r * 1.9} ${x} ${y - r * 2}C${x} ${y - r * 1.9} ${x + r} ${y - r * 1.4} ${x + r} ${y - 4}Z`} />
          <circle className="is-gold" cx={x} cy={y - r * 2 - 6} r="4" />
        </g>
      ))}
      {[120, 680].map((x) => <g key={x}><rect x={x - 10} y="120" width="20" height="180" /><path d={`M${x - 14} 122c0-18 8-28 14-32 6 4 14 14 14 32Z`} /><circle className="is-gold" cx={x} cy="84" r="3.5" /></g>)}
      {[180, 240, 300, 360, 440, 500, 560, 620].map((x) => <path key={x} className="is-arch" d={`M${x - 16} 300v-56c0-14 8-22 16-24 8 2 16 10 16 24v56Z`} />)}
      <path className="is-arch" d="M372 300v-70c0-20 14-32 28-34 14 2 28 14 28 34v70Z" />
    </g>
  </svg>
);

/** Icons for "Things to know", picked from the note's title. */
export function Icon({ label }) {
  const l = label.toLowerCase();
  const k = /weather|forecast|climate|temp/.test(l) ? 'sun'
    : /stay|staff|hotel|lodge|room|accommodation/.test(l) ? 'home'
      : /park|valet|car|cab|drive/.test(l) ? 'car'
        : /hashtag|#|insta|social/.test(l) ? 'tag'
          : /head|cover|gurdwara|etiquette|shoe|rumal|patka/.test(l) ? 'rumal'
            : /travel|airport|flight|train|reach|getting/.test(l) ? 'plane'
              : 'bagh';
  const P = {
    sun: <><circle cx="16" cy="16" r="6" /><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" /></>,
    home: <path d="M5 16 16 6l11 10M8 14v12h16V14M13 26v-7h6v7" />,
    car: <><path d="M5 21v-4l3-6h16l3 6v4ZM5 21v3h4v-3M23 21v3h4v-3M8 17h16" /></>,
    tag: <path d="M12 6 9 26M22 6l-3 20M6 12h21M5 20h21" />,
    rumal: <path d="M6 12c4-4 16-4 20 0l-2 4H8ZM8 16c2 6 14 6 16 0M12 9l4-3 4 3" />,
    plane: <path d="M4 18 28 8l-6 18-5-7-7 4 2-7Z" />,
    bagh: <path d="M16 3l3 13-3 13-3-13ZM3 16l13-3 13 3-13 3Z" />,
  };
  return <svg className="phk-ic" viewBox="0 0 32 32" aria-hidden="true">{P[k]}</svg>;
}

function Frames({ photos }) {
  const [big, setBig] = useState(-1);
  return (
    <>
      <div className="phk-frames">
        {photos.map((src, i) => (
          <button key={src} type="button" className="phk-frame" data-inv-reveal style={{ '--d': `${(i % 4) * 90}ms` }} onClick={() => setBig(i)} aria-label={`Open photo ${i + 1}`}>
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <Lightbox photos={photos} index={big} setIndex={setBig} />
    </>
  );
}

export default function Phulkari({ inv, slug, token, preview }) {
  useGurmukhiFont();
  const { f, lux, opened, leaving, open, playing, setPlaying } = useOpening(inv, 2200);
  const root = useRef(null);
  useParallax(root, opened);
  useInviteReveal(opened);

  const c = inv.couple || {};
  const date = fmtDate(inv.weddingDate);
  const notes = [
    ...(inv.hashtag && !(inv.essentials || []).some((e) => /hashtag/i.test(e.label)) ? [{ label: 'Hashtag', text: `While posting photos, please use ${inv.hashtag}.` }] : []),
    ...(inv.essentials || []),
  ];
  const photos = [...(inv.gallery || []), ...(inv.gallery?.includes(inv.couplePhoto) || !inv.couplePhoto ? [] : [inv.couplePhoto])].slice(0, 8);
  const head = (k, t) => (
    <div className="phk-head" data-inv-reveal>
      <p className="phk-k">{k}</p>
      <h2 className="phk-h2">{t}</h2>
      <Border />
    </div>
  );

  return (
    <div ref={root} className={`phk ${opened ? 'is-open' : ''}`}>
      {!opened && (
        <div className={`phk-open ${leaving ? 'is-opening' : ''}`} role="dialog" aria-label="Open the invitation" onClick={open}>
          <div className="phk-veil">
            <div className="phk-veil__cloth" />
            <div className="phk-veil__panel">
              <p className="phk-veil__ik" lang="pa">ੴ</p>
              <p className="phk-veil__k">The wedding of</p>
              <p className="phk-veil__names">{inv.partner1}<i>&amp;</i>{inv.partner2}</p>
              {date && <p className="phk-veil__date">{fmtDate(inv.weddingDate, { day: 'numeric', month: 'long', year: 'numeric' })}</p>}
            </div>
            <span className="phk-veil__fringe" />
          </div>
          <button type="button" className="phk-open__btn" onClick={(e) => { e.stopPropagation(); open(); }}>Lift the phulkari{inv.music ? ' · with music' : ''}</button>
        </div>
      )}

      <MusicToggle src={inv.music} title={inv.musicTitle} playing={playing} setPlaying={setPlaying} />

      <header className="phk-hero">
        <div className="phk-sky" aria-hidden="true"><span className="phk-sun" /></div>
        <div className="phk-hero__text">
          <p className="phk-kicker">{inv.headline || 'With the grace of Waheguru'}</p>
          <h1 className="phk-names"><span>{inv.partner1}</span><i>weds</i><span>{inv.partner2}</span></h1>
          {date && <p className="phk-date">{date}</p>}
          {inv.city && <p className="phk-city">{inv.city}</p>}
        </div>
        <div className="phk-scene" aria-hidden="true">
          <Domes />
          <div className="phk-pool"><Domes /></div>
        </div>
      </header>

      <section className="phk-sec phk-mool" data-inv-reveal>
        <Bagh className="phk-mool__bagh" />
        <p className="phk-mool__text" lang="pa">ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ ਅਕਾਲ ਮੂਰਤਿ ਅਜੂਨੀ ਸੈਭੰ ਗੁਰ ਪ੍ਰਸਾਦਿ ॥</p>
      </section>

      {(inv.families || c.p1Parents || c.p2Parents) && (
        <section className="phk-sec phk-bless" data-inv-reveal>
          <p className="phk-k">With the heavenly blessings of</p>
          {inv.families && <p className="phk-bless__text">{inv.families}</p>}
          {(c.p1Parents || c.p2Parents) && (
            <div className="phk-bless__pair">
              {[1, 2].map((n) => c[`p${n}Parents`] && <p key={n}><b>{inv[`partner${n}`]}</b><span>{c[`p${n}Parents`]}</span></p>)}
            </div>
          )}
        </section>
      )}

      <section className="phk-sec phk-invite">
        <div className="phk-invite__card" data-inv-reveal>
          {(inv.couplePhoto || inv.coverPhoto) && <div className="phk-invite__arch"><img src={inv.couplePhoto || inv.coverPhoto} alt={`${inv.partner1} and ${inv.partner2}`} loading="lazy" /></div>}
          <div className="phk-invite__text">
            <p className="phk-k">Invite</p>
            <p className="phk-invite__lead">you to join us in the wedding celebrations of</p>
            <p className="phk-invite__names">{inv.partner1} <i>&amp;</i> {inv.partner2}</p>
            {date && <p className="phk-invite__when">{date}{inv.city ? ` · ${inv.city}` : ''}</p>}
            {inv.rsvpEnabled && <a className="phk-btn" href="#rsvp">Kindly RSVP</a>}
          </div>
        </div>
      </section>

      {(c.p1Bio || c.p2Bio) && (
        <section className="phk-sec phk-sec--wide">
          {head('The couple', 'Two hearts, one path')}
          <div className="phk-couple">
            {[1, 2].map((n) => (c[`p${n}Bio`] || c[`p${n}Photo`]) && (
              <div key={n} data-inv-reveal style={{ '--d': `${(n - 1) * 140}ms` }}>
                <Tilt as="article" className="phk-person" max={6}>
                  {c[`p${n}Photo`] ? <img src={c[`p${n}Photo`]} alt={inv[`partner${n}`]} loading="lazy" /> : <span className="phk-person__init">{inv[`partner${n}`][0]}</span>}
                  <h3>{inv[`partner${n}`]}</h3>
                  {c[`p${n}Bio`] && <p>{c[`p${n}Bio`]}</p>}
                </Tilt>
              </div>
            ))}
          </div>
        </section>
      )}

      {(inv.timeline?.length > 0 || inv.story) && (
        <section className="phk-sec phk-story">
          {head('Our story', 'How it all began')}
          {inv.timeline?.length > 0 ? (
            <ol className="phk-steps">
              {inv.timeline.map((t, i) => (
                <li key={i} data-inv-reveal style={{ '--d': `${(i % 4) * 100}ms` }}>
                  <span className="phk-steps__n" aria-hidden="true"><b>{gur(i + 1)}</b></span>
                  <span className="phk-steps__y">{t.year}</span>
                  <h3>{t.title}</h3>
                  {t.text && <p>{t.text}</p>}
                </li>
              ))}
            </ol>
          ) : (
            <div className="phk-prose" data-inv-reveal>{paragraphs(inv.story).map((p, i) => <p key={i}>{p}</p>)}</div>
          )}
        </section>
      )}

      {inv.events?.length > 0 && (
        <section className="phk-sec phk-band">
          {head('The celebrations', 'Join us')}
          <div className="phk-events">
            {inv.events.map((e, i) => (
              <div key={`${e.name}-${i}`} data-inv-reveal style={{ '--d': `${(i % 3) * 110}ms` }}>
                <Tilt as="article" className="phk-event" max={5}>
                  <span className="phk-event__n" aria-hidden="true"><b>{gur(i + 1)}</b></span>
                  <h3>{e.name}</h3>
                  {e.date && <p className="phk-event__date">{fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>}
                  {e.time && <p className="phk-event__time">{e.time}</p>}
                  {(e.venue || e.address) && <p className="phk-event__venue"><b>{e.venue}</b>{e.address && <span>{e.address}</span>}</p>}
                  {(e.dressCode || e.colors?.length > 0) && (
                    <p className="phk-event__dress"><span>Dress code</span>{e.dressCode}
                      {e.colors?.length > 0 && <span className="anc-swatches">{e.colors.map((col) => <i key={col} style={{ background: col }} title={col} />)}</span>}
                    </p>
                  )}
                  {e.note && <p className="phk-event__note">{e.note}</p>}
                  <div className="phk-event__actions">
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
        <section className="phk-sec phk-sec--wide">
          {head('To help you enjoy every moment', 'Things to know')}
          <ul className="phk-know">
            {notes.map((n, i) => (
              <li key={i} data-inv-reveal style={{ '--d': `${(i % 4) * 90}ms` }}>
                <Icon label={n.label} />
                <h3>{n.label}</h3>
                <p>{n.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {f.countdown && inv.weddingDate && (
        <section className="phk-sec phk-countdown" data-inv-reveal>
          <p className="phk-k">The countdown begins</p>
          <Countdown date={inv.weddingDate} />
          {inv.hashtag && <p className="phk-tag">{inv.hashtag}</p>}
        </section>
      )}

      {photos.length > 0 && (
        <section className="phk-sec phk-sec--wide">
          {head('Moments', 'Memories we treasure')}
          <Frames photos={photos} />
        </section>
      )}

      <Tail inv={inv} slug={slug} token={token} preview={preview} p="phk" head={head}
        words={{ wishK: 'Asees', wishT: 'Send your blessings', close: 'Our families are excited to celebrate with you' }}
        closeExtra={<Border className="phk-close__border" />} />
      {lux && <span className="phk-flakes" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--x': `${(i * 41) % 100}%`, '--t': `${9 + (i % 4) * 3}s`, '--dl': `${-i * 1.3}s` }} />)}</span>}
    </div>
  );
}
