/**
 * Real photos for articles. Source: the "Negoshi.news" Drive folder, synced by scripts/photos.mjs
 * into public/photos and data/photos.json. File names follow <Island>_<Subject><n>.jpg
 * (Island = Aruba | Curacao | Bonaire | Algemeen).
 * An article gets a photo only when its text matches a subject; otherwise the caller falls back
 * to the illustration.
 */
import photos from "@/data/photos.json";
import type { Item } from "@/lib/data";

type Photo = { id: string; file: string; island: string; subject: string };
const ALL = (photos as { photos: Photo[] }).photos || [];

/** Subject -> keywords (EN + NL, lower case, whole words; a trailing * allows any ending).
 * Order matters only for ties: more specific first. */
const SUBJECTS: Record<string, string[]> = {
  centralebank: ["central bank", "centrale bank", "cba", "cbcs", "monetary", "monetaire", "current account", "lopende rekening", "reserves"],
  raffinaderij: ["refinery", "raffinaderij", "refining", "citgo", "isla refinery", "refineria isla", "pdvsa", "san nicolas refinery"],
  zoutpannen: ["salt", "zout", "cargill"],
  aqualectra: ["aqualectra"],
  energie: ["energy", "energie", "electricity", "elektriciteit", "power plant", "solar", "zonne*", "wind farm", "windpark", "utilities", "utility", "web aruba", "elmar", "water and electricity", "fuel price", "brandstof"],
  vliegveld: ["airport", "luchthaven", "vliegveld", "airline", "luchtvaart", "aviation", "flight", "vlucht", "airlift", "klm", "passenger"],
  haven: ["port", "haven", "harbour", "harbor", "cargo", "shipping", "container", "cruise", "vessel", "schip", "schepen"],
  hotels: ["hotel", "resort", "room night", "occupancy", "bezetting", "timeshare", "hospitality"],
  toeristen: ["tourism", "toerisme", "tourist", "toerist", "visitor", "bezoeker", "stayover", "arrivals"],
  ziekenhuis: ["hospital", "ziekenhuis", "health", "gezondheid", "healthcare", "zorg*", "medical", "medisch", "azv", "hoh", "cmc", "elderly-care", "elderly care", "ouderenzorg", "patient"],
  scholen: ["school", "education", "onderwijs", "student", "teacher", "leraar", "university", "universiteit"],
  rechtbank: ["court", "rechtbank", "judge", "rechter", "ruling", "uitspraak", "lawsuit", "legal action", "rechtszaak", "prosecutor", "trial", "verdict"],
  woningbouw: ["housing", "woningbouw", "woning", "homes", "construction", "bouw", "fcca", "real estate", "vastgoed", "rent", "rents", "rental", "huur", "land lease", "erfpacht"],
  wegen: ["road", "weg", "wegen", "traffic", "verkeer", "infrastructure", "infrastructuur", "bus", "buses", "arubus", "public transport", "openbaar vervoer"],
  supermarkten: ["supermarket", "supermarkt", "groceries", "boodschappen", "food price", "voedselprijs", "produce", "basic goods"],
  winkels: ["retail", "retailer", "shop", "winkel", "store", "black friday", "consumer", "consument", "shopping"],
  kvk: ["chamber of commerce", "kamer van koophandel", "kvk", "entrepreneur", "ondernemer", "sme", "mkb", "startup", "start-up", "business climate", "ondernemingsklimaat"],
  vakbond: ["union", "vakbond", "strike", "staking", "minimum wage", "minimumloon", "wage", "loon", "labour", "labor", "arbeid", "workers", "werknemers"],
  bank: ["bank", "banking", "loan", "lening", "mortgage", "hypotheek", "credit", "krediet"],
  koninkrijk: ["kingdom", "koninkrijk", "netherlands", "nederland", "dutch", "the hague", "den haag", "state secretary", "staatssecretaris", "landspakket", "cft", "ser"],
  bestuur: ["island council", "eilandsraad", "executive council", "bestuurscollege", "governor", "gezaghebber", "public entity", "openbaar lichaam", "olb"],
  parlement: ["parliament", "parlement", "staten", "minister", "government", "regering", "cabinet", "kabinet", "bill", "wetsontwerp", "election", "verkiezing", "opposition", "oppositie", "prime minister", "premier", "council of ministers", "ministerraad"],
  geld: ["budget", "begroting", "debt", "schuld", "tax", "belasting", "dividend", "deficit", "tekort", "fiscal", "fiscaal", "finance", "financ*", "revenue", "inkomsten", "inflation", "inflatie", "gdp", "bbp", "economy", "economie"],
  vergadering: ["meeting", "vergadering", "conference", "conferentie", "summit", "forum", "seminar", "trade mission", "handelsmissie", "delegation", "delegatie", "talks", "overleg"],
  willemstad: ["willemstad", "punda", "otrobanda"],
  centrum: ["kralendijk"],
  natuur: ["nature", "natuur", "environment", "milieu", "coral", "koraal", "reef", "rif", "marine park", "climate", "klimaat"],
};

