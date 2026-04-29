import nodemailer from "nodemailer";

import { absoluteUrl } from "@/lib/utils";

function getTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

function renderEmailTemplate(title: string, eyebrow: string, body: string, cta?: { href: string; label: string }) {
  const href = cta ? (cta.href.startsWith("http") ? cta.href : absoluteUrl(cta.href)) : null;

  return `
    <div style="background:#FDF6EC;padding:32px;font-family:Arial,sans-serif;color:#374151;">
      <div style="max-width:640px;margin:0 auto;background:#fffaf3;border-radius:24px;overflow:hidden;border:1px solid rgba(27,67,50,0.12);">
        <div style="padding:28px 32px;background:#1B4332;color:#FDF6EC;">
          <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;opacity:0.8;">${eyebrow}</p>
          <h1 style="margin:0;font-size:28px;line-height:1.2;">${title}</h1>
        </div>
        <div style="padding:32px;">
          <div style="font-size:16px;line-height:1.7;">${body}</div>
          ${
            cta
              ? `<p style="margin:28px 0 0;">
                <a href="${href}" style="display:inline-block;padding:14px 20px;border-radius:999px;background:#F59E0B;color:#1B4332;text-decoration:none;font-weight:700;">
                  ${cta.label}
                </a>
              </p>`
              : ""
          }
        </div>
      </div>
    </div>
  `;
}

export async function sendTripSyncEmail(params: {
  to: string;
  subject: string;
  title: string;
  eyebrow: string;
  body: string;
  cta?: { href: string; label: string };
}) {
  const transport = getTransport();

  if (!transport) {
    console.info("SMTP not configured. Skipping email:", params.subject);
    return;
  }

  await transport.sendMail({
    from: process.env.SMTP_FROM || "TripSync <hello@tripsync.local>",
    to: params.to,
    subject: params.subject,
    html: renderEmailTemplate(params.title, params.eyebrow, params.body, params.cta),
  });
}

export function submissionTrackerUrl(placeId: string) {
  return absoluteUrl(`/account/submissions?highlight=${placeId}`);
}
