export async function onRequestPost(context) {
  try {
    const formData = await context.request.formData();

    const response = await fetch('https://formsubmit.co/ajax/pottspotts@gmail.com', {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: formData,
    });

    const text = await response.text();

    return new Response(text, {
      status: response.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
