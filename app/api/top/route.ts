import { NextResponse } from "next/server";
import { mostRead } from "@/lib/hits";
import { allItems, loc } from "@/lib/data";
import { isLang } from "@/lib/i18n";

/**
 * The brief to share today: most read over the last day; if there is no reading data yet,
 * the brief from the last 24 hours that most sources covered (the biggest story), else the newest.
 * Skips ids passed in ?skip=a,b (already posted).
 */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const lang = u.searchParams.get("lang") || "en";
  const skip = new Set((u.searchParams.get("skip") || "").split(",").filter(Boolean));
  const since = Date.now() - 36 * 36e5;
  const fresh = allItems().filter((i) => !i.sample && !skip.has(i.id) && Date.parse(i.published_at) > since);
  const top = (await mostRead(10, 1)).find((i) => fresh.some((f) => f.id === i.id));
  const covered = (i: (typeof fresh)[number]) => { try { return JSON.parse(String(i.also_covered || "[]")).length; } catch { return Array.isArray(i.also_covered) ? i.also_covered.length : 0; } };
  const pick = top || [...fresh].sort((a, b) => covered(b) - covered(a) || Number(a.topic === "politics") - Number(b.topic === "politics") || Date.parse(b.published_at) - Date.parse(a.published_at))[0];
  if (!pick) return NextResponse.json({ item: null });
  const l = loc(pick, isLang(lang) ? lang : "en");
  return NextResponse.json({
    item: { id: pick.id, slug: pick.slug, island: pick.island, title: l.title, standfirst: l.standfirst, url: `https://negoshi.news/${lang}/brief/${pick.slug}`, reason: top ? "most_read" : "most_covered" },
  }, { headers: { "Cache-Control": "no-store" } });
}
