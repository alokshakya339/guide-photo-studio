import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTitle } from '../components/common.jsx';
import { useShaadiFonts } from '../components/ShaadiPromo.jsx';
import Select from '../components/Select.jsx';
import DatePicker from '../components/DatePicker.jsx';
import { api } from '../api.js';
import '../shaadi.css';

/**
 * Shaadi by Guide (/shaadi-by-guide): Guide Photo Studio's same-day wedding reels sub-brand.
 * A campaign page inside the main site Layout (site header, footer and WhatsApp button), styled under .sbg in shaadi.css.
 * The booking form builds a WhatsApp message; nothing is sent to our API.
 */

const WA = '919205128749';
const WA_PHONE = '+91 92051 28749';
const LOGO = '/images/shaadi/logo.webp';
const INSTA = 'https://instagram.com/shaadibyguide';

const SCENES = [
  ['s-haldi', 'Haldi', 'Pre-wedding masti', ['#fff3a0', '#ff8c00', '#ffd21e']],
  ['s-mehendi', 'Mehendi', 'Dulhan ke haath', ['#d9f99d', '#ffd21e', '#a3e635']],
  ['s-baraat', 'Baraat', 'Dulha aa gaya!', ['#ffd21e', '#fff', '#ff9ccc']],
  ['s-pheras', 'Pheras', 'Saat vachan', ['#ffd21e', '#ffe7a3', '#ff7b00']],
];

const RITES = ['Haldi', 'Mehendi', 'Sangeet', 'Baraat', 'Jaimala', 'Pheras', 'Vidaai', 'Reception', 'Same-day reels', 'BTS', 'Candid moments'];

