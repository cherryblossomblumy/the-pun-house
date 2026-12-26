import { Resend } from "resend";
import { escapeHtml } from "@/lib/escape";
import { PUNS } from "@/lib/puns";

export { PUNS };

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "https://thepunhouse.com").replace(/\/$/, "");
const from = "The Pun House <orders@thepunhouse.com>";
const replyTo = "ruby@thepunhouse.com";

function layout(heading: string, lines: string[], unsubscribe: string) {
  const address = process.env.PUN_MAILING_ADDRESS?.trim();
  const html = `<div style="background:#fff7ec;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#24182f">
<div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:24px;padding:32px;text-align:center">
<p style="margin:0 0 20px;font-weight:bold;color:#7b3fa0">The Pun House</p>
<h1 style="margin:0 0 16px;font-size:28px;line-height:1.25">${escapeHtml(heading)}</h1>
${lines.map((l) => `<p style="margin:0 0 12px;font-size:16px;line-height:1.6">${escapeHtml(l)}</p>`).join("")}
<p style="margin:24px 0 0"><a href="${site()}/shop" style="display:inline-block;background:#24182f;color:#ffffff;text-decoration:none;border-radius:999px;padding:14px 28px;font-weight:bold">See the cards</a></p>
</div>
<p style="max-width:480px;margin:16px auto 0;text-align:center;font-size:12px;color:#6b6275">You signed up for the pun of the day at thepunhouse.com. <a href="${unsubscribe}" style="color:#6b6275">Unsubscribe</a>${address ? `<br>${escapeHtml(address)}` : ""}</p>
</div>`;
  const text = [heading, "", ...lines, "", `See the cards: ${site()}/shop`, "", `Unsubscribe: ${unsubscribe}`, address ?? ""].join("\n").trim();
  return { html, text };
}

async function send(to: string, token: string, subject: string, heading: string, lines: string[], key: string) {
  if (!process.env.RESEND_API_KEY) return false;
  const unsubscribe = `${site()}/api/pun-of-the-day/unsubscribe?t=${token}`;
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send(
      { from, to: [to], replyTo, subject, ...layout(heading, lines, unsubscribe),
        headers: { "List-Unsubscribe": `<${unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } },
      { idempotencyKey: key });
    if (error) console.error("Pun email failed:", error.name);
    return !error;
  } catch (error) {
    console.error("Pun email failed:", error instanceof Error ? error.name : "unknown");
    return false;
  }
}

export const sendWelcome = (to: string, token: string, day: string) =>
  send(to, token, "You're in. Brace yourself.", "Welcome to the pun of the day.",
    ["Thanks for signing up. We'll send your daily puns to this address.", "Groaning is allowed. Encouraged, even."],
    `pun-welcome-${token}-${day}`);

export const sendDailyPun = (to: string, token: string, index: number, day: string) =>
  send(to, token, "Your pun of the day", PUNS[index], [], `pun-daily-${token}-${index}-${day}`);
