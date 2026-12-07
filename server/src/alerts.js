/**
 * Studio alert emails for new enquiries and job applications.
 * Sent to NOTIFY_EMAIL (else EMAIL_FROM), see mailer.js. Never throws, never blocks the request.
 */
import { emailEnabled, sendEmail } from './mailer.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const filled = (rows) => rows.filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '').map(([k, v]) => [k, String(v).trim()]);
const isLink = (v) => /^https?:\/\/\S+$/i.test(v);

const siteUrl = () => (process.env.SITE_URL || String(process.env.CLIENT_ORIGIN || '').split(',')[0] || '').trim().replace(/\/$/, '');
const receivedAt = () => new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });

// Email-safe palette (inline styles + tables only: Gmail / Outlook / Apple Mail).
const C = { page: '#efe8dc', card: '#fffdf9', ink: '#1d1a17', muted: '#6f665d', line: '#eee6da', gold: '#a5843f', goldLt: '#d4b37a', dark: '#14110f', ivory: '#f7f0e4' };

/**
 * Builds the alert email. The client's name leads; `highlights` (row labels) become tags under it;
 * every filled row is listed below. `badge` = { label, color } marks the source (e.g. a campaign).
 */
function alertEmail(title, rows, { actions = [], note, badge, highlights = ['Event', 'Date', 'Location', 'Role'], preheader } = {}) {
  const r = filled(rows);
  const get = (k) => r.find(([key]) => key === k)?.[1];
  const who = get('Name') || get('Couple') || '';
  const tags = highlights.map(get).filter(Boolean);
  const when = receivedAt();
  const site = siteUrl();
  const logo = /^https:\/\//.test(site) ? `${site}/images/brand/logo.png` : '';

  const text = [
    title, `Received ${when} IST`, '',
    ...r.map(([k, v]) => `${k}: ${v}`),
    ...(actions.length ? ['', ...actions.map((a) => `${a.label}: ${a.href}`)] : []),
    ...(note ? ['', note] : []),
  ].join('\n');

  const cell = (v) => (isLink(v) ? `<a href="${esc(v)}" style="color:${C.gold};word-break:break-all">${esc(v)}</a>` : esc(v).replace(/\n/g, '<br>'));
  const btn = (a, i) => i === 0
    ? `<a href="${esc(a.href)}" style="display:inline-block;margin:0 8px 10px 0;padding:14px 22px;background:${C.gold};color:#ffffff;text-decoration:none;font:600 12px/1 Arial,Helvetica,sans-serif;letter-spacing:1.6px;text-transform:uppercase;border-radius:2px">${esc(a.label)}</a>`
    : `<a href="${esc(a.href)}" style="display:inline-block;margin:0 8px 10px 0;padding:13px 21px;border:1px solid ${C.ink};color:${C.ink};text-decoration:none;font:600 12px/1 Arial,Helvetica,sans-serif;letter-spacing:1.6px;text-transform:uppercase;border-radius:2px">${esc(a.label)}</a>`;

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${C.page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader || [who, ...tags].filter(Boolean).join(' · '))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${C.card};border:1px solid #e2d6c3">
  <tr><td style="height:3px;background:${C.gold};font-size:0;line-height:0">&nbsp;</td></tr>
  <tr><td style="background:${C.dark};padding:22px 28px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="vertical-align:middle">${logo
        ? `<img src="${esc(logo)}" alt="Guide Photo Studio" height="40" style="display:block;height:40px;border:0">`
        : `<span style="font:400 22px/1 Georgia,'Times New Roman',serif;color:${C.ivory};letter-spacing:.5px">Guide <i style="color:${C.goldLt}">Photo</i> Studio</span>`}</td>
      <td align="right" style="vertical-align:middle;font:600 10px/1.4 Arial,Helvetica,sans-serif;letter-spacing:2.4px;text-transform:uppercase;color:${C.goldLt}">Website alert</td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:30px 28px 8px;font-family:Arial,Helvetica,sans-serif;color:${C.ink}">
    ${badge ? `<span style="display:inline-block;margin:0 0 14px;padding:5px 12px;border-radius:99px;background:${esc(badge.color || C.gold)};color:#ffffff;font:700 11px/1 Arial,Helvetica,sans-serif;letter-spacing:1.2px;text-transform:uppercase">${esc(badge.label)}</span>` : ''}
    <p style="margin:0 0 4px;font:600 11px/1.4 Arial,Helvetica,sans-serif;letter-spacing:2.4px;text-transform:uppercase;color:${C.gold}">${esc(title)}</p>
    ${who ? `<h1 style="margin:0;font:400 32px/1.15 Georgia,'Times New Roman',serif;color:${C.ink}">${esc(who)}</h1>` : ''}
    <p style="margin:8px 0 0;font-size:13px;color:${C.muted}">Received ${esc(when)} IST</p>
    ${tags.length ? `<p style="margin:16px 0 0">${tags.map((t) => `<span style="display:inline-block;margin:0 6px 6px 0;padding:7px 12px;background:#f5efe4;border:1px solid #e6d8bf;color:${C.ink};font-size:13px;border-radius:2px">${esc(t)}</span>`).join('')}</p>` : ''}
  </td></tr>
  <tr><td style="padding:18px 28px 4px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5">
      ${r.map(([k, v], i) => `<tr style="background:${i % 2 ? C.card : '#faf6ef'}"><td style="padding:11px 14px;border-top:1px solid ${C.line};color:${C.muted};white-space:nowrap;vertical-align:top;width:120px;font-size:12px;letter-spacing:.6px;text-transform:uppercase">${esc(k)}</td><td style="padding:11px 14px;border-top:1px solid ${C.line};vertical-align:top;color:${C.ink}">${cell(v)}</td></tr>`).join('')}
    </table>
  </td></tr>
  ${actions.length ? `<tr><td style="padding:22px 28px 6px">${actions.map(btn).join('')}</td></tr>` : ''}
  ${note ? `<tr><td style="padding:8px 28px 0"><p style="margin:0;padding:12px 14px;background:#f5efe4;border-left:3px solid ${C.gold};font:13px/1.5 Arial,Helvetica,sans-serif;color:${C.muted}">${esc(note)}</p></td></tr>` : ''}
  <tr><td style="padding:26px 28px 28px;font:12px/1.6 Arial,Helvetica,sans-serif;color:#a39a8f;border-top:1px solid ${C.line}">
    Sent automatically by the Guide Photo Studio website. Reply to this email to answer the client directly when they left an email address.
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
  return { text, html };
}

/** Same HTML/text the studio receives, for previews and tests. */
export const renderAlert = alertEmail;

/**
 * @param {string} title     e.g. "New enquiry"
 * @param {Array<[string, any]>} rows  label/value pairs; empty values are skipped
 * @param {{ subject?: string, replyTo?: string, actions?: {label: string, href: string}[], note?: string,
 *           badge?: {label: string, color?: string}, highlights?: string[], preheader?: string }} opts
 */
export function studioAlert(title, rows, opts = {}) {
  if (!emailEnabled()) return;
  const { text, html } = alertEmail(title, rows, opts);
  sendEmail({ subject: opts.subject || title, replyTo: opts.replyTo || undefined, text, html })
    .catch((e) => console.error(`Studio alert email failed (${title}):`, e.message));
}
