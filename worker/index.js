import { EmailMessage } from "cloudflare:email";

function buildRaw(from, to, subject, body) {
  return [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset=utf-8`,
    ``,
    body,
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

    const fullBody = [
      `New quote request — phxjunk.org`,
      ``,
      `Name:   ${name}`,
      `Phone:  ${phone}`,
      `Email:  ${email}`,
      `Items:  ${items}`,
      `ZIP:    ${zip}`,
      `Date:   ${date}`,
    ].join("\r\n");

    const smsBody = `Quote: ${name} ${phone} | ${items} | ${zip}`.slice(0, 155);

    const FROM = "form@phxjunk.org";

    try {
      const msg = new EmailMessage(
        FROM,
        "pottspotts@gmail.com",
        buildRaw(FROM, "pottspotts@gmail.com", "New Quote – Valley Wide Junk Removal", fullBody)
      );
      await env.SEND_EMAIL.send(msg);
    } catch (e) {
      console.error("Email failed:", e.message);
    }

    try {
      const sms = new EmailMessage(
        FROM,
        "3192066405@vtext.com",
        buildRaw(FROM, "3192066405@vtext.com", "New Quote", smsBody)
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
