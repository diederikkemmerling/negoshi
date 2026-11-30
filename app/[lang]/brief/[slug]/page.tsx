import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { Ticker, Masthead, Footer } from "@/components/Chrome";
import { Illo, topicIcon } from "@/components/Art";
import { Cover } from "@/components/Cover";
import { photoFor } from "@/lib/photos";
import { allItems, itemBySlug, fmtDate, loc, itemsByIsland } from "@/lib/data";
import { isLang, LANGS, t, type Lang, pick, OG_LOCALE, NEWSLETTER } from "@/lib/i18n";
import { HitBeacon } from "@/components/HitBeacon";
import { ArticleTracker } from "@/components/Analytics";
import { MostRead } from "@/components/MostRead";

export function generateStaticParams() {
  return LANGS.flatMap((lang) => allItems().map((i) => ({ lang, slug: i.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const item = itemBySlug(slug);
  if (!item || !isLang(lang)) return {};
  const l = loc(item, lang);
  return {
    title: `${l.title} · Negoshi`,
    description: l.standfirst,
    alternates: { canonical: `/${lang}/brief/${slug}`, languages: { en: `/en/brief/${slug}`, nl: `/nl/brief/${slug}`, es: `/es/brief/${slug}` }, types: { "application/rss+xml": `/${lang}/rss.xml` } },
    openGraph: { type: "article", siteName: "Negoshi", title: l.title, description: l.standfirst, url: `/${lang}/brief/${slug}`, publishedTime: item.published_at, locale: OG_LOCALE[lang] },
    twitter: { card: "summary_large_image", title: l.title, description: l.standfirst },
  };
}

export default async function BriefPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  await connection();
  const { lang: raw, slug } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const item = itemBySlug(slug);
  if (!item) notFound();
  const d = t(lang);
  const l = loc(item, lang);
  const related = itemsByIsland(item.island).filter((i) => i.id !== item.id).slice(0, 3);

  return (
    <>
      <Ticker lang={lang} />
      <Masthead lang={lang} island={item.island} path={`/brief/${item.slug}`} />
      <main className="wrap page">
        <div className="article">
          <article className="art-body">
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href={`/${lang}`}>Home</a><span>/</span>
              <a href={`/${lang}/${item.island}`}>{d.islands[item.island]}</a><span>/</span>
              <span>{d.topics[item.topic]}</span>
            </nav>
            {item.sample && <span className="sample">{d.sampleNotice}</span>}
            <div className="kicker"><span className={`tag-${item.island}`}>{d.islands[item.island]}</span><span className="sep">/</span><span style={{ color: "var(--muted)" }}>{d.topics[item.topic]}</span></div>
            <h1>{l.title}</h1>
            {!item.sample && <HitBeacon id={item.id} />}
            {!item.sample && <ArticleTracker id={item.id} island={item.island} topic={item.topic} lang={lang} />}
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
              "@context": "https://schema.org", "@type": "NewsArticle", headline: l.title, description: l.standfirst, inLanguage: lang,
              datePublished: item.published_at, dateModified: item.published_at, articleSection: d.topics[item.topic],
              image: [...(photoFor(item) ? [`https://negoshi.news${photoFor(item)}`] : []), `https://negoshi.news/${lang}/brief/${item.slug}/opengraph-image`],
              mainEntityOfPage: `https://negoshi.news/${lang}/brief/${item.slug}`,
              author: { "@type": "Organization", name: "Negoshi", url: "https://negoshi.news" },
              publisher: { "@type": "Organization", name: "Negoshi", logo: { "@type": "ImageObject", url: "https://negoshi.news/icon.svg" } },
            }).replace(/</g, "\\u003c") }} />
            <p className="standfirst">{l.standfirst}</p>
            <div className="art">
              <Cover item={item} eager fallback={<Illo icon={topicIcon(item.topic)} island={item.island} seed={item.slug} ratio="wide" />} />
            </div>
            <div className="byline">
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="n">N</span><b style={{ color: "var(--ink)" }}>{d.negoshiBrief}</b></span>
              <span>{d.published} {fmtDate(item.published_at, lang)}</span>
              <span>{Math.max(1, Math.round(l.body.join(" ").split(" ").length / 200))} {d.minRead}</span>
            </div>
            <div className="keypoints">
              <span className="k">{d.keyPoints}</span>
              <ul>{l.keypoints.map((k, i) => <li key={i}>{k}</li>)}</ul>
            </div>
            <div className="prose">
              {l.body.map((p, i) => <p key={i}>{p}</p>)}
              {item.sample && <p style={{ color: "var(--muted)", fontSize: 14 }}>{d.sampleBody}</p>}
            </div>
          </article>
          <aside className="side">
            <MostRead lang={lang} exclude={item.id} />
            {NEWSLETTER && <div className="box dark">
              <span className="k">{d.islands[item.island]} · {pick(lang, "Monday brief", "maandagbrief", "resumen del lunes")}</span>
              <h2>{pick(lang, "Every Monday: the five stories that matter.", "Elke maandag de vijf berichten die ertoe doen.", "Cada lunes: las cinco noticias que importan.")}</h2>
              <form action="/api/subscribe" method="post" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="island" value={item.island} />
                <input type="email" name="email" required placeholder="you@company.aw" aria-label={d.workEmail} />
                <button type="submit">{d.subscribeShort}</button>
              </form>
            </div>}
            <div className="box">
              <h2>{pick(lang, "Related", "Gerelateerd", "Relacionado")}</h2>
              {related.map((r) => (
                <a key={r.id} href={`/${lang}/brief/${r.slug}`} style={{ display: "flex", flexDirection: "column", gap: 4, paddingBottom: 12, borderBottom: "1px solid var(--line)" }}>
                  <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--muted)" }}>{d.topics[r.topic]}</span>
                  <span style={{ fontSize: 14, lineHeight: 1.4, fontWeight: 500 }}>{loc(r, lang).title}</span>
                </a>
              ))}
            </div>
          </aside>
        </div>
      </main>
      <Footer lang={lang} />
    </>
  );
}