const SERVICES = [
  ['Same-day wedding reels', 'Function chal raha hai, edit bhi chal raha hai. Raat tak aapki reel ready — post karo, share karo.', <><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M10.5 9.5v5l4-2.5z" /></>],
  ['Behind the scenes', 'Dulhan ka getting-ready, makeup ki last touch, stage ke peeche ki bhaag-daud — asli shaadi yahin hoti hai.', <><path d="M3 9h18v11H3z" /><path d="M3 9l3-5 4 5M10 4l4 5M14 4l4 5" /></>],
  ['Candid moments', 'Dadi ka dance, bhai ki shaitani, dosto ke inside jokes — bina pose ke, bina "cheese" ke.', <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>],
  ['Entry reels', 'Dulhe ki ghodi wali entry, dulhan ka phoolon wala walk — slow-mo, trending audio aur full drama.', <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" />],
  ['Sangeet aur dance', 'Family performances, hook steps aur dance floor ki energy, beat pe cut ki hui reels.', <><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></>],
  ['Story-ready clips', 'Aapke aur family ke Instagram stories ke liye chhote, ready-to-post clips — taaki koi bhi moment phone mein na reh jaaye.', <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>],
];

const ROAD = [
  ['Rishta pakka', 'Date book karo', 'Form bharo ya WhatsApp karo. Date available hai to hum quote bhejte hain aur aapki date block.'],
  ['Sagai', 'Vibe call', 'Aapke favourite songs, trending reels, must-have shots aur family ke VIPs — sab pehle se plan.'],
  ['Shaadi ka din', 'Hum aa gaye', 'Humari creator team mehmaanon ki tarah ghul-mil kar har rasam, har emotion capture karti hai.'],
  ['Vidaai', 'Reel live', 'Edit wahin, usi din. Function khatam hote-hote reel aapke phone pe — collab post ke liye ready.'],
];

const PACKAGES = [
  ['Ek Function', 'Haldi, mehendi, sangeet ya reception — koi bhi ek', ['Same-day highlight reel', 'BTS aur candid clips', 'Trending audio edit', 'Story-ready clips'], false],
  ['Shaadi Special', 'Shaadi ka din + ek pre-wedding function', ['Baraat, jaimala aur pheras coverage', 'Dulha-dulhan entry reels', 'Dono functions ki same-day reels', 'Family aur dosto ke moments'], true],
  ['Poori Shaadi', 'Haldi se vidaai tak, har function', ['Har function pe dedicated creator', 'Har din same-day reels', 'Couple ke saath collab-ready content', 'Aapki dates ke liye priority booking'], false],
];

const FUNCTIONS = ['Roka / Engagement', 'Haldi', 'Mehendi', 'Sangeet', 'Shaadi', 'Reception'];

const FAQ = [
  ['Photographer pehle se hai, phir aapki zaroorat kyun?', 'Photographer aur film team badi cameras se album aur cinematic film banate hain, jo hafton baad aati hai. Hum vertical, Instagram-ready content banate hain jo usi din aapke phone pe hota hai. Dono saath kaam karte hain, ek doosre ki jagah nahi.'],
  ['Reel kab tak milegi?', 'Same day. Hum function ke dauraan hi edit shuru kar dete hain, taaki aap raat tak post kar sako.'],
  ['Kya aap Delhi NCR ke bahar aate ho?', 'Hum Delhi NCR based hain. Bahar ki ya destination wedding ke liye WhatsApp pe date aur venue bhej do, hum details ke saath bata denge.'],
  ['Photography aur wedding film bhi chahiye to?', 'Shaadi by Guide, Guide Photo Studio ki team hai, jo wedding photography aur films bhi karti hai. Ek hi team se poora coverage le sakte ho.'],
  ['Booking kaise confirm hoti hai?', 'Upar wala form bharo ya WhatsApp karo. Hum date check karke quote aur booking details share karte hain, aur confirm hone par aapki date block ho jaati hai.'],
];

const WA_PATH = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z';
const WA_OUTLINE_PATH = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z';
const INSTA_PATH = 'M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm6-7.9a1.1 1.1 0 1 1-1.1-1.1A1.1 1.1 0 0 1 18 7.1zM21.9 8a5.4 5.4 0 0 0-1.5-3.9A5.4 5.4 0 0 0 16.5 2.6C15 2.5 9 2.5 7.5 2.6a5.4 5.4 0 0 0-3.9 1.5A5.4 5.4 0 0 0 2.1 8C2 9.5 2 15.5 2.1 17a5.4 5.4 0 0 0 1.5 3.9 5.4 5.4 0 0 0 3.9 1.5c1.5.1 7.5.1 9 0a5.4 5.4 0 0 0 3.9-1.5 5.4 5.4 0 0 0 1.5-3.9c.1-1.5.1-7.5 0-9zM20 18.6a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-6.3.4s-5.1.1-6.3-.4A3 3 0 0 1 4 18.6c-.5-1.2-.4-4-.4-6.3s-.1-5.1.4-6.3A3 3 0 0 1 5.7 4.3C6.9 3.8 9.7 3.9 12 3.9s5.1-.1 6.3.4A3 3 0 0 1 20 6c.5 1.2.4 4 .4 6.3s.1 5.1-.4 6.3z';
const GLOBE_PATH = 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm6.9 6h-3a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4a14 14 0 0 1 1.9 4h-3.8A14 14 0 0 1 12 4zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4zm.8 2h3a15.7 15.7 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.4-3.6A15.7 15.7 0 0 0 8.1 8zM12 20a14 14 0 0 1-1.9-4h3.8A14 14 0 0 1 12 20zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.3 5.6a15.7 15.7 0 0 0 1.4-3.6h3a8 8 0 0 1-4.4 3.6zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4z';

const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const ext = { target: '_blank', rel: 'noopener' };

function Toran() {
  return (
    <svg className="sbg-toran" aria-hidden="true">
      <defs>
        <g id="sbg-mg"><circle r="5.2" fill="#f28c00" /><circle r="3.6" fill="#ffb300" /><circle r="1.6" fill="#ffe27a" /></g>
        <g id="sbg-mp"><circle r="5.2" fill="#d1126e" /><circle r="3.4" fill="#ff4f9a" /><circle r="1.4" fill="#ffd21e" /></g>
        <pattern id="sbg-tp" width="80" height="70" patternUnits="userSpaceOnUse">
          <path d="M0 4Q40 40 80 4" fill="none" stroke="#7a3b00" strokeWidth="1.2" />
          <line x1="40" y1="22" x2="40" y2="58" stroke="#7a3b00" strokeWidth="1" />
          <use href="#sbg-mg" x="8" y="10.5" /><use href="#sbg-mp" x="20" y="17.5" /><use href="#sbg-mg" x="32" y="21.3" />
          <use href="#sbg-mg" x="48" y="21.3" /><use href="#sbg-mp" x="60" y="17.5" /><use href="#sbg-mg" x="72" y="10.5" />
          <use href="#sbg-mp" x="40" y="30" /><use href="#sbg-mg" x="40" y="41" /><use href="#sbg-mg" x="40" y="52" />
          <path d="M40 57q-6 6 0 11q6-5 0-11z" fill="#3f9b4a" />
          <use href="#sbg-mg" x="0" y="4" /><use href="#sbg-mg" x="80" y="4" />
        </pattern>
      </defs>
      <rect width="100%" height="4" fill="#ffd21e" />
      <rect width="100%" height="70" fill="url(#sbg-tp)" />
    </svg>
  );
}

/** A phone playing the function "reels" on a loop, starting at scene `start`. */
function Phone({ side, start }) {
  const order = SCENES.slice(start).concat(SCENES.slice(0, start));
  return (
    <div className={`sbg-phone ${side}`}>
      <div className="sbg-screen">
        {order.map(([cl, title, sub, colors]) => (
          <div key={cl} className={`sbg-scene ${cl}`}>
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className="sbg-dot" style={{
                left: `${(i * 37) % 96}%`, top: `${-10 - ((i * 13) % 40)}%`,
                width: 5 + (i % 3) * 3, height: 5 + (i % 3) * 3, background: colors[i % 3],
                animationDelay: `${(i * 0.55).toFixed(2)}s`, animationDuration: `${4 + (i % 4)}s`,
              }} />
            ))}
            <b>{title}</b><i>{sub}</i>
          </div>
        ))}
        <div className="sbg-ui">
          <div className="sbg-bars"><span /><span /><span /><span /></div>
          <div className="sbg-side">
            <svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.4C1 7.9 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 6 3.4 4.5 7.1C19.5 16.4 12 21 12 21z" /></svg>
            <svg viewBox="0 0 24 24"><path d="M4 4h16v12H8l-4 4z" /></svg>
            <svg viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z" /></svg>
          </div>
          <div className="sbg-handle">@shaadibyguide<small>Original audio · same-day reel</small></div>
        </div>
      </div>
    </div>
  );
}