/** Per-island stand-ins when the island has no photo of that subject (e.g. Curaçao's parliament is "Staten"). */
const ALIAS: Record<string, Record<string, string[]>> = {
  aruba: { winkels: ["supermarkten"], centralebank: ["bank"] },
  curacao: { parlement: ["staten"], bestuur: ["staten"], energie: ["aqualectra"], supermarkten: ["winkels"], toeristen: ["hotels"], centralebank: ["bank"], scholen: ["willemstad"] },
  bonaire: { parlement: ["bestuur"], toeristen: ["natuur", "centrum"], hotels: ["centrum"], winkels: ["centrum"], supermarkten: ["centrum"] },
};

const ISLAND_DIR: Record<string, string> = { aruba: "aruba", curacao: "curacao", bonaire: "bonaire" };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function textOf(item: Item) {
  const parts = [item.en?.title, item.en?.standfirst, ...(item.en?.keypoints || []), item.nl?.title, item.nl?.standfirst];
  return parts.filter(Boolean).join(" ").toLowerCase();
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whole-word (or stem*) matcher, cached per keyword. */
const RX = new Map<string, RegExp>();
function rx(w: string) {
  let r = RX.get(w);
  if (!r) {
    const stem = w.endsWith("*");
    const core = esc(stem ? w.slice(0, -1) : w);
    r = new RegExp(`(^|[^a-z\\u00C0-\\u024F])${core}${stem ? "" : "s?(?![a-z\\u00C0-\\u024F])"}`);
    RX.set(w, r);
  }
  return r;
}

/** Ranked subjects for this text: [subject, score], best first. Title hits count double. */
function rank(item: Item): [string, number][] {
  const body = textOf(item);
  const title = `${item.en?.title || ""} ${item.nl?.title || ""}`.toLowerCase();
  const out: [string, number][] = [];
  Object.entries(SUBJECTS).forEach(([subject, words], order) => {
    let score = 0;
    for (const w of words) {
      const r = rx(w);
      if (r.test(body)) score += 1;
      if (r.test(title)) score += 2;
    }
    if (score > 0) out.push([subject, score * 100 - order]);
  });
  return out.sort((a, b) => b[1] - a[1]);
}

/** Pick a photo URL for an article, or null when nothing fits (caller shows the illustration). */
export function photoFor(item: Item): string | null {
  if (!ALL.length || item.sample) return null;
  const island = ISLAND_DIR[item.island];
  for (const [subject] of rank(item)) {
    // Same island (subject, then its stand-ins), then the general set. Never another island's photo.
    for (const want of [subject, ...((island && ALIAS[island]?.[subject]) || [])]) {
      const pool = island ? ALL.filter((p) => p.subject === want && p.island === island) : [];
      if (pool.length) return `/photos/${pool[hash(item.slug) % pool.length].file}`;
    }
    const general = ALL.filter((p) => p.subject === subject && p.island === "algemeen");
    if (general.length) return `/photos/${general[hash(item.slug) % general.length].file}`;
  }
  return null;
}
