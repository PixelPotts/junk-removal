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

export async function onRequestPost(context) {
  const { env, request } = context;

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return new Response(JSON.stringify({ success: false, error: "bad form data" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const name  = formData.get("name")  || "";
  const phone = formData.get("phone") || "";
  const email = formData.get("email") || "";
  const items = formData.get("items") || "";
  const zip   = formData.get("zip")   || "";
  const date  = formData.get("date")  || "";

  const fullBody = [
    `New quote request from phxjunk.org`,
    ``,
    `Name:    ${name}`,
    `Phone:   ${phone}`,
    `Email:   ${email}`,
    `Items:   ${items}`,
    `ZIP:     ${zip}`,
    `Date:    ${date}`,
  ].join("\r\n");

  // Short version for SMS (160 char limit)
  const smsBody = `Quote: ${name} ${phone} | ${items} | ${zip}`.slice(0, 155);

  const FROM = "form@phxjunk.org";

  try {
    // Send full email
    const emailMsg = new EmailMessage(FROM, "pottspotts@gmail.com",
      buildRaw(FROM, "pottspotts@gmail.com", "New Quote – Valley Wide Junk Removal", fullBody));
    await env.SEND_EMAIL.send(emailMsg);
  } catch (e) {
    console.error("Email send failed:", e.message);
  }

  try {
    // Send SMS via Verizon gateway
    const smsMsg = new EmailMessage(FROM, "3192066405@vtext.com",
      buildRaw(FROM, "3192066405@vtext.com", "New Quote", smsBody));
    await env.SEND_EMAIL.send(smsMsg);
  } catch (e) {
    console.error("SMS send failed:", e.message);
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json" },
  });
}