function Badge() {
  const petals = Array.from({ length: 24 }, (_, i) => {
    const a = (i * 15 * Math.PI) / 180;
    return <circle key={i} cx={(100 + 84 * Math.cos(a)).toFixed(1)} cy={(100 + 84 * Math.sin(a)).toFixed(1)} r={i % 2 ? 2.2 : 3.4} fill={i % 2 ? '#d1126e' : '#ffd21e'} />;
  });
  return (
    <div className="sbg-badge">
      <svg className="sbg-ring" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="97" fill="none" stroke="#ffd21e" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
        <circle cx="100" cy="100" r="91" fill="none" stroke="#d1126e" strokeWidth="3" strokeDasharray="10 6" />
        <g>{petals}</g>
      </svg>
      <img src={LOGO} alt="Shaadi by Guide logo" />
    </div>
  );
}

const EMPTY = { name: '', phone: '', email: '', date: '', venue: '', fns: [], msg: '', website: '' };

function BookingForm({ pkg, setPkg }) {
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState('');
  const [text, setText] = useState('');
  const [state, setState] = useState('idle'); // idle | sending | saved | failed
  const [copied, setCopied] = useState('Copy karo');
  const [minDate, setMinDate] = useState();
  const doneRef = useRef(null);

  useEffect(() => {
    const d = new Date(), pad = (n) => String(n).padStart(2, '0');
    setMinDate(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
  }, []);
  useEffect(() => { if (state === 'saved' || state === 'failed') doneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [state]);

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const toggleFn = (fn) => setF((s) => ({ ...s, fns: s.fns.includes(fn) ? s.fns.filter((x) => x !== fn) : [...s.fns, fn] }));

  const submit = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    const v = Object.fromEntries(Object.entries(f).map(([k, x]) => [k, typeof x === 'string' ? x.trim() : x]));
    const miss = [];
    if (!v.name) miss.push('naam');
    if (v.phone.replace(/\D/g, '').length < 10) miss.push('sahi phone number');
    if (!v.date) miss.push('shaadi ki date');
    if (miss.length) { setErr(`Please ${miss.join(', ')} bharo.`); return; }
    setErr('');
    const dt = new Date(`${v.date}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const fns = FUNCTIONS.filter((x) => v.fns.includes(x));
    const pack = pkg || 'Abhi decide nahi kiya';
    const msg = `Namaste Shaadi by Guide! Booking enquiry:\n\nNaam: ${v.name}\nPhone: ${v.phone}\nShaadi ki date: ${dt}\nCity / venue: ${v.venue || '-'}\nFunctions: ${fns.join(', ') || '-'}\nPackage: ${pack}\nMessage: ${v.msg || '-'}`;
    setText(msg);
    setState('sending');
    try {
      // Saved in Admin → Enquiries; the server emails the studio alert.
      await api('/inquiries', {
        method: 'POST',
        body: {
          name: v.name,
          phone: v.phone,
          email: v.email || undefined,
          eventType: `Shaadi by Guide · ${pkg || 'Package undecided'}`,
          eventDate: v.date,
          location: v.venue || undefined,
          message: [`Functions: ${fns.join(', ') || '-'}`, `Package: ${pack}`, v.msg && `Message: ${v.msg}`].filter(Boolean).join('\n'),
          source: 'shaadi-by-guide',
          website: v.website, // honeypot
        },
      });
      setState('saved');
      setF(EMPTY);
      setPkg('');
    } catch (ex) {
      const fieldErr = ex?.details && Object.values(ex.details)[0];
      setState('failed');
      setErr(fieldErr || 'Enquiry abhi save nahi ho payi. Neeche WhatsApp se bhej do, ya thodi der baad try karo.');
    }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied('Copy ho gaya!'); } catch { setCopied('Text select karke copy karo'); }
    setTimeout(() => setCopied('Copy karo'), 2500);
  };

  return (
    <form onSubmit={submit} noValidate>
      <h3>Booking enquiry</h3>
      <div className="sbg-row">
        <label className="sbg-f"><span>Aapka naam <span className="sbg-req" aria-hidden="true">*</span></span><input name="name" autoComplete="name" required value={f.name} onChange={set('name')} /></label>
        <label className="sbg-f"><span>Phone / WhatsApp <span className="sbg-req" aria-hidden="true">*</span></span><input name="phone" type="tel" inputMode="tel" autoComplete="tel" required value={f.phone} onChange={set('phone')} /></label>
      </div>
      <div className="sbg-row">
        <div className="sbg-f"><span id="sbg-date-l">Shaadi ki date <span className="sbg-req" aria-hidden="true">*</span></span><DatePicker value={f.date} onChange={(v) => setF((x) => ({ ...x, date: v }))} min={minDate} placeholder="Date chuno" ariaLabel="Shaadi ki date" popClassName="sbg-menu" /></div>
        <label className="sbg-f"><span>City / venue</span><input name="venue" placeholder="Jaise: Noida, Gurugram, Jaipur" value={f.venue} onChange={set('venue')} /></label>
      </div>
      <label className="sbg-f"><span>Email <small className="sbg-opt">(optional)</small></span><input name="email" type="email" inputMode="email" autoComplete="email" placeholder="Confirmation aur quote ke liye" value={f.email} onChange={set('email')} /></label>
      <input className="sbg-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set('website')} />
      <fieldset>
        <legend>Kaun se functions?</legend>
        <div className="sbg-chips">
          {FUNCTIONS.map((fn) => (
            <label key={fn} className="sbg-chip"><input type="checkbox" name="fn" value={fn} checked={f.fns.includes(fn)} onChange={() => toggleFn(fn)} /><span>{fn}</span></label>
          ))}
        </div>
      </fieldset>
      <div className="sbg-f"><span>Package</span>
        <Select
          value={pkg}
          onChange={setPkg}
          ariaLabel="Package"
          menuClassName="sbg-menu"
          options={[{ value: '', label: 'Abhi decide nahi kiya' }, ...PACKAGES.map(([n, sub]) => ({ value: n, label: n, hint: sub }))]}
        />
      </div>
      <label className="sbg-f"><span>Kuch aur batana hai?</span><textarea name="msg" placeholder="Couple ka naam, guest count, koi special reel idea…" value={f.msg} onChange={set('msg')} /></label>
      <p className="sbg-err" role="alert">{err}</p>
      <button className="sbg-btn sbg-btn-pink" type="submit" disabled={state === 'sending'} aria-busy={state === 'sending'}>{state === 'sending' ? 'Bhej rahe hain…' : 'Book us now'}</button>
      <div aria-live="polite" ref={doneRef}>
        {state === 'saved' && (
          <div className="sbg-done sbg-done--ok">
            <strong>Shukriya! Aapki enquiry humein mil gayi hai.</strong>
            <p>Hum aapki date check karke jaldi call ya WhatsApp karenge. Jaldi baat karni hai? Details WhatsApp pe bhi bhej sakte ho.</p>
            <div className="sbg-acts">
              <a className="sbg-btn sbg-btn-wa" href={waLink(text)} {...ext}>WhatsApp pe bhi bhejo</a>
            </div>
          </div>
        )}
        {state === 'failed' && text && (
          <div className="sbg-done">
            <strong>Ye message WhatsApp pe bhej do:</strong>
            <pre>{text}</pre>
            <div className="sbg-acts">
              <a className="sbg-btn sbg-btn-wa" href={waLink(text)} {...ext}>WhatsApp pe bhejo</a>
              <button className="sbg-btn sbg-btn-yel" type="button" onClick={copy}>{copied}</button>
            </div>
            <small>WhatsApp nahi khul raha? Message copy karke {WA_PHONE} pe bhej do.</small>
          </div>
        )}
      </div>
    </form>
  );
}

export default function ShaadiByGuide() {
  const [pkg, setPkg] = useState('');

  useTitle('Shaadi by Guide — Same-Day Wedding Reels');
  useShaadiFonts();

  const rites = RITES.map((r, i) => <span key={i}>{r}</span>);

  return (
    <div className="sbg" id="top">

        <section className="sbg-hero sbg-band" aria-labelledby="sbg-h1">
          <Toran />
          <div className="sbg-wrap">
            <span className="sbg-kicker">Naya from Guide Photo Studio · Delhi NCR ke wedding content creators</span>
            <h1 id="sbg-h1">Shaadi Hai, Reel Toh Banti Hai!</h1>
            <p className="sbg-lead">Haldi ki masti se vidaai ke aansu tak — aapki shaadi ke real moments, vertical reels mein, same day. Photographer photos sambhale, hum aapka Instagram.</p>
            <div className="sbg-cta">
              <a className="sbg-btn sbg-btn-yel" href="#book">Apni date book karo</a>
              <a className="sbg-btn sbg-btn-ghost" href={waLink('Hi Shaadi by Guide! Mujhe wedding reels ke baare mein jaanna hai.')} {...ext}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={WA_OUTLINE_PATH} /></svg>
                WhatsApp karo
              </a>
            </div>
            <div className="sbg-stage" aria-hidden="true">
              <Phone side="l" start={0} />
              <Badge />
              <Phone side="r" start={2} />
            </div>
          </div>
          <div className="sbg-scallop" />
        </section>

        <div className="sbg-ticker" aria-hidden="true"><div className="sbg-track">{rites}{rites}</div></div>

        <section className="sbg-band" id="kya-karte-hain" aria-labelledby="sbg-h-svc">
          <div className="sbg-wrap">
            <div className="sbg-head">
              <span className="sbg-kicker">Kya karte hain</span>
              <h2 id="sbg-h-svc">Aapki shaadi, aapke feed pe — usi din</h2>
              <p className="sbg-lead">Hum shaadi mein mehmaan ki tarah ghul-mil jaate hain aur woh sab capture karte hain jo baaki sab miss kar dete hain: dosto ki masti, mummy ke aansu, dulhe ki ghabrahat.</p>
            </div>
            <div className="sbg-grid">
              {SERVICES.map(([t, d, icon]) => (
                <article key={t} className="sbg-svc"><div className="sbg-ico"><svg viewBox="0 0 24 24">{icon}</svg></div><h3>{t}</h3><p>{d}</p></article>
              ))}
            </div>
            <div className="sbg-versus">
              <div className="sbg-them">
                <h3>Photographer / film team</h3>
                <ul><li>Badi cameras, cinematic films aur albums</li><li>Delivery hafton baad</li><li>Landscape format, TV aur album ke liye</li></ul>
              </div>
              <div className="sbg-us">
                <h3>Shaadi by Guide</h3>
                <ul><li>Vertical, Instagram-ready reels</li><li>Delivery same day, function ke saath</li><li>Trending audio, BTS aur candid vibes</li></ul>
              </div>
            </div>
            <p className="sbg-note">Dono saath kaam karte hain — hum aapke photographer ki jagah nahi, unke saath aate hain.</p>
          </div>
        </section>

        <section className="sbg-band sbg-steps" id="kaise" aria-labelledby="sbg-h-steps">
          <div className="sbg-wrap">
            <div className="sbg-head">
              <span className="sbg-kicker">Kaise kaam karta hai</span>
              <h2 id="sbg-h-steps">Rishta pakka se vidaai tak</h2>
              <p className="sbg-lead">Booking se reel tak, sab kuch shaadi ki rasmon jaisa simple.</p>
            </div>
            <div className="sbg-road">
              {ROAD.map(([w, t, d]) => <div key={w} className="sbg-stop"><span className="sbg-when">{w}</span><h3>{t}</h3><p>{d}</p></div>)}
            </div>
          </div>
        </section>

        <section className="sbg-band" id="packages" aria-labelledby="sbg-h-pk">
          <div className="sbg-wrap">
            <div className="sbg-head">
              <span className="sbg-kicker">Packages</span>
              <h2 id="sbg-h-pk">Jitni rasmein, utni reels</h2>
              <p className="sbg-lead">Har shaadi alag hoti hai, isliye price aapke functions, date aur venue ke hisaab se. Package chuno, quote WhatsApp pe.</p>
            </div>
            <div className="sbg-pk-grid">
              {PACKAGES.map(([n, s, list, hot]) => (
                <article key={n} className={`sbg-pk${hot ? ' sbg-hot' : ''}`}>
                  {hot && <span className="sbg-tag">Recommended</span>}
                  <h3>{n}</h3>
                  <p className="sbg-sub">{s}</p>
                  <ul>{list.map((x) => <li key={x}>{x}</li>)}</ul>
                  <p className="sbg-price">Price: functions aur venue ke hisaab se — quote WhatsApp pe</p>
                  <a className={`sbg-btn ${hot ? 'sbg-btn-yel' : 'sbg-btn-pink'}`} href="#book" onClick={() => setPkg(n)}>{n} book karo</a>
                </article>
              ))}
            </div>
            <div className="sbg-studio">
              <div>
                <h3>Photos aur films bhi chahiye?</h3>
                <p>Shaadi by Guide, Guide Photo Studio ki team hai. Wedding photography, films aur reels — ek hi team, poora coverage.</p>
              </div>
              <Link className="sbg-btn sbg-btn-pink" to="/services">Photography packages dekho</Link>
            </div>
          </div>
        </section>

        <section className="sbg-band sbg-book" id="book" aria-labelledby="sbg-h-book">
          <div className="sbg-wrap">
            <div>
              <span className="sbg-kicker">Book us now</span>
              <h2 id="sbg-h-book">Date block karo, reel pakki karo</h2>
              <p className="sbg-lead">Shaadi ke season mein dates jaldi bharti hain. Form bharo — details seedha humare WhatsApp pe aa jaayengi, aur hum availability aur quote ke saath reply karenge.</p>
              <div className="sbg-contact">
                <a href={`https://wa.me/${WA}`} {...ext}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={WA_PATH} /></svg>
                  <span>{WA_PHONE}<small>WhatsApp ya call</small></span>
                </a>
                <a href={INSTA} {...ext}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={INSTA_PATH} /></svg>
                  <span>@shaadibyguide<small>DM karo, reels dekho</small></span>
                </a>
                <Link to="/about">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={GLOBE_PATH} /></svg>
                  <span>Guide Photo Studio<small>Humari parent studio · Sector 37, Noida</small></span>
                </Link>
              </div>
            </div>
            <BookingForm pkg={pkg} setPkg={setPkg} />
          </div>
        </section>

        <section className="sbg-band" id="faq" aria-labelledby="sbg-h-faq">
          <div className="sbg-faq">
            <div className="sbg-head">
              <span className="sbg-kicker">FAQ</span>
              <h2 id="sbg-h-faq">Aapke sawaal, humare jawaab</h2>
            </div>
            {FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>


    </div>
  );
}
