/**
 * Retraduz summary/steps/cues/caution que ainda estão em inglês no repdb.generated.json.
 * Nomes e aliases ficam como estão.
 *
 * Run: node scripts/fix-en-descriptions.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = path.join(root, "src/data/exercises/repdb.generated.json");
const cachePath = path.join(root, "scripts/.translate-cache.json");

const exercises = JSON.parse(fs.readFileSync(dataPath, "utf8"));
const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, "utf8")) : {};

const enMarkers =
  /\b(the|your|you|with|from|into|onto|until|while|before|after|above|below|across|against|during|without|between|through|over|under|hold|keep|push|pull|lower|raise|stand|lie|sit|bring|squeeze|extend|bend|return|start|place|position|elbows?|shoulders?|knees?|hips?|feet|hands?|body|chest|core|glutes?|repeat|desired|number|repetitions|isometric|bodyweight|targeting|emphasizing|performed|exercise|variation|strengthens?|trains?|challenging|straight|towards|toward|against|down|upward|forward)\b/gi;

const ptMarkers =
  /\b(você|voce|fique|sente-se|sente|deite|mantenha|abaixe|levante|empurre|puxe|repita|cotovelo|ombro|joelho|quadril|corpo|peito|exercício|exercicio|posição|posicao|pernas?|mãos|maos|braços|bracos|costas|chão|chao|altura|desejado|repetições|repeticoes)\b/gi;

function countMatches(text, regex) {
  regex.lastIndex = 0;
  return [...text.matchAll(regex)].length;
}

function looksEnglish(text) {
  if (!text || typeof text !== "string") return false;
  const t = text.trim();
  if (t.length < 12) return false;
  const en = countMatches(t, enMarkers);
  const pt = countMatches(t, ptMarkers);
  if (en === 0) return false;
  if (pt === 0 && en >= 1) return true;
  return en >= 2 && en > pt;
}

function goodPt(value, key) {
  return Boolean(value) && value !== key && !looksEnglish(value);
}

async function translate(text) {
  const key = text.trim();
  if (!key) return "";
  if (goodPt(cache[key], key)) return cache[key];

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(key)}`;
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      const out = (json[0] || [])
        .map((part) => part[0])
        .join("")
        .trim();
      if (goodPt(out, key)) {
        cache[key] = out;
        return out;
      }
    } catch {
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
  }
  return cache[key] && cache[key] !== key ? cache[key] : key;
}

const pending = new Set();
for (const ex of exercises) {
  if (looksEnglish(ex.summary)) pending.add(ex.summary.trim());
  for (const step of ex.steps || []) if (looksEnglish(step)) pending.add(step.trim());
  for (const cue of ex.cues || []) if (looksEnglish(cue)) pending.add(cue.trim());
  if (ex.caution && looksEnglish(ex.caution)) pending.add(ex.caution.trim());
}

const list = [...pending];
console.log("strings to translate:", list.length);

const concurrency = 10;
let done = 0;
async function worker(slice) {
  for (const text of slice) {
    await translate(text);
    done++;
    if (done % 40 === 0 || done === list.length) {
      fs.writeFileSync(cachePath, JSON.stringify(cache));
      console.log(`${done}/${list.length}`);
    }
  }
}

const buckets = Array.from({ length: concurrency }, () => []);
list.forEach((item, i) => buckets[i % concurrency].push(item));
await Promise.all(buckets.map(worker));
fs.writeFileSync(cachePath, JSON.stringify(cache));

function apply(text) {
  if (!looksEnglish(text)) return text;
  const key = text.trim();
  const next = cache[key];
  return goodPt(next, key) ? next : text;
}

let changedExercises = 0;
let changedFields = 0;
for (const ex of exercises) {
  let touched = false;
  const summary = apply(ex.summary);
  if (summary !== ex.summary) {
    ex.summary = summary;
    changedFields++;
    touched = true;
  }
  ex.steps = (ex.steps || []).map((step) => {
    const next = apply(step);
    if (next !== step) {
      changedFields++;
      touched = true;
    }
    return next;
  });
  ex.cues = (ex.cues || []).map((cue) => {
    const next = apply(cue);
    if (next !== cue) {
      changedFields++;
      touched = true;
    }
    return next;
  });
  if (ex.caution) {
    const next = apply(ex.caution);
    if (next !== ex.caution) {
      ex.caution = next;
      changedFields++;
      touched = true;
    }
  }
  if (touched) changedExercises++;
}

fs.writeFileSync(dataPath, JSON.stringify(exercises));
console.log("exercises updated:", changedExercises, "fields:", changedFields);

const still = exercises.filter((ex) => {
  if (looksEnglish(ex.summary)) return true;
  if ((ex.steps || []).some(looksEnglish)) return true;
  if ((ex.cues || []).some(looksEnglish)) return true;
  if (ex.caution && looksEnglish(ex.caution)) return true;
  return false;
});
console.log("still english-looking:", still.length);
if (still.length) {
  console.log(
    still
      .slice(0, 12)
      .map((ex) => `${ex.id} | ${(ex.summary || "").slice(0, 90)}`)
      .join("\n"),
  );
}

const reverse = exercises.find((ex) => ex.id === "reverse-plank-dips");
if (reverse) {
  console.log("\nreverse-plank-dips:");
  console.log(reverse.summary);
  console.log(reverse.steps?.[0]);
}
