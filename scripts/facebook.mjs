// Posts one brief a day to the Negoshi Facebook Page: yesterday's most read (or the biggest story).
// Needs FB_PAGE_TOKEN (a Page access token from a Business Manager system user) as a GitHub secret.
import fs from "node:fs";

const TOKEN = process.env.FB_PAGE_TOKEN;
const LANG = process.env.FB_LANG || "en";
const DRY = process.argv.includes("--dry");
const LOG = new URL("../data/fb-posted.json", import.meta.url);
const ISLAND = { aruba: "Aruba", curacao: "Curaçao", bonaire: "Bonaire", kingdom: "Kingdom", abc: "ABC islands" };

if (!TOKEN && !DRY) { console.log("FB_PAGE_TOKEN not set; skipping"); process.exit(0); }

const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : { posts: [] };
const today = new Date().toISOString().slice(0, 10);
if (log.posts.some((p) => p.date === today) && !process.argv.includes("--force")) { console.log("already posted today"); process.exit(0); }

const skip = log.posts.slice(-60).map((p) => p.id).join(",");
const res = await fetch(`https://negoshi.news/api/top?lang=${LANG}&skip=${skip}`, { headers: { "user-agent": "negoshi-fb-bot" } });
const { item } = await res.json();
if (!item) { console.log("nothing to post"); process.exit(0); }

const message = `${ISLAND[item.island] || ""} | ${item.title}\n\n${item.standfirst}`;
console.log(`${item.reason}: ${item.title}\n${item.url}`);
if (DRY) process.exit(0);

// FB_PAGE_TOKEN is a system-user token; exchange it for the Page's own token, then post as the Page.
const PAGE_ID = process.env.FB_PAGE_ID || "1530900640097334";
const pr = await fetch(`https://graph.facebook.com/v23.0/${PAGE_ID}?fields=access_token`, { headers: { authorization: `Bearer ${TOKEN}` } });
const page = await pr.json();
const pageToken = page.access_token || TOKEN;
if (!page.access_token) console.log("no page token returned, trying the given token directly:", page.error?.message || "");
const r = await fetch(`https://graph.facebook.com/v23.0/${PAGE_ID}/feed`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ message, link: item.url, access_token: pageToken }),
});
const out = await r.json();
if (!r.ok || out.error) { console.error("facebook error", out.error?.message || r.status); process.exit(1); }
log.posts.push({ date: today, id: item.id, fb: out.id, reason: item.reason });
log.posts = log.posts.slice(-200);
fs.writeFileSync(LOG, JSON.stringify(log, null, 2) + "\n");
console.log("posted", out.id);
