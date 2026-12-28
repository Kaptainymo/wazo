// GET /api/config  -> public settings the page needs (client-side tokens/price IDs are public by design).
import { env, ready, send, open, count } from "./_lib.js";

export default async function handler(req, res) {
  // Daily keep-alive: Vercel Cron calls this path once a day. One tiny database read counts as activity,
  // so the free Supabase project is not paused for inactivity. Public visitors never reach this branch.
  if (String(req.url || "").includes("keepalive=1") && String(req.headers["user-agent"] || "").startsWith("vercel-cron")) {
    try { await count("wazos", "limit=1"); return send(res, 200, { ok: true }); }
    catch { return send(res, 500, { ok: false }); }
  }
  const country = String(req.headers["x-vercel-ip-country"] || "").toUpperCase();
  send(res, 200, {
    ready: ready(),
    open: open(),
    siteKey: env("TURNSTILE_SITEKEY"),
    umami: env("UMAMI_WEBSITE_ID"),
    paddleToken: env("PADDLE_CLIENT_TOKEN"),
    paddleEnv: env("PADDLE_ENV", "sandbox"),
    paddlePricePro: env("PADDLE_PRICE_PRO"),
    lang: country === "IL" ? "he" : "en",
  });
}
