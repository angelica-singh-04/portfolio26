// Emails a doodle from the about page to you, with the PNG attached.
// Needs one secret setting, RESEND_API_KEY, from a free resend.com account made
// with the address below (without a domain of your own, Resend only delivers to
// the account's own address). Put it in Vercel's project settings for the real
// site, and in a file called .env.local for `npm run dev`. Never commit it.
const SEND_TO = "letsmailangel@gmail.com";

const MAX_BYTES = 4 * 1024 * 1024;
const PNG_START = "89504e470d0a1a0a";
const answer = (ok, status) => Response.json({ ok }, { status });

export async function POST(request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("Doodles can't be emailed yet: RESEND_API_KEY is not set.");
    return answer(false, 503);
  }

  // Only from this website's own page.
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host")) {
    return answer(false, 403);
  }
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return answer(false, 413);

  const picture = Buffer.from(await request.arrayBuffer());
  if (picture.length > MAX_BYTES) return answer(false, 413);
  if (picture.subarray(0, 8).toString("hex") !== PNG_START) return answer(false, 415);

  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Portfolio doodles <onboarding@resend.dev>",
        to: [SEND_TO],
        subject: "Someone sent you a doodle",
        text: "A visitor drew this on your about page. The doodle is attached.",
        attachments: [{ filename: "doodle.png", content: picture.toString("base64") }],
      }),
    });
    if (!sent.ok) console.error("Resend refused the doodle:", sent.status, await sent.text());
    return answer(sent.ok, sent.ok ? 200 : 502);
  } catch (error) {
    console.error("The doodle could not be sent:", error);
    return answer(false, 502);
  }
}
