import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { SITE } from '../site.js';
import { useTitle } from '../components/common.jsx';
import { useDialog } from '../components/Dialog.jsx';
import DatePicker from '../components/DatePicker.jsx';

/**
 * /wedding-details/:token: the private, one-time form a client gets from the studio.
 * Bride & groom, parents, addresses, a coordinator, and each function with the coverage it needs
 * (photo cameras, video cameras, drone, TV/LED screens for live photos). Locks after one submission.
 */
const PRESETS = ['Engagement', 'Haldi', 'Mehendi', 'Sangeet', 'Wedding', 'Reception'];
const person = () => ({ name: '', father: '', mother: '', phone: '', address: '' });
const newEvent = (name = '') => ({ name, date: '', time: '', venue: '', address: '', guests: '', photoCameras: 1, videoCameras: 1, drone: false, screens: 0, notes: '' });
const EMPTY = () => ({ bride: person(), groom: person(), contact: { name: '', relation: '', phone: '', altPhone: '', email: '' }, events: [newEvent('Wedding')], notes: '' });
const toInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

function fromServer(d) {
  const base = EMPTY();
  return {
    bride: { ...base.bride, ...(d.bride || {}) },
    groom: { ...base.groom, ...(d.groom || {}) },
    contact: { ...base.contact, ...(d.contact || {}) },
    events: d.events?.length ? d.events.map((e) => ({ ...newEvent(), ...e, date: toInput(e.date) })) : base.events,
    notes: d.notes || '',
  };
}

function Field({ label, error, required, wide, children }) {
  return (
    <label className={`wd-field ${wide ? 'wd-field--wide' : ''}`}>
      <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      {children}
      {error && <small className="form__err">{error}</small>}
    </label>
  );
}

function Stepper({ label, value, onChange, hint }) {
  return (
    <div className="wd-stepper">
      <span className="wd-stepper__label">{label}{hint && <small>{hint}</small>}</span>
      <div className="wd-stepper__ctrl">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))} aria-label={`Fewer: ${label}`} disabled={value <= 0}>−</button>
        <output aria-live="polite">{value}</output>
        <button type="button" onClick={() => onChange(Math.min(50, value + 1))} aria-label={`More: ${label}`}>+</button>
      </div>
    </div>
  );
}

function Shell({ children }) {
  return (
    <section className="wd">
      <div className="container wd__wrap">{children}</div>
    </section>
  );
}

