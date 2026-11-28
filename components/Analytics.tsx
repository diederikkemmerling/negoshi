"use client";
import Script from "next/script";
import { useEffect, useState } from "react";

export const GA_ID = "G-N6X7RS67KQ";
const KEY = "ns_consent";

declare global {
  interface Window { dataLayer: unknown[]; gtag: (...args: unknown[]) => void }
}

// gtag needs the real arguments object in the dataLayer, not an array
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

/** Sends a GA4 event; safe to call before the tag has loaded. */
export function track(name: string, params: Record<string, unknown> = {}) {
  try { gtag("event", name, params); } catch {}
}

const TXT = {
  en: ["We use analytics cookies to see which stories are read. No ads, no selling of data.", "Accept", "Decline"],
  nl: ["We gebruiken analytische cookies om te zien welke berichten gelezen worden. Geen advertenties, geen verkoop van data.", "Akkoord", "Weigeren"],
  es: ["Usamos cookies analíticas para ver qué noticias se leen. Sin anuncios, sin venta de datos.", "Aceptar", "Rechazar"],
} as const;

/**
 * GA4 with Consent Mode v2. Visitors from the EEA, UK and Switzerland start with storage denied
 * and see a small consent bar; everyone else is measured by default.
 */
export function Analytics({ lang, needsConsent }: { lang: "en" | "nl" | "es"; needsConsent: boolean }) {
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem(KEY); } catch {}
    if (stored === "granted" || stored === "denied") {
      gtag("consent", "update", { analytics_storage: stored });
    } else if (needsConsent) {
      setAsk(true);
    }
    // site-wide events: newsletter form and language switch
    const onSubmit = (e: Event) => {
      const f = e.target as HTMLFormElement;
      if (f?.getAttribute?.("action") === "/api/subscribe") track("newsletter_signup", { content_lang: lang, transport_type: "beacon" });
      if (f?.getAttribute?.("role") === "search") track("search_submit", { content_lang: lang });
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const m = href.match(/^\/(en|nl|es)(\/|$)/);
      if (m && m[1] !== lang && a.closest(".langs, .lang")) track("language_switch", { from: lang, to: m[1] });
    };
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("click", onClick, true);
    return () => { document.removeEventListener("submit", onSubmit, true); document.removeEventListener("click", onClick, true); };
  }, [lang, needsConsent]);

  const choose = (v: "granted" | "denied") => {
    try { localStorage.setItem(KEY, v); } catch {}
    gtag("consent", "update", { analytics_storage: v });
    setAsk(false);
  };

  const t = TXT[lang];
  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">{`
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:${needsConsent ? "'denied'" : "'granted'"}});
gtag('js',new Date());
gtag('config','${GA_ID}',{content_lang:'${lang}'});
`}</Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      {ask && (
        <div className="consent" role="dialog" aria-label="Cookies">
          <p>{t[0]}</p>
          <div>
            <button type="button" className="btn" onClick={() => choose("granted")}>{t[1]}</button>
            <button type="button" className="ghost" onClick={() => choose("denied")}>{t[2]}</button>
          </div>
        </div>
      )}
    </>
  );
}

/** Brief pages: article_view on load, article_read once the reader stays 30s and scrolls past 60%. */
export function ArticleTracker({ id, island, topic, lang }: { id: string; island: string; topic: string; lang: string }) {
  useEffect(() => {
    const p = { article_id: id, island, topic, content_lang: lang };
    track("article_view", p);
    let timeOk = false, scrollOk = false, sent = false;
    const fire = () => { if (timeOk && scrollOk && !sent) { sent = true; track("article_read", p); } };
    const timer = setTimeout(() => { timeOk = true; fire(); }, 30_000);
    const onScroll = () => {
      const h = document.documentElement;
      if ((h.scrollTop + window.innerHeight) / h.scrollHeight >= 0.6) { scrollOk = true; fire(); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { clearTimeout(timer); window.removeEventListener("scroll", onScroll); };
  }, [id, island, topic, lang]);
  return null;
}
