import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Ticker, Masthead, Footer, Newsletter } from "@/components/Chrome";
import { isLang, t, type Lang, pick } from "@/lib/i18n";

const PHOTO = "https://cdn.prod.website-files.com/6aa6d9bbaebf3a8c6ae1b4f7/6aa868ab047b02824f18c6b3_dk-headshot-web.jpg";

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  await connection();
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const d = t(lang);
  return (
    <>
      <Ticker lang={lang} />
      <Masthead lang={lang} path="/about" />
      <main className="wrap page">
        <div className="rule-h"><h2>{d.aboutTitle}</h2></div>
        <div className="steps">
          {d.aboutSteps.map(([title, desc], i) => (
            <div className="step" key={title}>
              <span className="num">{i + 1}</span>
              <span className="t">{title}</span>
              <span className="d">{desc}</span>
            </div>
          ))}
        </div>

        <div className="rule-h"><h2>{pick(lang, "Why Negoshi", "Waarom Negoshi", "Por qué Negoshi")}</h2></div>
        <div className="founder">
          <figure>
            <img src={PHOTO} alt="Diederik Kemmerling" width={600} height={900} loading="lazy" />
            <figcaption>
              <b>Diederik Kemmerling</b>
              <span>{pick(lang, "Founder of Negoshi", "Oprichter van Negoshi", "Fundador de Negoshi")}</span>
            </figcaption>
          </figure>
          <div className="founder-text">
            <p className="lede">{pick(lang,
              "I started Negoshi because something was missing on our islands: solid business news. Articles with substance, focused on business, written without political colour. Independent.",
              "Ik ben Negoshi begonnen omdat er iets ontbrak op onze eilanden: goed zakelijk nieuws. Inhoudelijke artikelen, gefocust op business, geschreven zonder politieke kleur. Onafhankelijk.",
              "Fundé Negoshi porque en nuestras islas faltaba algo: buenas noticias de negocios. Artículos con contenido, centrados en los negocios, escritos sin color político. Independientes.")}</p>
            <p>{pick(lang,
              "Entrepreneurs, investors and managers make decisions every day. They need the facts on the economy, the rules and the market, quickly and without spin. That is what Negoshi gives them, for Aruba, Curaçao and Bonaire, in three languages.",
              "Ondernemers, investeerders en managers nemen elke dag beslissingen. Daarvoor hebben ze de feiten nodig over de economie, de regels en de markt, snel en zonder spin. Dat geeft Negoshi ze, voor Aruba, Curaçao en Bonaire, in drie talen.",
              "Empresarios, inversionistas y gerentes toman decisiones cada día. Para eso necesitan los hechos sobre la economía, las reglas y el mercado, rápido y sin spin. Eso es lo que Negoshi les da, para Aruba, Curaçao y Bonaire, en tres idiomas.")}</p>
            <h3>{pick(lang, "About Diederik", "Over Diederik", "Sobre Diederik")}</h3>
            <p>{pick(lang,
              "Diederik came to Aruba in 2012 to bring e-commerce to the Caribbean. He founded The Lab with one employee; it has grown into a digital marketing agency with 22 people in Aruba, Curaçao and Colombia, and is the only Google Premier Partner in the ABC islands.",
              "Diederik kwam in 2012 naar Aruba om e-commerce naar het Caribisch gebied te brengen. Hij begon The Lab met één medewerker; het is uitgegroeid tot een digital marketing bureau met 22 mensen op Aruba, Curaçao en in Colombia, en de enige Google Premier Partner op de ABC-eilanden.",
              "Diederik llegó a Aruba en 2012 para llevar el comercio electrónico al Caribe. Fundó The Lab con un solo empleado; hoy es una agencia de marketing digital con 22 personas en Aruba, Curaçao y Colombia, y el único Google Premier Partner de las islas ABC.")}</p>
            <ul>
              <li>{pick(lang, "Founder of The Lab, digital marketing agency (2012)", "Oprichter van The Lab, digital marketing bureau (2012)", "Fundador de The Lab, agencia de marketing digital (2012)")}: <a href="https://the-lab.nu">the-lab.nu</a></li>
              <li>{pick(lang, "President of the Aruba Chamber of Commerce and Industry since 2024", "Voorzitter van de Kamer van Koophandel en Nijverheid Aruba sinds 2024", "Presidente de la Cámara de Comercio e Industria de Aruba desde 2024")}</li>
              <li>{pick(lang, "Organiser of the E-Aruba, E-Curaçao and E-SXM business seminars since 2017", "Organisator van de E-Aruba, E-Curaçao en E-SXM business seminars sinds 2017", "Organizador de los seminarios de negocios E-Aruba, E-Curaçao y E-SXM desde 2017")}</li>
              <li>{pick(lang, "Investor in ArubaRental.com, Coldwell Banker Curaçao and the Landmark Boutique Hotel in Medellín", "Investeerder in ArubaRental.com, Coldwell Banker Curaçao en het Landmark Boutique Hotel in Medellín", "Inversionista en ArubaRental.com, Coldwell Banker Curaçao y el Landmark Boutique Hotel en Medellín")}</li>
              <li>{pick(lang, "Author of Built for Performance (2026)", "Auteur van Built for Performance (2026)", "Autor de Built for Performance (2026)")}</li>
            </ul>
            <p className="muted">{pick(lang,
              "Negoshi is independent. No party, advertiser or company decides what we publish, including Diederik's own companies and the Chamber of Commerce.",
              "Negoshi is onafhankelijk. Geen partij, adverteerder of bedrijf bepaalt wat we publiceren, ook de bedrijven van Diederik en de Kamer van Koophandel niet.",
              "Negoshi es independiente. Ningún partido, anunciante o empresa decide lo que publicamos, tampoco las empresas de Diederik ni la Cámara de Comercio.")}</p>
            <p><a href="https://www.diederikkemmerling.com/about">diederikkemmerling.com</a></p>
          </div>
        </div>

        <Newsletter lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}
