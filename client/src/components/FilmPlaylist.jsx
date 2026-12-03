import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconPlay, IconArrow, IconChevron } from './Icons.jsx';
import CinemaPlayer, { filmThumb as thumb } from './CinemaPlayer.jsx';

/**
 * "Wedding Films" player: a large inline player (see CinemaPlayer: autoplays muted when in view,
 * no YouTube interface) with the films listed beside it on desktop and in a sliding row on phones.
 * Films come from Admin → Films.
 */
export default function FilmPlaylist({ films = [], title = 'Wedding Films', max = 8 }) {
  const list = films.slice(0, max);
  const [cur, setCur] = useState(0);
  const [playing, setPlaying] = useState(false);
  // Playlist carousel: show the arrows only when there is more to scroll to that side.
  const listRef = useRef(null);
  const [edge, setEdge] = useState({ prev: false, next: false });
  useEffect(() => {
    const el = listRef.current;
    if (!el) return undefined;
    // Sideways on phones, a vertical list beside the player on desktop.
    const check = () => setEdge({
      prev: el.scrollLeft > 4,
      next: el.scrollWidth - el.scrollLeft - el.clientWidth > 4,
      down: el.scrollHeight - el.scrollTop - el.clientHeight > 4,
    });
    check();
    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { el.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, [list.length]);
  const slide = (dir) => {
    const el = listRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  // Keep the chosen film's card in view (sideways on phones, up/down in the desktop list).
  // Measured on screen, since the list is positioned differently in each layout.
  useEffect(() => {
    const box = listRef.current;
    const el = box?.children[cur];
    if (!el) return;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const opts = { behavior: 'smooth' };
    if (box.scrollWidth > box.clientWidth && (r.left < b.left || r.right > b.right)) opts.left = box.scrollLeft + r.left - b.left - 8;
    if (box.scrollHeight > box.clientHeight && (r.top < b.top || r.bottom > b.bottom)) opts.top = box.scrollTop + r.top - b.top;
    if ('left' in opts || 'top' in opts) box.scrollTo(opts);
  }, [cur]);
  if (!list.length) return null;
  const film = list[cur] || list[0];

  const pick = (n) => {
    if (n === cur) { setPlaying(!playing); return; }
    setCur(n);
    setPlaying(true);
  };

  return (
    <section className="esec fplay" aria-label={title}>
      <div className="container">
        <p className="fplay__eyebrow">The Cinema</p>
        <h2 className="fplay__head"><span>{title}</span></h2>
        <div className="fplay__stage">
          <div className="fplay__main">
            <div className="fplay__frame">
              <CinemaPlayer film={film} playing={playing} onPlayingChange={setPlaying} />
            </div>
            <div className="fplay__caption">
              <span className="fplay__now">Now playing · {String(cur + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
              <h3 className="fplay__title">{film.title}</h3>
              {film.subtitle && <p className="fplay__sub">{film.subtitle}</p>}
            </div>
          </div>

          <div className={`fplay__rail ${edge.down ? 'has-more' : ''}`}>
            <p className="fplay__railhead"><span>The Collection</span><span>{String(list.length).padStart(2, '0')} films</span></p>
            <ol className="fplay__list" ref={listRef}>
              {list.map((f, n) => {
                const on = n === cur;
                return (
                  <li key={f.id}>
                    <button className={`fplay__item ${on ? 'is-on' : ''}`} onClick={() => pick(n)} aria-current={on ? 'true' : undefined}>
                      <span className="fplay__thumb">
                        <img src={thumb(f)} alt="" loading="lazy" />
                        <span className="fplay__dot" aria-hidden="true">
                          {on && playing ? <i className="fplay__pause" /> : <IconPlay width={18} height={18} />}
                        </span>
                        {f.duration && <span className="fplay__len">{f.duration}</span>}
                      </span>
                      <span className="fplay__name"><em>{String(n + 1).padStart(2, '0')}</em>{f.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            {edge.prev && (
              <button className="fplay__arrow fplay__arrow--prev" onClick={() => slide(-1)} aria-label="Previous films">
                <IconChevron dir="left" width={18} height={18} />
              </button>
            )}
            {edge.next && (
              <button className="fplay__arrow fplay__arrow--next" onClick={() => slide(1)} aria-label="More films">
                <IconChevron width={18} height={18} />
              </button>
            )}
          </div>

          <div className="fplay__more">
            <Link to="/films" className="elink">All films <IconArrow width={14} height={14} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
