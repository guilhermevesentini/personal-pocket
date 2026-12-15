/**
 * Traduz textos do RepDB (EN) → PT-BR via endpoint público do Google Translate.
 * Cache em scripts/.translate-cache.json. Depois: node scripts/import-repdb.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const raw = JSON.parse(fs.readFileSync(path.join(root, "public/repdb/exercises.json"), "utf8"));
const cachePath = path.join(root, "scripts/.translate-cache.json");
const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, "utf8")) : {};

async function translate(text) {
  const key = text.trim();
  if (!key) return "";
  if (cache[key]) return cache[key];
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(key)}`;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      const out = (json[0] || []).map((part) => part[0]).join("").trim();
      cache[key] = out || key;
      return cache[key];
    } catch {
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  cache[key] = key;
  return key;
}

const unique = new Set();
for (const ex of raw.exercises) {
  unique.add(ex.name_en);
  unique.add(ex.description_en);
  for (const s of ex.instructions_en || []) unique.add(s);
  for (const s of ex.tips_en || []) unique.add(s);
}
const list = [...unique].filter((t) => t && !cache[t.trim()]);
console.log("remaining", list.length, "cached", Object.keys(cache).length);

const concurrency = 12;
let done = 0;
async function worker(slice) {
  for (const text of slice) {
    await translate(text);
    done++;
    if (done % 100 === 0) {
      fs.writeFileSync(cachePath, JSON.stringify(cache));
      console.log(done, "/", list.length, "total cache", Object.keys(cache).length);
    }
  }
}

const buckets = Array.from({ length: concurrency }, () => []);
list.forEach((item, i) => buckets[i % concurrency].push(item));
await Promise.all(buckets.map(worker));
fs.writeFileSync(cachePath, JSON.stringify(cache));
console.log("cache saved", Object.keys(cache).length);
