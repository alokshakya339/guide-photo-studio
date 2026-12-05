import { Fragment, useCallback, useEffect, useState } from 'react';
import { useToast } from '../components/Toast.jsx';
import { useDialog } from '../components/Dialog.jsx';
import Select from '../components/Select.jsx';

/** Admin → Wedding details: one-time links clients use to send bride/groom, family and per-function coverage. */
const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const fmtDay = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const fmtTime = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');
const waDigits = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 10 ? `91${d}` : d; };
const EMPTY = { label: '', clientName: '', clientPhone: '', validDays: '30' };
const VALIDITY = [
  { value: '7', label: '7 days' }, { value: '14', label: '14 days' }, { value: '30', label: '30 days', hint: 'Recommended' },
  { value: '60', label: '60 days' }, { value: '0', label: 'No expiry' },
];
const STATE = { open: 'Waiting', submitted: 'Submitted', expired: 'Expired', cancelled: 'Cancelled' };

const inviteText = (f) => [
  `Hello${f.clientName ? ` ${f.clientName.split(/[ &]/)[0]}` : ''}! 🙏`,
  '',
  'Please fill in your wedding details for Guide Photo Studio: bride & groom, family, addresses, and each function with the cameras, drone and TV screens you need.',
  '',
  f.url,
  '',
  `It takes about 5 minutes and can be submitted once.${f.expiresAt ? ` The link is valid until ${fmt(f.expiresAt)}.` : ''}`,
].join('\n');

function Person({ title, p }) {
  if (!p) return null;
  return (
    <div className="bfa__block">
      <h4>{title}</h4>
      <p><b>{p.name}</b>{p.phone && <> · <a href={`tel:${p.phone}`}>{p.phone}</a></>}</p>
      {(p.father || p.mother) && <p className="muted">{p.father && <>Father: {p.father}</>}{p.father && p.mother && ' · '}{p.mother && <>Mother: {p.mother}</>}</p>}
      {p.address && <p className="bfa__addr">{p.address}</p>}
    </div>
  );
}

function Details({ d }) {
  const t = d.events.reduce((s, e) => ({ photo: s.photo + e.photoCameras, video: s.video + e.videoCameras, drone: s.drone + (e.drone ? 1 : 0), screens: s.screens + e.screens }), { photo: 0, video: 0, drone: 0, screens: 0 });
  return (
    <div className="bfa__details">
      <div className="bfa__cols">
        <Person title="Bride" p={d.bride} />
        <Person title="Groom" p={d.groom} />
        <div className="bfa__block">
          <h4>Main contact</h4>
          <p><b>{d.contact.name}</b>{d.contact.relation && <span className="muted"> ({d.contact.relation})</span>}</p>
          <p><a href={`tel:${d.contact.phone}`}>{d.contact.phone}</a>{d.contact.altPhone && <> · <a href={`tel:${d.contact.altPhone}`}>{d.contact.altPhone}</a></>}</p>
          {d.contact.email && <p><a href={`mailto:${d.contact.email}`}>{d.contact.email}</a></p>}
          <p><a className="link-btn" href={`https://wa.me/${waDigits(d.contact.phone)}`} target="_blank" rel="noreferrer">WhatsApp {d.contact.name.split(' ')[0]}</a></p>
        </div>
      </div>
      <div className="table-wrap">
        <table className="table bfa__events">
          <thead><tr><th>Function</th><th>Date &amp; time</th><th>Venue</th><th>Photo</th><th>Video</th><th>Drone</th><th>TV/LED</th></tr></thead>
          <tbody>
            {d.events.map((e, i) => (
              <tr key={i}>
                <td><b>{e.name}</b>{e.guests && <><br /><small className="muted">{e.guests} guests</small></>}</td>
                <td>{fmtDay(e.date)}{e.time && <><br /><small className="muted">{e.time}</small></>}</td>
                <td>{e.venue}{e.address && <><br /><small className="muted">{e.address}</small></>}{e.notes && <><br /><small>📝 {e.notes}</small></>}</td>
                <td className="bfa__num">{e.photoCameras}</td>
                <td className="bfa__num">{e.videoCameras}</td>
                <td className="bfa__num">{e.drone ? '✓' : '—'}</td>
                <td className="bfa__num">{e.screens}</td>
              </tr>
            ))}
            <tr className="bfa__total"><td colSpan={3}>Total</td><td className="bfa__num">{t.photo}</td><td className="bfa__num">{t.video}</td><td className="bfa__num">{t.drone}</td><td className="bfa__num">{t.screens}</td></tr>
          </tbody>
        </table>
      </div>
      {d.notes && <div className="bfa__block"><h4>Notes</h4><p className="bfa__addr">{d.notes}</p></div>}
    </div>
  );
}

