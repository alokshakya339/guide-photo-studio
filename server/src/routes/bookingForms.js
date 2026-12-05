/**
 * One-time wedding-details links.
 *  Admin:  create a private link per client, see what they sent, reopen / cancel / delete.
 *  Public: GET  /api/booking-forms/:token  → is the link usable (and earlier answers when reopened)
 *          POST /api/booking-forms/:token  → submit once; the link then locks.
 */
import crypto from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { BookingForm } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { studioAlert } from '../alerts.js';

const TOKEN_RX = /^[a-f0-9]{32}$/;
const newToken = () => crypto.randomBytes(16).toString('hex');
const siteUrl = () => (process.env.SITE_URL || String(process.env.CLIENT_ORIGIN || '').split(',')[0] || 'http://localhost:5173').trim().replace(/\/$/, '');
export const bookingFormUrl = (token) => `${siteUrl()}/wedding-details/${token}`;

const clean = (v, max) => String(v ?? '').replace(/\s+\n/g, '\n').trim().slice(0, max);
const count = (v) => Math.max(0, Math.min(50, Math.round(Number(v) || 0)));
const PHONE_RX = /^[+\d][\d\s-]{7,18}$/;
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '');

function linkState(f) {
  if (f.status === 'cancelled') return 'cancelled';
  if (f.status === 'submitted') return 'submitted';
  if (f.expiresAt && f.expiresAt < new Date()) return 'expired';
  return 'open';
}

/** Validate and normalise what the client sent. Returns { details, errors }. */
function parseDetails(body = {}) {
  const errors = {};
  const person = (p = {}, key) => {
    const out = { name: clean(p.name, 120), father: clean(p.father, 120), mother: clean(p.mother, 120), phone: clean(p.phone, 30), address: clean(p.address, 600) };
    if (out.name.length < 2) errors[`${key}.name`] = 'Please enter the name';
    if (out.phone && !PHONE_RX.test(out.phone)) errors[`${key}.phone`] = 'Please enter a valid phone number';
    return out;
  };
  const bride = person(body.bride, 'bride');
  const groom = person(body.groom, 'groom');

  const c = body.contact || {};
  const contact = { name: clean(c.name, 120), relation: clean(c.relation, 60), phone: clean(c.phone, 30), altPhone: clean(c.altPhone, 30), email: clean(c.email, 160).toLowerCase() };
  if (contact.name.length < 2) errors['contact.name'] = 'Who should we coordinate with?';
  if (!PHONE_RX.test(contact.phone)) errors['contact.phone'] = 'Please enter a valid phone number';
  if (contact.altPhone && !PHONE_RX.test(contact.altPhone)) errors['contact.altPhone'] = 'Please enter a valid phone number';
  if (contact.email && !/^\S+@\S+\.\S+$/.test(contact.email)) errors['contact.email'] = 'Please enter a valid email';

  const rawEvents = Array.isArray(body.events) ? body.events.slice(0, 15) : [];
  const events = rawEvents.map((e = {}, i) => {
    const ev = {
      name: clean(e.name, 60), time: clean(e.time, 40), venue: clean(e.venue, 160), address: clean(e.address, 600), guests: clean(e.guests, 20),
      photoCameras: count(e.photoCameras), videoCameras: count(e.videoCameras), drone: Boolean(e.drone), screens: count(e.screens), notes: clean(e.notes, 1000),
    };
    if (!ev.name) errors[`events.${i}.name`] = 'Name this function (e.g. Haldi, Wedding)';
    if (!e.date || Number.isNaN(Date.parse(e.date))) errors[`events.${i}.date`] = 'Choose the date';
    else ev.date = new Date(e.date);
    if (!ev.venue) errors[`events.${i}.venue`] = 'Where is it?';
    return ev;
  });
  if (!events.length) errors.events = 'Add at least one function';

  return { details: { bride, groom, contact, events, notes: clean(body.notes, 3000) }, errors };
}

/** Email the studio a full summary. */
function alertStudio(f) {
  const d = f.details;
  const person = (p) => [p.name, p.father && `Father: ${p.father}`, p.mother && `Mother: ${p.mother}`, p.phone && `Phone: ${p.phone}`, p.address && `Address: ${p.address}`].filter(Boolean).join('\n');
  const eventLines = d.events.map((e, i) => [
    `${i + 1}. ${e.name}: ${fmtDate(e.date)}${e.time ? `, ${e.time}` : ''}`,
    `   ${e.venue}${e.address ? `, ${e.address}` : ''}`,
    `   Photo cameras: ${e.photoCameras} · Video cameras: ${e.videoCameras} · Drone: ${e.drone ? 'Yes' : 'No'} · TV/LED screens: ${e.screens}${e.guests ? ` · Guests: ${e.guests}` : ''}`,
    e.notes ? `   Note: ${e.notes}` : '',
  ].filter(Boolean).join('\n')).join('\n\n');
  const couple = `${d.bride.name} & ${d.groom.name}`;
  studioAlert(`Wedding details received: ${couple}`, [
    ['Link', f.label],
    ['Bride', person(d.bride)],
    ['Groom', person(d.groom)],
    ['Contact', [d.contact.name, d.contact.relation && `(${d.contact.relation})`, d.contact.phone, d.contact.altPhone, d.contact.email].filter(Boolean).join(' · ')],
    ['Functions', eventLines],
    ['Notes', d.notes],
  ], {
    subject: `Wedding details received: ${couple}${f.submitCount > 1 ? ' (updated)' : ''}`,
    replyTo: d.contact.email || undefined,
    note: 'Saved in Admin → Wedding details.',
  });
}

