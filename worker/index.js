import { EmailMessage } from "cloudflare:email";

function buildRaw(from, to, subject, textBody, htmlBody) {
  const boundary = "----=_Part_boundary_001";
  return [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/plain; charset=utf-8`,
    ``,
    textBody,
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset=utf-8`,
    ``,
    htmlBody,
    ``,
    `--${boundary}--`,
  ].join("\r\n");
}

function buildHtml(name, phone, email, items, zip, date) {
  const phoneDigits = phone.replace(/\D/g, "");
  const phoneLink = phoneDigits ? `<a href="tel:+1${phoneDigits}" style="color:#ff8c2a;font-size:20px;font-weight:700;text-decoration:none;">${phone}</a>` : "—";

  const row = (label, value) => value
    ? `<tr>
        <td style="padding:10px 16px;color:#6b7280;font-size:13px;width:100px;vertical-align:top;white-space:nowrap;">${label}</td>
        <td style="padding:10px 16px;color:#1a2332;font-size:15px;font-weight:600;vertical-align:top;">${value}</td>
      </tr>`
    : "";

  return `<!DOCTYPE html>
<html>
<head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" style="max-width:520px;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:#1a2332;padding:24px 28px;">
            <p style="margin:0;color:#ff8c2a;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Valley Wide Junk Removal</p>
            <h1 style="margin:6px 0 0;color:#fff;font-size:22px;font-weight:800;">New Quote Request</h1>
          </td>
        </tr>

        <!-- Call-out phone -->
        <tr>
          <td style="background:#fff8f3;padding:20px 28px;border-bottom:1px solid #ffe8d1;">
            <p style="margin:0 0 4px;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Phone</p>
            ${phoneLink}
          </td>
        </tr>

        <!-- Fields -->
        <tr>
          <td style="padding:8px 12px 16px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
              ${row("Name", name)}
              ${row("Email", email ? `<a href="mailto:${email}" style="color:#ff8c2a;">${email}</a>` : "")}
              ${row("Items", items)}
              ${row("ZIP / City", zip)}
              ${row("Date", date)}
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f9fafb;padding:16px 28px;border-top:1px solid #e5e7eb;">
            <p style="margin:0;color:#9ca3af;font-size:12px;">Submitted via phxjunk.org &mdash; reply to this email or call the number above.</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function buildText(name, phone, email, items, zip, date) {
  return [
    `New quote request — phxjunk.org`,
    ``,
    `Name:   ${name}`,
    `Phone:  ${phone}`,
    `Email:  ${email}`,
    `Items:  ${items}`,
    `ZIP:    ${zip}`,
    `Date:   ${date}`,
  ].join("\r\n");
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "https://phxjunk.org",
          "Access-Control-Allow-Methods": "POST",
        },
      });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    let formData;
    try {
      formData = await request.formData();
    } catch {
      return new Response(JSON.stringify({ success: false }), { status: 400 });
    }

    const name  = formData.get("name")  || "";
    const phone = formData.get("phone") || "";
    const email = formData.get("email") || "";
    const items = formData.get("items") || "";
    const zip   = formData.get("zip")   || "";
    const date  = formData.get("date")  || "";

    if (!phone.trim()) {
      return new Response(JSON.stringify({ success: false, error: "Phone number is required." }), {
        status: 400,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "https://phxjunk.org" },
      });
    }

    const textBody = buildText(name, phone, email, items, zip, date);
    const htmlBody = buildHtml(name, phone, email, items, zip, date);
    const smsBody  = `Quote: ${name} ${phone} | ${items} | ${zip}`.slice(0, 155);

    const FROM = "form@phxjunk.org";

    try {
      const msg = new EmailMessage(
        FROM,
        "pottspotts@gmail.com",
        buildRaw(FROM, "pottspotts@gmail.com", "New Quote – Valley Wide Junk Removal", textBody, htmlBody)
      );
      await env.SEND_EMAIL.send(msg);
    } catch (e) {
      console.error("Email failed:", e.message);
    }

    try {
      const sms = new EmailMessage(
        FROM,
        "3192066405@vtext.com",
        buildRaw(FROM, "3192066405@vtext.com", "New Quote", smsBody, `<p>${smsBody}</p>`)
      );
      await env.SEND_EMAIL.send(sms);
    } catch (e) {
      console.error("SMS failed:", e.message);
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "https://phxjunk.org",
      },
    });
  },
};
