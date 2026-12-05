import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { SITE } from '../site.js';
import { IconArrow, IconClose } from './Icons.jsx';

/**
 * Centred bio popup: portrait left, details right. Esc, backdrop or ✕ close it; ← / → or the
 * prev/next buttons step through the team.
 */
function Bio({ team, index, onIndex, onClose }) {
  const closeRef = useRef(null);
  const person = team[index];
  const count = team.length;
  const step = (d) => onIndex((index + d + count) % count);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (count > 1 && e.key === 'ArrowRight') step(1);
      else if (count > 1 && e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ focusVisible: false });
    return () => { document.body.style.overflow = prev; };
  }, []);

  return createPortal(
    <div className="ebio" role="dialog" aria-modal="true" aria-label={person.name} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ebio__panel" key={person.name}>
        <div className="ebio__photo">
          <img src={person.photo} alt={`${person.name}, ${person.role}`} />
          <span className="ebio__idx" aria-hidden="true">{String(index + 1).padStart(2, '0')}<small> / {String(count).padStart(2, '0')}</small></span>
        </div>
        <div className="ebio__body">
          <button ref={closeRef} className="ebio__close" onClick={onClose} aria-label="Close"><IconClose /></button>
          <p className="ebio__kicker">{person.role.replace(/\s*·\s*/g, ' · ')}</p>
          <h3>{person.name}</h3>
          <span className="ebio__rule" aria-hidden="true" />
          {person.bio && <p className="ebio__text">{person.bio}</p>}
          <div className="ebio__actions">
            <Link to="/contact" className="btn" onClick={onClose}>Book a session</Link>
            <Link to="/about" className="elink" onClick={onClose}>Our story <IconArrow width={14} height={14} /></Link>
          </div>
          {count > 1 && (
            <div className="ebio__nav">
              <button type="button" onClick={() => step(-1)} aria-label="Previous team member"><IconArrow width={16} height={16} /></button>
              <span>{team[(index + 1) % count].name}</span>
              <button type="button" onClick={() => step(1)} aria-label="Next team member"><IconArrow width={16} height={16} /></button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * "Our founders and team": large black-and-white portraits on a deep maroon backdrop. Below each: name,
 * a round arrow that opens the bio, and the role. Data comes from SITE.team (editable in Admin).
 */
export default function Founders({ link = true }) {
  const team = (SITE.team || []).filter((m) => m?.name);
  const [open, setOpen] = useState(null);
  if (!team.length) return null;
  return (
    <section className="esec efounders">
      <div className="container">
        <div className="efounders__head" data-reveal>
          <p className="eyebrow">The people behind the lens</p>
          <h2 className="etitle etitle--center">OUR FOUNDERS<br /><em>and</em> TEAM</h2>
        </div>
        <div className="efounders__grid">
          {team.map((m, n) => (
            <figure
              key={m.name}
              className="efounders__card"
              data-reveal
              style={{ '--d': `${n * 120}ms` }}
              onClick={() => setOpen(n)}
            >
              <div className="efounders__photo">
                <img src={m.photo} alt={`${m.name}, ${m.role}`} loading="lazy" />
                <span className="efounders__idx" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>
                <span className="efounders__peek" aria-hidden="true">Read their story</span>
              </div>
              <figcaption>
                <p className="efounders__kicker">{m.role.replace(/\s*·\s*/g, ' · ')}</p>
                <div className="efounders__row">
                  <strong>{m.name}</strong>
                  <button type="button" className="efounders__more" onClick={(e) => { e.stopPropagation(); setOpen(n); }} aria-label={`Read about ${m.name}`}>
                    <IconArrow width={16} height={16} />
                  </button>
                </div>
                {m.bio && <p className="efounders__bio">{m.bio}</p>}
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="efounders__team" data-reveal>
          Together with the <strong>GPS Team</strong>: up to two assistant photographers and two to three
          cinematographers on every wedding.
        </p>
        {link && (
          <p className="ecenter"><Link to="/about" className="elink">Our story <IconArrow width={14} height={14} /></Link></p>
        )}
      </div>
      {open !== null && <Bio team={team} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
