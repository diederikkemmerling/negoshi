import { notFound } from "next/navigation";
import { connection } from "next/server";
import { headers } from "next/headers";
import { Analytics } from "@/components/Analytics";

// EEA, UK and Switzerland: analytics only after consent
const CONSENT = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" "));
import { isLang } from "@/lib/i18n";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { alternates: { types: { "application/rss+xml": [{ url: `/${lang}/rss.xml`, title: "Negoshi" }] } } };
}


export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  await connection();
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const country = (await headers()).get("x-vercel-ip-country") || "";
  return (
    <>
      {children}
      <Analytics lang={lang} needsConsent={CONSENT.has(country.toUpperCase())} />
    </>
  );
}