/* ===================== Public ===================== */
export const publicBookingFormRoutes = Router();
const readLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false });
const submitLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Please try again in a few minutes.' } });

publicBookingFormRoutes.get('/:token', readLimiter, async (req, res) => {
  const { token } = req.params;
  if (!TOKEN_RX.test(token)) return res.status(404).json({ error: 'This link is not valid.' });
  const f = await BookingForm.findOne({ token });
  if (!f) return res.status(404).json({ error: 'This link is not valid.' });
  if (!f.openedAt) { f.openedAt = new Date(); await f.save(); }
  const state = linkState(f);
  // A reopened link shows the earlier answers so the client only changes what's needed.
  res.json({ state, clientName: f.clientName || '', details: state === 'open' && f.details?.bride ? f.details : null, submittedAt: f.submittedAt || null });
});

publicBookingFormRoutes.post('/:token', submitLimiter, async (req, res) => {
  const { token } = req.params;
  if (!TOKEN_RX.test(token)) return res.status(404).json({ error: 'This link is not valid.' });
  if (req.body?.website) return res.json({ ok: true }); // honeypot

  const { details, errors } = parseDetails(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please fill in the highlighted fields', errors });

  // Atomic: only a pending, unexpired link can be submitted, so a second submit can never overwrite the first.
  const now = new Date();
  const f = await BookingForm.findOneAndUpdate(
    { token, status: 'pending', $or: [{ expiresAt: null }, { expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }] },
    { $set: { details, status: 'submitted', submittedAt: now }, $inc: { submitCount: 1 } },
    { new: true, runValidators: true }
  );
  if (!f) {
    const existing = await BookingForm.findOne({ token }).lean();
    if (!existing) return res.status(404).json({ error: 'This link is not valid.' });
    const state = linkState(existing);
    const msg = { submitted: 'These details have already been submitted. Please contact the studio to make changes.', expired: 'This link has expired. Please ask the studio for a new one.', cancelled: 'This link is no longer active. Please contact the studio.' }[state];
    return res.status(409).json({ error: msg || 'This link can no longer be used.', state });
  }
  res.json({ ok: true });
  alertStudio(f);
});

/* ===================== Admin ===================== */
export const adminBookingFormRoutes = Router();
adminBookingFormRoutes.use(requireAdmin);

const adminView = (f) => ({ ...f, url: bookingFormUrl(f.token), state: linkState(f) });

adminBookingFormRoutes.get('/', async (_req, res) => {
  const list = await BookingForm.find().sort('-createdAt').limit(500).lean();
  res.json(list.map(adminView));
});

adminBookingFormRoutes.post('/', async (req, res) => {
  const { label, clientName, clientPhone, validDays } = req.body || {};
  const fields = {};
  if (!clean(label, 120) && !clean(clientName, 120)) fields.label = 'Add a label or the client’s name so you can find it later';
  if (clientPhone && !PHONE_RX.test(String(clientPhone).trim())) fields.clientPhone = 'Please enter a valid phone number';
  if (Object.keys(fields).length) return res.status(400).json({ error: 'Please fix the highlighted fields', fields });
  const days = Math.max(0, Math.min(365, Number(validDays) || 0));
  const f = await BookingForm.create({
    token: newToken(),
    label: clean(label, 120) || clean(clientName, 120),
    clientName: clean(clientName, 120),
    clientPhone: clean(clientPhone, 30),
    expiresAt: days ? new Date(Date.now() + days * 86400000) : undefined,
  });
  res.status(201).json(adminView(f.toObject()));
});

adminBookingFormRoutes.patch('/:id', async (req, res) => {
  const f = await BookingForm.findById(req.params.id);
  if (!f) return res.status(404).json({ error: 'Not found' });
  const { action, validDays } = req.body || {};
  if (action === 'reopen' || action === 'restore') {
    f.status = 'pending';
    const days = Math.max(1, Math.min(365, Number(validDays) || 14));
    if (!f.expiresAt || f.expiresAt < new Date()) f.expiresAt = new Date(Date.now() + days * 86400000);
  } else if (action === 'cancel') {
    f.status = 'cancelled';
  } else if (action === 'extend') {
    f.expiresAt = new Date(Math.max(Date.now(), f.expiresAt?.getTime() || 0) + Math.max(1, Math.min(365, Number(validDays) || 14)) * 86400000);
  } else {
    return res.status(400).json({ error: 'Unknown action' });
  }
  await f.save();
  res.json(adminView(f.toObject()));
});

adminBookingFormRoutes.delete('/:id', async (req, res) => {
  await BookingForm.findByIdAndDelete(req.params.id);
  res.status(204).end();
});