/** Open a clean A4 sheet of the submitted details and the browser's print dialog (also "Save as PDF"). */
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function printDetails(f) {
  const d = f.details;
  const t = d.events.reduce((s, e) => ({ photo: s.photo + e.photoCameras, video: s.video + e.videoCameras, drone: s.drone + (e.drone ? 1 : 0), screens: s.screens + e.screens }), { photo: 0, video: 0, drone: 0, screens: 0 });
  const person = (title, p) => `<div class="box"><h3>${title}</h3><p class="big">${esc(p.name)}</p>
    ${p.father ? `<p><span>Father</span>${esc(p.father)}</p>` : ''}${p.mother ? `<p><span>Mother</span>${esc(p.mother)}</p>` : ''}
    ${p.phone ? `<p><span>Phone</span>${esc(p.phone)}</p>` : ''}${p.address ? `<p><span>Address</span>${esc(p.address)}</p>` : ''}</div>`;
  const c = d.contact;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Wedding details · ${esc(d.bride.name)} &amp; ${esc(d.groom.name)}</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 11pt/1.45 Georgia, 'Times New Roman', serif; color: #1d1a17; }
  header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #1d1a17; padding-bottom: 8px; margin-bottom: 14px; }
  header h1 { margin: 0; font-size: 20pt; font-weight: 400; }
  header .meta { text-align: right; font: 9pt/1.4 Arial, sans-serif; color: #6f665d; }
  .kicker { font: 8pt/1 Arial, sans-serif; letter-spacing: 2px; text-transform: uppercase; color: #a5843f; margin: 0 0 4px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 14px; }
  .box { border: 1px solid #d8cfc2; padding: 10px 12px; break-inside: avoid; }
  .box h3 { margin: 0 0 6px; font: 700 8pt/1 Arial, sans-serif; letter-spacing: 1.5px; text-transform: uppercase; color: #a5843f; }
  .box p { margin: 0 0 3px; font-size: 10pt; }
  .box p { display: flex; gap: 8px; }
  .box p span { flex: none; width: 56px; padding-top: 1px; font: 8.5pt Arial, sans-serif; color: #6f665d; }
  .box .big { font-size: 13pt; margin-bottom: 6px; }
  table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
  th { text-align: left; font: 700 7.5pt Arial, sans-serif; letter-spacing: 1px; text-transform: uppercase; color: #6f665d; border-bottom: 1.5px solid #1d1a17; padding: 6px 5px; }
  td { border-bottom: 1px solid #e4ddd2; padding: 7px 5px; vertical-align: top; }
  tr { break-inside: avoid; }
  .n { text-align: center; font: 700 11pt Arial, sans-serif; width: 58px; }
  th.n { font: 700 7.5pt/1.25 Arial, sans-serif; letter-spacing: 1px; }
  .sub { display: block; font: 8.5pt Arial, sans-serif; color: #6f665d; }
  .total td { border-top: 1.5px solid #1d1a17; border-bottom: 0; font-weight: 700; }
  h2 { font: 400 14pt Georgia, serif; margin: 16px 0 8px; }
  .notes { border: 1px solid #d8cfc2; padding: 10px 12px; white-space: pre-line; font-size: 10pt; }
  .blank { height: 70px; border: 1px dashed #c9bfb1; }
  footer { margin-top: 16px; font: 8pt Arial, sans-serif; color: #8a8178; text-align: center; }
</style></head><body>
<header>
  <div><p class="kicker">Guide Photo Studio · Wedding details</p><h1>${esc(d.bride.name)} &amp; ${esc(d.groom.name)}</h1></div>
  <div class="meta">${esc(f.label)}<br>Received ${esc(fmtTime(f.submittedAt))}${f.submitCount > 1 ? ' (updated)' : ''}</div>
</header>
<div class="grid">
  ${person('Bride', d.bride)}
  ${person('Groom', d.groom)}
  <div class="box"><h3>Main contact</h3><p class="big">${esc(c.name)}</p>${c.relation ? `<p><span>Relation</span>${esc(c.relation)}</p>` : ''}
    <p><span>Phone</span>${esc(c.phone)}</p>${c.altPhone ? `<p><span>Alt.</span>${esc(c.altPhone)}</p>` : ''}${c.email ? `<p><span>Email</span>${esc(c.email)}</p>` : ''}</div>
</div>
<h2>Functions &amp; coverage</h2>
<table>
  <thead><tr><th>Function</th><th>Date &amp; time</th><th>Venue</th><th class="n">Photo cams</th><th class="n">Video cams</th><th class="n">Drone</th><th class="n">TV / LED</th></tr></thead>
  <tbody>
    ${d.events.map((e) => `<tr><td><b>${esc(e.name)}</b>${e.guests ? `<span class="sub">${esc(e.guests)} guests</span>` : ''}</td>
      <td>${esc(fmtDay(e.date))}${e.time ? `<span class="sub">${esc(e.time)}</span>` : ''}</td>
      <td>${esc(e.venue)}${e.address ? `<span class="sub">${esc(e.address)}</span>` : ''}${e.notes ? `<span class="sub">Note: ${esc(e.notes)}</span>` : ''}</td>
      <td class="n">${e.photoCameras}</td><td class="n">${e.videoCameras}</td><td class="n">${e.drone ? 'Yes' : '—'}</td><td class="n">${e.screens}</td></tr>`).join('')}
    <tr class="total"><td colspan="3">Total (${d.events.length} function${d.events.length === 1 ? '' : 's'})</td><td class="n">${t.photo}</td><td class="n">${t.video}</td><td class="n">${t.drone}</td><td class="n">${t.screens}</td></tr>
  </tbody>
</table>
${d.notes ? `<h2>Client notes</h2><div class="notes">${esc(d.notes)}</div>` : ''}
<h2>Studio notes</h2><div class="blank"></div>
<footer>Guide Photo Studio · printed ${esc(fmtTime(new Date()))}</footer>
<script>window.onload = () => { window.focus(); window.print(); };</script>
</body></html>`;
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.open(); w.document.write(html); w.document.close();
  return true;
}

export default function BookingFormsAdmin({ call }) {
  const toast = useToast();
  const dialog = useDialog();
  const [list, setList] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [creating, setCreating] = useState(false);
  const [errs, setErrs] = useState({});
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(null);

  const load = useCallback(() => call('/admin/booking-forms').then(setList).catch((e) => setMsg(e.message)), [call]);
  useEffect(() => { load(); }, [load]);
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrs((x) => ({ ...x, [k]: '' })); };

  const copy = async (text, what) => { try { await navigator.clipboard.writeText(text); toast({ title: 'Copied', message: what }); } catch { /* ignore */ } };
  const waHref = (f) => `https://wa.me/${f.clientPhone ? waDigits(f.clientPhone) : ''}?text=${encodeURIComponent(inviteText(f))}`;

  async function create(e) {
    e.preventDefault(); setMsg(''); setErrs({});
    try {
      const f = await call('/admin/booking-forms', { method: 'POST', body: form });
      toast({ title: 'Link created', message: f.label });
      setForm(EMPTY); setCreating(false); setOpen(f._id); load();
      copy(f.url, 'The link is on your clipboard. Paste it to the client, or use “Send on WhatsApp”.');
    } catch (err) { setErrs(err.data?.fields || {}); setMsg(err.message); }
  }
  async function act(f, action) {
    const asks = {
      reopen: { title: `Reopen the form for ${f.label}?`, message: 'The client can open the same link again, see their earlier answers and submit once more. You’ll get the updated details by email.', confirmLabel: 'Reopen' },
      cancel: { title: `Cancel the link for ${f.label}?`, message: 'The client will see “This link is no longer active”. You can restore it later.', confirmLabel: 'Cancel link', cancelLabel: 'Keep it', tone: 'danger' },
    };
    if (asks[action] && !(await dialog.confirm(asks[action]))) return;
    try { await call(`/admin/booking-forms/${f._id}`, { method: 'PATCH', body: { action } }); load(); } catch (e) { setMsg(e.message); }
  }
  async function remove(f) {
    if (!(await dialog.confirm({ title: `Delete ${f.label}?`, message: `The link stops working${f.details?.bride ? ' and the submitted details are deleted' : ''}. This can’t be undone.`, tone: 'danger', confirmLabel: 'Delete' }))) return;
    await call(`/admin/booking-forms/${f._id}`, { method: 'DELETE' }).catch((e) => setMsg(e.message));
    if (open === f._id) setOpen(null);
    load();
  }

  const waiting = (list || []).filter((f) => f.state === 'open').length;
  const received = (list || []).filter((f) => f.state === 'submitted').length;

  return (
    <div className="gca bfa">
      <h2>Wedding details</h2>
      <p className="muted small">Create a private link for a client. They fill in bride &amp; groom, parents, addresses, a main contact, and every function with the photo cameras, video cameras, drone and TV/LED screens it needs. Each link can be submitted once; you get an email when it arrives.</p>

      <div className="gca__bar">
        <p className="muted">{list ? `${received} received · ${waiting} waiting` : ''}</p>
        <button className="btn btn--primary btn--sm" onClick={() => setCreating((c) => !c)}>{creating ? 'Close' : '+ New link'}</button>
      </div>
      {msg && <p className="note note--error">{msg}</p>}

      {creating && (
        <form className="panel gca__form" onSubmit={create} noValidate>
          <div className="gca__grid">
            <label className="form-field"><span>Client name</span>
              <input value={form.clientName} onChange={set('clientName')} maxLength={120} placeholder="Riya & Karan" aria-invalid={errs.label ? true : undefined} />
              {errs.label && <small className="form__err">{errs.label}</small>}
            </label>
            <label className="form-field"><span>Client WhatsApp</span>
              <input value={form.clientPhone} onChange={set('clientPhone')} inputMode="tel" maxLength={20} placeholder="98765 43210" aria-invalid={errs.clientPhone ? true : undefined} />
              {errs.clientPhone && <small className="form__err">{errs.clientPhone}</small>}
            </label>
            <label className="form-field"><span>Your label (optional)</span>
              <input value={form.label} onChange={set('label')} maxLength={120} placeholder="Riya & Karan · Feb 2027 · Jaipur" />
            </label>
            <div className="form-field"><span>Link valid for</span>
              <Select
                value={form.validDays}
                onChange={(v) => setForm((f) => ({ ...f, validDays: v }))}
                options={VALIDITY}
                ariaLabel="Link valid for"
              />
            </div>
          </div>
          <button className="btn btn--primary btn--sm">Create link</button>
        </form>
      )}

      {!list ? <p className="muted">Loading…</p> : list.length === 0 ? (
        <p className="note">No links yet. Create one after a booking is confirmed and send it to the client.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Status</th><th>Client</th><th>Created</th><th>Received</th><th /></tr></thead>
            <tbody>
              {list.map((f) => (
                <Fragment key={f._id}>
                  <tr className={open === f._id ? 'is-open' : ''}>
                    <td><span className={`gca__badge bfa__badge is-${f.state}`}>{STATE[f.state]}</span></td>
                    <td>
                      <b>{f.label}</b>
                      {f.clientPhone && <><br /><small className="muted">{f.clientPhone}</small></>}
                      {f.state === 'open' && <><br /><small className="muted">{f.openedAt ? `Opened ${fmtTime(f.openedAt)}` : 'Not opened yet'}{f.expiresAt ? ` · valid until ${fmt(f.expiresAt)}` : ''}</small></>}
                    </td>
                    <td>{fmt(f.createdAt)}</td>
                    <td>{f.submittedAt ? <>{fmtTime(f.submittedAt)}{f.submitCount > 1 && <><br /><small className="muted">updated ×{f.submitCount - 1}</small></>}</> : '—'}</td>
                    <td className="bfa__actcell"><div className="gca__actions">
                      {f.details?.bride && <button className="link-btn" onClick={() => setOpen(open === f._id ? null : f._id)}>{open === f._id ? 'Hide details' : 'View details'}</button>}
                      {f.details?.bride && <button className="link-btn" onClick={() => { if (!printDetails(f)) toast({ title: 'Pop-up blocked', message: 'Allow pop-ups for this site to print.' }); }}>Print</button>}
                      {f.state === 'open' && <>
                        <a className="link-btn" href={waHref(f)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
                        <button className="link-btn" onClick={() => copy(f.url, 'Link copied.')}>Copy link</button>
                        <button className="link-btn" onClick={() => copy(inviteText(f), 'Message with the link copied.')}>Copy message</button>
                        <button className="link-btn" onClick={() => act(f, 'cancel')}>Cancel</button>
                      </>}
                      {f.state === 'submitted' && <button className="link-btn" onClick={() => act(f, 'reopen')}>Reopen</button>}
                      {(f.state === 'expired' || f.state === 'cancelled') && <button className="link-btn" onClick={() => act(f, 'restore')}>Restore link</button>}
                      <button className="link-btn" onClick={() => remove(f)}>Delete</button>
                    </div></td>
                  </tr>
                  {open === f._id && f.details?.bride && (
                    <tr className="bfa__row"><td colSpan={5}><Details d={f.details} /></td></tr>
                  )}
                  {open === f._id && !f.details?.bride && f.state === 'open' && (
                    <tr className="bfa__row"><td colSpan={5}>
                      <div className="bfa__link">
                        <code>{f.url}</code>
                        <button className="btn btn--ghost btn--sm" onClick={() => copy(f.url, 'Link copied.')}>Copy link</button>
                        <a className="btn btn--primary btn--sm" href={waHref(f)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
                      </div>
                    </td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
