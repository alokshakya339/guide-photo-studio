/**
 * Studio alert emails for new enquiries and job applications.
 * Sent to NOTIFY_EMAIL (else EMAIL_FROM), see mailer.js. Never throws, never blocks the request.
 */
import { emailEnabled, sendEmail } from './mailer.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const filled = (rows) => rows.filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '').map(([k, v]) => [k, String(v).trim()]);
const isLink = (v) => /^https?:\/\/\S+$/i.test(v);

function alertEmail(title, rows, { actions = [], note } = {}) {
  const r = filled(rows);
  const text = [title, '', ...r.map(([k, v]) => `${k}: ${v}`), ...actions.map((a) => `${a.label}: ${a.href}`), ...(note ? ['', note] : [])].join('\n');
  const cell = (v) => (isLink(v) ? `<a href="${esc(v)}" style="color:#a5843f">${esc(v)}</a>` : esc(v).replace(/\n/g, '<br>'));
  const html = `<div style="max-width:560px;margin:0 auto;font-family:Arial,Helvetica,sans-serif;color:#1d1a17">
  <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#a5843f">Guide Photo Studio · website alert</p>
  <h2 style="margin:0 0 18px;font:400 26px/1.2 Georgia,serif">${esc(title)}</h2>
  <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px">
    ${r.map(([k, v]) => `<tr><td style="padding:9px 12px 9px 0;border-top:1px solid #eee6da;color:#6f665d;white-space:nowrap;vertical-align:top;width:110px">${esc(k)}</td><td style="padding:9px 0;border-top:1px solid #eee6da;vertical-align:top">${cell(v)}</td></tr>`).join('')}
  </table>
  ${actions.length ? `<p style="margin:24px 0 0">${actions.map((a) => `<a href="${esc(a.href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 20px;background:#1d1a17;color:#f7f3ec;text-decoration:none;font-size:12px;letter-spacing:1.5px;text-transform:uppercase">${esc(a.label)}</a>`).join('')}</p>` : ''}
  ${note ? `<p style="margin:18px 0 0;font-size:13px;color:#6f665d">${esc(note)}</p>` : ''}
</div>`;
  return { text, html };
}

/**
 * @param {string} title     e.g. "New enquiry"
 * @param {Array<[string, any]>} rows  label/value pairs; empty values are skipped
 * @param {{ subject?: string, replyTo?: string, actions?: {label: string, href: string}[], note?: string }} opts
 */
export function studioAlert(title, rows, opts = {}) {
  if (!emailEnabled()) return;
  const { text, html } = alertEmail(title, rows, opts);
  sendEmail({ subject: opts.subject || title, replyTo: opts.replyTo || undefined, text, html })
    .catch((e) => console.error(`Studio alert email failed (${title}):`, e.message));
}
