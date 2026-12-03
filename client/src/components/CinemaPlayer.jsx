import { useEffect, useRef, useState } from 'react';
import { IconPlay } from './Icons.jsx';

export const filmThumb = (f) => f.poster || `https://i.ytimg.com/vi/${f.id}/hqdefault.jpg`;

// Browsers only autoplay muted video, so the film starts muted and a tap turns the sound on.
// No YouTube controls: the page drives the player through enablejsapi (unMute / mute / play / pause),
// and CSS crops YouTube's title bar and logo out of view; loop + playlist repeats the film.
const embed = (id, muted) => `https://www.youtube-nocookie.com/embed/${id}?${new URLSearchParams({
  autoplay: 1, mute: muted ? 1 : 0, loop: 1, playlist: id, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, cc_load_policy: 0,
  rel: 0, modestbranding: 1, playsinline: 1, enablejsapi: 1,
  ...(typeof window !== 'undefined' ? { origin: window.location.origin } : {}),
})}`;

const IconSoundOff = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="m23 9-6 6M17 9l6 6" /></svg>
);
const IconSoundOn = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>
);

/**
 * The studio's film player: YouTube underneath, but none of YouTube's interface on show.
 * Shows the poster until it is half on screen, then plays the film muted ("Tap for sound" unmutes);
 * pauses while scrolled away and resumes when back, unless the visitor paused it.
 * Own controls: sound, pause, fullscreen. `playing` is owned by the parent so playlists can show it.
 */
export default function CinemaPlayer({ film, playing, onPlayingChange, autoplay = true }) {
  const [muted, setMuted] = useState(true);
  const frameRef = useRef(null);
  const screenRef = useRef(null);
  const send = (func) => frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');

  // Mute state baked into the iframe URL, fixed each time a film loads, so unmuting doesn't reload it.
  const loadKey = useRef('');
  const loadMuted = useRef(true);
  const key = `${film.id}:${playing}`;
  if (key !== loadKey.current) { loadKey.current = key; loadMuted.current = muted; }

  // A visitor's pause (our button, or the parent stopping it) sticks; scrolling away does not count.
  const started = useRef(false);
  const userPaused = useRef(false);
  useEffect(() => {
    if (playing) started.current = true;
    userPaused.current = started.current && !playing;
  }, [playing]);

  const setPlaying = useRef(onPlayingChange);
  setPlaying.current = onPlayingChange;
  useEffect(() => {
    const el = screenRef.current;
    if (!autoplay || !el || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (userPaused.current) return;
      if (e.isIntersecting) { setPlaying.current(true); send('playVideo'); } else send('pauseVideo');
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [autoplay]);

  // The poster stays over the player until YouTube reports it is actually playing,
  // so its loading spinner, title flash and pause screen are never seen.
  const [ready, setReady] = useState(false);
  const heard = useRef(false);
  useEffect(() => {
    const onMsg = (e) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      heard.current = true;
      let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      const state = d?.event === 'onStateChange' ? d.info : d?.info?.playerState;
      if (state === 1) setReady(true); // playing
      else if (state === 0 || state === 2 || state === -1) setReady(false); // ended / paused / unstarted
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);
  useEffect(() => { setReady(false); }, [film.id, playing]);
  // Ask the player to report its state; if it never does, reveal it anyway rather than leave the poster up.
  const listen = () => {
    heard.current = false;
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'fplay', channel: 'widget' }), '*');
    setTimeout(() => { if (!heard.current) setReady(true); }, 3500);
  };

  const toggleSound = () => {
    if (muted) { send('unMute'); setMuted(false); } else { send('mute'); setMuted(true); }
  };

  // Fullscreen the player box (not YouTube's frame) so our controls stay and YouTube's stay hidden.
  // iPhone Safari can't fullscreen an element, so there it fills the window instead.
  const [full, setFull] = useState(false);
  const [fakeFull, setFakeFull] = useState(false);
  useEffect(() => {
    const onChange = () => setFull(Boolean(document.fullscreenElement || document.webkitFullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => { document.removeEventListener('fullscreenchange', onChange); document.removeEventListener('webkitfullscreenchange', onChange); };
  }, []);
  useEffect(() => {
    if (!fakeFull) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setFakeFull(false); };
    document.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.documentElement.style.overflow = ''; };
  }, [fakeFull]);
  const toggleFull = () => {
    const el = screenRef.current;
    if (!el) return;
    if (full) { (document.exitFullscreen || document.webkitExitFullscreen)?.call(document); return; }
    if (fakeFull) { setFakeFull(false); return; }
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) Promise.resolve(req.call(el)).catch(() => setFakeFull(true));
    else setFakeFull(true);
  };
  const isFull = full || fakeFull;
  // Leave fullscreen when the film stops (poster showing), so the play button isn't stranded there.
  useEffect(() => { if (!playing && isFull) toggleFull(); }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`fplay__screen ${fakeFull ? 'is-full' : ''}`} ref={screenRef}>
      {playing ? (
        <>
          <iframe
            key={film.id}
            ref={frameRef}
            src={embed(film.id, loadMuted.current)}
            title={film.title}
            onLoad={listen}
            tabIndex={-1}
            allow="autoplay; encrypted-media; picture-in-picture"
          />
          <img className={`fplay__cover ${ready ? 'is-gone' : ''}`} src={filmThumb(film)} alt="" />
          <button className="fplay__hit" onClick={toggleSound} aria-label={muted ? `Turn on sound for ${film.title}` : `Mute ${film.title}`} />
          <div className="fplay__ctrls">
            <button className="fplay__ctrl" onClick={toggleSound} aria-pressed={!muted}>
              {muted ? <IconSoundOff /> : <IconSoundOn />}
              {muted ? 'Tap for sound' : 'Sound on'}
            </button>
            <span className="fplay__ctrlgroup">
              <button className="fplay__ctrl fplay__ctrl--sq" onClick={() => onPlayingChange(false)} aria-label={`Pause ${film.title}`}>
                <i className="fplay__pause" aria-hidden="true" />
              </button>
              <button className="fplay__ctrl fplay__ctrl--sq" onClick={toggleFull} aria-label={isFull ? 'Exit fullscreen' : 'Fullscreen'}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {isFull
                    ? <path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" />
                    : <path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" />}
                </svg>
              </button>
            </span>
          </div>
        </>
      ) : (
        <button className="fplay__poster" onClick={() => onPlayingChange(true)} aria-label={`Play ${film.title}`}>
          <img src={filmThumb(film)} alt="" loading="lazy" />
          <span className="fplay__big"><IconPlay width={26} height={26} /></span>
        </button>
      )}
    </div>
  );
}