export default function WeddingDetails() {
  useTitle('Wedding details');
  const { token } = useParams();
  const dialog = useDialog();
  const [link, setLink] = useState(null); // { state, clientName, details }
  const [loadErr, setLoadErr] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', error: '' });

  useEffect(() => {
    api(`/booking-forms/${token}`)
      .then((d) => { setLink(d); if (d.details) setForm(fromServer(d.details)); })
      .catch((e) => setLoadErr(e.message));
  }, [token]);

  const err = (k) => errors[k];
  const setPart = (part, k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [part]: { ...f[part], [k]: v } })); setErrors((x) => ({ ...x, [`${part}.${k}`]: '' })); };
  const setEvent = (i, k, v) => { setForm((f) => ({ ...f, events: f.events.map((e, n) => (n === i ? { ...e, [k]: v } : e)) })); setErrors((x) => ({ ...x, [`events.${i}.${k}`]: '', events: '' })); };
  const addEvent = (name = '') => setForm((f) => ({ ...f, events: [...f.events, newEvent(name)] }));
  const removeEvent = (i) => setForm((f) => ({ ...f, events: f.events.filter((_, n) => n !== i) }));
  const used = useMemo(() => new Set(form.events.map((e) => e.name)), [form.events]);
  const totals = useMemo(() => form.events.reduce((t, e) => ({ photo: t.photo + e.photoCameras, video: t.video + e.videoCameras, drone: t.drone + (e.drone ? 1 : 0), screens: t.screens + e.screens }), { photo: 0, video: 0, drone: 0, screens: 0 }), [form.events]);

  async function submit(e) {
    e.preventDefault();
    setStatus({ state: 'idle', error: '' });
    const ok = await dialog.confirm({
      title: 'Submit your details?',
      message: 'This form can be submitted only once. Please check names, dates and venues before sending. To change anything later, contact the studio.',
      confirmLabel: 'Submit details',
      cancelLabel: 'Check again',
    });
    if (!ok) return;
    setStatus({ state: 'sending', error: '' });
    try {
      await api(`/booking-forms/${token}`, { method: 'POST', body: form });
      setStatus({ state: 'done', error: '' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (ex) {
      setErrors(ex.details || {});
      if (ex.data?.state) setLink((l) => ({ ...l, state: ex.data.state }));
      setStatus({ state: 'idle', error: ex.message });
      const first = document.querySelector('.wd [aria-invalid="true"]');
      first?.focus();
    }
  }

  if (loadErr) {
    return <Shell><div className="wd__msg"><p className="eyebrow">Wedding details</p><h1>Link not found</h1><p>{loadErr} Please check the link, or contact the studio on <a href={`https://wa.me/${SITE.whatsapp}`}>WhatsApp</a>.</p></div></Shell>;
  }
  if (!link) return <Shell><p className="muted">Loading…</p></Shell>;

  if (status.state === 'done' || link.state !== 'open') {
    const copy = {
      done: ['Thank you!', 'We’ve received your details. The Guide Photo Studio team will review them and get in touch with you soon.'],
      submitted: ['Details already submitted', 'This form has already been filled in. To change anything, please contact the studio.'],
      expired: ['This link has expired', 'Please ask the studio for a new link.'],
      cancelled: ['This link is no longer active', 'Please contact the studio if you need to send your details.'],
    }[status.state === 'done' ? 'done' : link.state];
    return (
      <Shell>
        <div className="wd__msg" role="status">
          <p className="eyebrow">Wedding details</p>
          <h1>{copy[0]}</h1>
          <p>{copy[1]}</p>
          <div className="wd__msg-actions">
            <a className="ebtn ebtn--dark" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp the studio</a>
            <a className="ebtn ebtn--line" href={`tel:${SITE.phoneRaw}`}>{SITE.phone}</a>
          </div>
        </div>
      </Shell>
    );
  }

  const personFields = (part, who) => (
    <div className="wd-grid">
      <Field label={`${who}’s full name`} required error={err(`${part}.name`)}>
        <input value={form[part].name} onChange={setPart(part, 'name')} maxLength={120} autoComplete="off" aria-invalid={err(`${part}.name`) ? true : undefined} />
      </Field>
      <Field label="Phone" error={err(`${part}.phone`)}>
        <input value={form[part].phone} onChange={setPart(part, 'phone')} inputMode="tel" maxLength={20} placeholder="98765 43210" aria-invalid={err(`${part}.phone`) ? true : undefined} />
      </Field>
      <Field label="Father’s name"><input value={form[part].father} onChange={setPart(part, 'father')} maxLength={120} /></Field>
      <Field label="Mother’s name"><input value={form[part].mother} onChange={setPart(part, 'mother')} maxLength={120} /></Field>
      <Field label="Home address" wide><textarea rows={2} value={form[part].address} onChange={setPart(part, 'address')} maxLength={600} placeholder="House no., street, area, city, PIN" /></Field>
    </div>
  );

  return (
    <Shell>
      <header className="wd__head">
        <p className="eyebrow">Wedding details</p>
        <h1>{link.clientName ? <>Hello {link.clientName.split(/[ &]/)[0]}, tell us about <em>your day</em></> : <>Tell us about <em>your day</em></>}</h1>
        <p className="lead">These details help us plan the right team and equipment for every function. It takes about five minutes. Fields marked * are required. You can submit this form once.</p>
      </header>

      <form className="wd__form" onSubmit={submit} noValidate>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />

        <fieldset className="wd-card">
          <legend><span>01</span> The bride</legend>
          {personFields('bride', 'Bride')}
        </fieldset>

        <fieldset className="wd-card">
          <legend><span>02</span> The groom</legend>
          {personFields('groom', 'Groom')}
        </fieldset>

        <fieldset className="wd-card">
          <legend><span>03</span> Main contact</legend>
          <p className="wd-card__hint">The person we should coordinate with on the day.</p>
          <div className="wd-grid">
            <Field label="Name" required error={err('contact.name')}><input value={form.contact.name} onChange={setPart('contact', 'name')} maxLength={120} aria-invalid={err('contact.name') ? true : undefined} /></Field>
            <Field label="Relation"><input value={form.contact.relation} onChange={setPart('contact', 'relation')} maxLength={60} placeholder="e.g. Bride’s brother" /></Field>
            <Field label="Phone / WhatsApp" required error={err('contact.phone')}><input value={form.contact.phone} onChange={setPart('contact', 'phone')} inputMode="tel" maxLength={20} aria-invalid={err('contact.phone') ? true : undefined} /></Field>
            <Field label="Alternate phone" error={err('contact.altPhone')}><input value={form.contact.altPhone} onChange={setPart('contact', 'altPhone')} inputMode="tel" maxLength={20} aria-invalid={err('contact.altPhone') ? true : undefined} /></Field>
            <Field label="Email" error={err('contact.email')} wide><input type="email" value={form.contact.email} onChange={setPart('contact', 'email')} maxLength={160} aria-invalid={err('contact.email') ? true : undefined} /></Field>
          </div>
        </fieldset>

        <fieldset className="wd-card">
          <legend><span>04</span> Functions &amp; coverage</legend>
          <p className="wd-card__hint">Add every function you’d like us to cover, and what each one needs.</p>
          {err('events') && <p className="form__err">{err('events')}</p>}

          {form.events.map((ev, i) => (
            <div className="wd-event" key={i}>
              <div className="wd-event__head">
                <b>{ev.name || `Function ${i + 1}`}</b>
                {form.events.length > 1 && <button type="button" className="link-btn" onClick={() => removeEvent(i)}>Remove</button>}
              </div>
              <div className="wd-grid">
                <Field label="Function" required error={err(`events.${i}.name`)}>
                  <input value={ev.name} onChange={(e) => setEvent(i, 'name', e.target.value)} maxLength={60} placeholder="Haldi, Wedding, Reception…" list="wd-presets" aria-invalid={err(`events.${i}.name`) ? true : undefined} />
                </Field>
                <div className="wd-field">
                  <span>Date<b aria-hidden="true"> *</b></span>
                  <DatePicker value={ev.date} onChange={(v) => setEvent(i, 'date', v || '')} invalid={Boolean(err(`events.${i}.date`))} ariaLabel={`Date of ${ev.name || `function ${i + 1}`}`} />
                  {err(`events.${i}.date`) && <small className="form__err">{err(`events.${i}.date`)}</small>}
                </div>
                <Field label="Time"><input value={ev.time} onChange={(e) => setEvent(i, 'time', e.target.value)} maxLength={40} placeholder="e.g. 7 pm onwards" /></Field>
                <Field label="Approx. guests"><input value={ev.guests} onChange={(e) => setEvent(i, 'guests', e.target.value)} inputMode="numeric" maxLength={20} placeholder="e.g. 300" /></Field>
                <Field label="Venue" required error={err(`events.${i}.venue`)} wide>
                  <input value={ev.venue} onChange={(e) => setEvent(i, 'venue', e.target.value)} maxLength={160} placeholder="Venue / hotel / home" aria-invalid={err(`events.${i}.venue`) ? true : undefined} />
                </Field>
                <Field label="Venue address" wide><textarea rows={2} value={ev.address} onChange={(e) => setEvent(i, 'address', e.target.value)} maxLength={600} /></Field>
              </div>

              <div className="wd-coverage">
                <Stepper label="Photo cameras" hint="Photographers" value={ev.photoCameras} onChange={(v) => setEvent(i, 'photoCameras', v)} />
                <Stepper label="Video cameras" hint="Cinematographers" value={ev.videoCameras} onChange={(v) => setEvent(i, 'videoCameras', v)} />
                <Stepper label="TV / LED screens" hint="Live photo display" value={ev.screens} onChange={(v) => setEvent(i, 'screens', v)} />
                <label className="wd-toggle">
                  <input type="checkbox" checked={ev.drone} onChange={(e) => setEvent(i, 'drone', e.target.checked)} />
                  <span aria-hidden="true" />
                  <b>Drone</b>
                  <small>{ev.drone ? 'Yes, include drone' : 'No drone'}</small>
                </label>
              </div>
              <Field label="Anything special for this function?" wide><textarea rows={2} value={ev.notes} onChange={(e) => setEvent(i, 'notes', e.target.value)} maxLength={1000} placeholder="Entry, rituals, timings, dress code…" /></Field>
            </div>
          ))}

          <datalist id="wd-presets">{PRESETS.map((p) => <option key={p} value={p} />)}</datalist>
          <div className="wd-add">
            <span>Add a function:</span>
            {PRESETS.filter((p) => !used.has(p)).map((p) => <button type="button" key={p} className="wd-chip" onClick={() => addEvent(p)}>+ {p}</button>)}
            <button type="button" className="wd-chip" onClick={() => addEvent('')}>+ Other</button>
          </div>

          <p className="wd-totals">
            Total across {form.events.length} function{form.events.length === 1 ? '' : 's'}: <b>{totals.photo}</b> photo cameras · <b>{totals.video}</b> video cameras · <b>{totals.screens}</b> TV/LED screens · drone at <b>{totals.drone}</b>
          </p>
        </fieldset>

        <fieldset className="wd-card">
          <legend><span>05</span> Anything else</legend>
          <Field label="Notes for the studio" wide><textarea rows={3} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} maxLength={3000} placeholder="Album, pre-wedding shoot, special requests…" /></Field>
        </fieldset>

        {status.error && <p className="note note--error" role="alert">{status.error}</p>}
        <div className="wd__submit">
          <button className="btn btn--primary" disabled={status.state === 'sending'}>{status.state === 'sending' ? 'Sending…' : 'Submit details'}</button>
          <small className="muted">You can submit once. To change something afterwards, contact the studio.</small>
        </div>
      </form>
    </Shell>
  );
}
