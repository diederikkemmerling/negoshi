// Sync article photos from the public "Negoshi.news" Drive folder into public/photos + data/photos.json.
// File names in Drive: <Island>_<Subject><n>.jpg  (Island = Aruba | Curacao | Bonaire | Algemeen).
// New files are downloaded and resized; files removed from Drive are removed here too.
// Usage: node scripts/photos.mjs            (needs `sharp`: npm i --no-save sharp)
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const FOLDER = process.env.PHOTOS_FOLDER || "124_zXoaVhHeW-i_vgMica2ZKP0_efs_X";
const DIR = "public/photos";
const DATA = "data/photos.json";
const WIDTH = 1600;

const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function list() {
  const r = await fetch(`https://drive.google.com/embeddedfolderview?id=${FOLDER}`);
  if (!r.ok) throw new Error(`folder listing ${r.status}`);
  const html = await r.text();
  const out = [];
  const re = /id="entry-([\w-]+)"[\s\S]*?flip-entry-title">([^<]+)</g;
  let m;
  while ((m = re.exec(html))) out.push({ id: m[1], title: m[2].trim() });
  return out;
}

function parse(title) {
  const m = title.match(/^([A-Za-zÀ-ɏ]+)_([A-Za-zÀ-ɏ]+?)\s*\d*\.(jpe?g|png|webp)$/i);
  if (!m) return null;
  return { island: slug(m[1]), subject: slug(m[2]).replace(/-/g, "") };
}

async function download(id) {
  const r = await fetch(`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`);
  if (!r.ok) throw new Error(`download ${id}: ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 2000) throw new Error(`download ${id}: too small (${buf.length} bytes)`);
  return buf;
}

const old = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, "utf8")).photos || [] : [];
const byId = new Map(old.map((p) => [p.id, p]));
fs.mkdirSync(DIR, { recursive: true });

const entries = await list();
if (!entries.length) { console.log("No files in folder (or listing failed); leaving photos unchanged."); process.exit(0); }

const next = [];
let added = 0, failed = 0;
for (const e of entries) {
  const meta = parse(e.title);
  if (!meta) { console.log(`skip (name not <Island>_<Subject>n): ${e.title}`); continue; }
  const file = `${slug(e.title.replace(/\.\w+$/, ""))}.jpg`;
  const prev = byId.get(e.id);
  if (prev && prev.file === file && fs.existsSync(path.join(DIR, file))) { next.push({ ...prev, ...meta }); continue; }
  try {
    const buf = await download(e.id);
    await sharp(buf).rotate().resize({ width: WIDTH, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(DIR, file));
    next.push({ id: e.id, file, ...meta });
    added++;
  } catch (err) {
    failed++;
    console.log(`failed ${e.title}: ${err.message}`);
    if (prev) next.push(prev);
  }
}

// Remove files no longer in Drive.
const keep = new Set(next.map((p) => p.file));
let removed = 0;
for (const f of fs.readdirSync(DIR)) if (!keep.has(f)) { fs.unlinkSync(path.join(DIR, f)); removed++; }

next.sort((a, b) => a.file.localeCompare(b.file));
fs.writeFileSync(DATA, JSON.stringify({ updated: new Date().toISOString(), photos: next }, null, 1) + "\n");
const subjects = {};
for (const p of next) subjects[`${p.island}/${p.subject}`] = (subjects[`${p.island}/${p.subject}`] || 0) + 1;
console.log(`photos: ${next.length} total, ${added} new, ${removed} removed, ${failed} failed`);
console.log(Object.entries(subjects).map(([k, v]) => `${k}:${v}`).join(" "));
