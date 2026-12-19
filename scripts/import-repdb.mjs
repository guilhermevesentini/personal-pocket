/**
 * One-shot: RepDB free → PT-BR Exercise[] + Lastro extras without match.
 * Run: node scripts/import-repdb.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repdbPath = path.join(root, "public/repdb/exercises.json");
const outJson = path.join(root, "src/data/exercises/repdb.generated.json");
const outExtras = path.join(root, "src/data/exercises/lastro-extras.ts");
const outMatch = path.join(root, "scripts/repdb-lastro-match.json");

const raw = JSON.parse(fs.readFileSync(repdbPath, "utf8"));
const repdb = raw.exercises;
const translateCachePath = path.join(root, "scripts/.translate-cache.json");
const translateCache = fs.existsSync(translateCachePath)
  ? JSON.parse(fs.readFileSync(translateCachePath, "utf8"))
  : {};

function tr(en) {
  if (!en) return "";
  return translateCache[en.trim()] || esToPt(en);
}

/** @type {Record<string, string>} */
const nameGlossary = {
  "bench press": "supino reto",
  "incline bench press": "supino inclinado",
  "decline bench press": "supino declinado",
  "dumbbell bench press": "supino com halteres",
  "incline dumbbell press": "supino inclinado com halteres",
  "close-grip bench press": "supino fechado",
  "chest press": "supino na máquina",
  "machine chest press": "supino na máquina",
  "cable crossover": "crossover",
  "cable fly": "crucifixo no cabo",
  "dumbbell fly": "crucifixo com halteres",
  "pec deck": "peck deck",
  "push-up": "flexão",
  "push up": "flexão",
  "push ups": "flexões",
  "archer push": "flexão arqueiro",
  "diamond push": "flexão diamante",
  "pike push": "flexão pike",
  "pull-up": "barra fixa",
  "pull up": "barra fixa",
  "pullups": "barra fixa",
  "chin-up": "barra supinada",
  "chin up": "barra supinada",
  "lat pulldown": "puxada frente",
  "seated row": "remada baixa",
  "bent over row": "remada curvada",
  "bent-over row": "remada curvada",
  "one-arm dumbbell row": "remada unilateral",
  "t-bar row": "remada cavalinho",
  "face pull": "face pull",
  "deadlift": "levantamento terra",
  "romanian deadlift": "stiff",
  "sumo deadlift": "terra sumô",
  "hip thrust": "elevação pélvica",
  "glute bridge": "ponte de glúteo",
  squat: "agachamento",
  "front squat": "agachamento frontal",
  "goblet squat": "agachamento goblet",
  "sumo squat": "agachamento sumô",
  "bulgarian split squat": "agachamento búlgaro",
  "split squat": "afundo estático",
  lunge: "afundo",
  lunges: "afundos",
  "leg press": "leg press",
  "leg extension": "cadeira extensora",
  "leg curl": "mesa flexora",
  "calf raise": "panturrilha",
  "shoulder press": "desenvolvimento",
  "overhead press": "desenvolvimento",
  "military press": "desenvolvimento militar",
  "arnold press": "desenvolvimento arnold",
  "lateral raise": "elevação lateral",
  "front raise": "elevação frontal",
  "rear delt": "posterior de ombro",
  shrug: "encolhimento",
  "bicep curl": "rosca bíceps",
  "biceps curl": "rosca bíceps",
  "hammer curl": "rosca martelo",
  "preacher curl": "rosca scott",
  "concentration curl": "rosca concentrada",
  "triceps pushdown": "tríceps pulley",
  "tricep pushdown": "tríceps pulley",
  "skull crusher": "tríceps testa",
  "overhead extension": "tríceps francês",
  "kickback": "tríceps coice",
  dip: "mergulho",
  dips: "mergulhos",
  plank: "prancha",
  crunch: "abdominal",
  "hanging leg raise": "elevação de pernas na barra",
  "russian twist": "russian twist",
  burpee: "burpee",
  "jumping jack": "polichinelo",
  "mountain climber": "mountain climber",
  "hollow hold": "hollow",
  "l-sit": "L-sit",
  "handstand": "parada de mão",
  "wall sit": "agachamento na parede",
  "inverted row": "barra australiana",
  "bodyweight squat": "agachamento livre",
  kettlebell: "kettlebell",
  dumbbell: "halter",
  barbell: "barra",
  cable: "cabo",
  machine: "máquina",
  smith: "smith",
  band: "elástico",
  stretch: "alongamento",
  hold: "isometria",
};

const phraseEsPt = [
  [/ejercicio/gi, "exercício"],
  [/músculo/gi, "músculo"],
  [/mantén/gi, "mantenha"],
  [/mantenga/gi, "mantenha"],
  [/colócate/gi, "coloque-se"],
  [/colocate/gi, "coloque-se"],
  [/ponte/gi, "ponte"],
  [/empuja/gi, "empurre"],
  [/empujar/gi, "empurrar"],
  [/baja/gi, "desça"],
  [/bajar/gi, "descer"],
  [/sube/gi, "suba"],
  [/subir/gi, "subir"],
  [/rodillas/gi, "joelhos"],
  [/rodilla/gi, "joelho"],
  [/espalda/gi, "costas"],
  [/pecho/gi, "peito"],
  [/hombros/gi, "ombros"],
  [/hombro/gi, "ombro"],
  [/cadera/gi, "quadril"],
  [/caderas/gi, "quadril"],
  [/piernas/gi, "pernas"],
  [/pierna/gi, "perna"],
  [/brazos/gi, "braços"],
  [/brazo/gi, "braço"],
  [/codos/gi, "cotovelos"],
  [/codo/gi, "cotovelo"],
  [/muñecas/gi, "punhos"],
  [/muñeca/gi, "punho"],
  [/pies/gi, "pés"],
  [/pie/gi, "pé"],
  [/manos/gi, "mãos"],
  [/mano/gi, "mão"],
  [/tronco/gi, "tronco"],
  [/core/gi, "core"],
  [/apretado/gi, "contraído"],
  [/recta/gi, "reta"],
  [/recto/gi, "reto"],
  [/suelo/gi, "chão"],
  [/piso/gi, "chão"],
  [/banco/gi, "banco"],
  [/barra/gi, "barra"],
  [/máquinas/gi, "máquinas"],
  [/máquina/gi, "máquina"],
  [/polea/gi, "polia"],
  [/repeticiones/gi, "repetições"],
  [/repetición/gi, "repetição"],
  [/posición/gi, "posição"],
  [/posición inicial/gi, "posição inicial"],
  [/línea recta/gi, "linha reta"],
  [/hacia abajo/gi, "para baixo"],
  [/hacia arriba/gi, "para cima"],
  [/hacia adelante/gi, "para frente"],
  [/hacia atrás/gi, "para trás"],
  [/sin/gi, "sem"],
  [/con/gi, "com"],
  [/tus/gi, "seus"],
  [/tu /gi, "seu "],
  [/tú /gi, "você "],
  [/Te /g, "Você "],
  [/ te /g, " se "],
  [/Desciende/gi, "Desça"],
  [/desciende/gi, "desça"],
  [/Levanta/gi, "Levante"],
  [/Extiende/gi, "Estenda"],
  [/Flexiona/gi, "Flexione"],
  [/Presiona/gi, "Pressione"],
  [/Controla/gi, "Controle"],
  [/Respira/gi, "Respire"],
  [/Evita/gi, "Evite"],
  [/Asegúrate/gi, "Certifique-se"],
  [/No dejes/gi, "Não deixe"],
  [/No arches/gi, "Não arqueie"],
  [/puedes/gi, "pode"],
  [/puede/gi, "pode"],
  [/también/gi, "também"],
  [/después/gi, "depois"],
  [/antes/gi, "antes"],
  [/mientras/gi, "enquanto"],
  [/hasta/gi, "até"],
  [/desde/gi, "desde"],
  [/sobre/gi, "sobre"],
  [/debajo/gi, "embaixo"],
  [/delante/gi, "na frente"],
  [/detrás/gi, "atrás"],
  [/lado/gi, "lado"],
  [/ambos/gi, "ambos"],
  [/cada/gi, "cada"],
  [/número/gi, "número"],
  [/deseado/gi, "desejado"],
  [/planificado/gi, "planejado"],
  [/sentado/gi, "sentado"],
  [/de pie/gi, "em pé"],
  [/acostado/gi, "deitado"],
  [/tumbado/gi, "deitado"],
  [/agarre/gi, "pegada"],
  [/agarra/gi, "segure"],
  [/sujeta/gi, "segure"],
  [/sostén/gi, "segure"],
  [/inclinado/gi, "inclinado"],
  [/declinado/gi, "declinado"],
  [/ancho/gi, "largo"],
  [/estrecho/gi, "fechado"],
  [/paralelo/gi, "paralelo"],
  [/vertical/gi, "vertical"],
  [/horizontal/gi, "horizontal"],
  [/respiración/gi, "respiração"],
  [/tensión/gi, "tensão"],
  [/contracción/gi, "contração"],
  [/estiramiento/gi, "alongamento"],
  [/movilidad/gi, "mobilidade"],
  [/fuerza/gi, "força"],
  [/hipertrofia/gi, "hipertrofia"],
];

const muscleMap = {
  pectoralis_major: "peito",
  serratus_anterior: "peito",
  latissimus_dorsi: "costas",
  rhomboids: "costas",
  trapezius: "costas",
  erector_spinae: "costas",
  infraspinatus_teres_minor: "ombro",
  anterior_deltoid: "ombro",
  lateral_deltoid: "ombro",
  posterior_deltoid: "ombro",
  supraspinatus: "ombro",
  biceps_brachii: "biceps",
  brachialis: "biceps",
  brachioradialis: "biceps",
  triceps_brachii: "triceps",
  rectus_abdominis: "abdomen",
  obliques: "abdomen",
  transverse_abdominis: "abdomen",
  quadratus_lumborum: "abdomen",
  hip_flexors: "abdomen",
  quadriceps: "pernas",
  hamstrings: "pernas",
  adductors: "pernas",
  abductors: "pernas",
  tibialis_anterior: "pernas",
  gluteus_maximus: "gluteos",
  gluteus_medius: "gluteos",
  gastrocnemius: "panturrilha",
  soleus: "panturrilha",
  forearms: "biceps",
  forearm_flexors: "biceps",
  forearm_extensors: "biceps",
};

const equipmentPt = {
  barbell: "Barra",
  dumbbell: "Halteres",
  cable: "Cabo",
  kettlebell: "Kettlebell",
  ez_bar: "Barra W",
  pull_up_bar: "Barra fixa",
  resistance_band: "Elástico",
  loop_band: "Elástico",
  smith_machine: "Smith",
  flat_bench: "Banco",
  dip_station: "Paralelas",
  dip_machine: "Máquina de mergulho",
  leg_press: "Leg press",
  leg_curl: "Mesa flexora",
  leg_extension: "Cadeira extensora",
  lat_pulldown_machine: "Puxada",
  chest_press_machine: "Supino máquina",
  pec_deck: "Peck deck",
  stability_ball: "Bola suíça",
  bosu_ball: "Bosu",
  plyo_box: "Caixote",
  trap_bar: "Barra hexagonal",
  plates: "Anilhas",
  rings: "Argolas",
  suspension_trainer: "TRX",
  hack_squat: "Hack squat",
  treadmill: "Esteira",
  rower: "Remo ergômetro",
  stationary_bike: "Bicicleta",
  bicycle: "Bicicleta",
  jump_rope: "Corda",
  sled: "Sled",
  medicine_ball: "Medicine ball",
  slam_ball: "Slam ball",
  wall_ball: "Wall ball",
  battle_rope: "Corda naval",
  ab_wheel: "Roda abdominal",
  air_bike: "Air bike",
};

const gymKeywords = [
  "barbell",
  "cable",
  "machine",
  "smith",
  "leg_press",
  "hack",
  "pec_deck",
  "lat_pulldown",
  "chest_press",
  "sled",
  "trap_bar",
  "ez_bar",
  "plate_loaded",
  "ghd",
  "glute_ham",
];

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function translateName(en) {
  let n = en.trim();
  const lower = n.toLowerCase();
  const full = {
    "barbell bench press": "Supino reto com barra",
    "incline bench press": "Supino inclinado com barra",
    "decline bench press": "Supino declinado com barra",
    "dumbbell bench press": "Supino reto com halteres",
    "incline dumbbell press": "Supino inclinado com halteres",
    "close-grip bench press": "Supino fechado",
    "pull-up": "Barra fixa",
    "pull ups": "Barra fixa",
    "chin-up": "Barra supinada",
    "chin ups": "Barra supinada",
    "lat pulldown": "Puxada frente",
    "barbell back squat": "Agachamento com barra",
    "barbell squat": "Agachamento com barra",
    "back squat": "Agachamento com barra",
    squat: "Agachamento",
    deadlift: "Levantamento terra",
    "romanian deadlift": "Stiff",
    "sumo deadlift": "Terra sumô",
    "barbell row": "Remada curvada",
    "bent over row": "Remada curvada",
    "face pull": "Face pull",
    "lateral raise": "Elevação lateral",
    "overhead press": "Desenvolvimento",
    "shoulder press": "Desenvolvimento",
    "bicep curl": "Rosca direta",
    "hammer curl": "Rosca martelo",
    "tricep pushdown": "Tríceps pulley",
    "skull crusher": "Tríceps testa",
    plank: "Prancha",
    burpees: "Burpee",
    burpee: "Burpee",
    "jumping jack": "Polichinelo",
    "push-up": "Flexão",
    "push ups": "Flexão",
    "push up": "Flexão",
  };
  for (const key of Object.keys(full).sort((a, b) => b.length - a.length)) {
    if (lower === key || lower === key + "s") return full[key];
  }
  const keys = Object.keys(nameGlossary).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (lower.includes(key)) {
      const re = new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig");
      n = n.replace(re, nameGlossary[key]);
    }
  }
  n = n
    .replace(/\bDumbbell\b/gi, "halter")
    .replace(/\bBarbell\b/gi, "barra")
    .replace(/\bCable\b/gi, "cabo")
    .replace(/\bMachine\b/gi, "máquina")
    .replace(/\bSmith\b/gi, "Smith")
    .replace(/\bKettlebell\b/gi, "kettlebell")
    .replace(/\bBand\b/gi, "elástico")
    .replace(/\bSeated\b/gi, "sentado")
    .replace(/\bStanding\b/gi, "em pé")
    .replace(/\bLying\b/gi, "deitado")
    .replace(/\bIncline\b/gi, "inclinado")
    .replace(/\bDecline\b/gi, "declinado")
    .replace(/\bSingle[- ]Arm\b/gi, "unilateral")
    .replace(/\bSingle[- ]Leg\b/gi, "unilateral")
    .replace(/\bOne[- ]Arm\b/gi, "unilateral")
    .replace(/\bOne[- ]Leg\b/gi, "unilateral")
    .replace(/\bWide[- ]Grip\b/gi, "pegada aberta")
    .replace(/\bClose[- ]Grip\b/gi, "pegada fechada")
    .replace(/\bAssisted\b/gi, "assistido")
    .replace(/\bWeighted\b/gi, "com carga")
    .replace(/\bBodyweight\b/gi, "peso do corpo")
    .replace(/\s+/g, " ")
    .trim();
  return n.charAt(0).toUpperCase() + n.slice(1);
}

function esToPt(text) {
  if (!text) return "";
  let out = text;
  for (const [re, rep] of phraseEsPt) out = out.replace(re, rep);
  return out.replace(/\s+/g, " ").trim();
}

function mapMuscles(primary = [], secondary = []) {
  const ordered = [];
  const seen = new Set();
  for (const m of [...primary, ...secondary]) {
    const mapped = muscleMap[m];
    if (mapped && !seen.has(mapped)) {
      seen.add(mapped);
      ordered.push(mapped);
    }
  }
  if (!ordered.length) ordered.push("pernas");
  return ordered;
}

function mapLevel(d) {
  if (d === "beginner") return "iniciante";
  if (d === "advanced") return "avancado";
  return "intermediario";
}

function mapPattern(ex) {
  if (ex.category === "plyometrics") return "pliometrico";
  if (ex.force_type === "static" || ex.category === "stretching") return "isometrico";
  if (ex.mechanic === "compound") return "composto";
  return "isolado";
}

function equipmentList(ex) {
  if (!ex.equipment) return [];
  if (Array.isArray(ex.equipment)) return ex.equipment.map((e) => String(e));
  return [String(ex.equipment)];
}

function mapEquipment(ex) {
  const list = equipmentList(ex);
  if (!list.length) {
    return ex.is_bodyweight ? ["Peso do corpo"] : ["Equipamento"];
  }
  return list.map((item) => {
    const key = item.toLowerCase();
    if (equipmentPt[key]) return equipmentPt[key];
    return key
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  });
}

/** Parque/estação: barra, argolas, paralelas — nunca misturar como “casa”. */
const parkKeywords = [
  "pull_up",
  "dip_station",
  "rings",
  "climbing_rope",
  "captains_chair",
  "parallel_bar",
];

/** IDs RepDB que são de estação/parque mesmo com equipamento “barbell” no JSON. */
const forceOutdoor = new Set([
  "inverted-row",
  "rings-inverted-row",
  "ring-row",
  "ring-dips",
  "ring-push-up",
  "ring-support-hold",
  "ring-l-sit",
  "ring-muscle-up",
  "ring-face-pull",
  "ring-dead-hang",
  "straight-bar-dips",
]);

function mapEnv(ex) {
  const eq = equipmentList(ex).map((e) => e.toLowerCase());
  const needsGym = eq.some((e) => gymKeywords.some((k) => e.includes(k)));
  const needsPark = eq.some((e) => parkKeywords.some((k) => e.includes(k)));
  const homeWeights = eq.some(
    (e) =>
      e.includes("band") ||
      e.includes("kettlebell") ||
      e.includes("dumbbell") ||
      e.includes("trx") ||
      e.includes("suspension") ||
      e.includes("medicine") ||
      e.includes("jump_rope"),
  );

  if (forceOutdoor.has(ex.id)) return ["outdoor"];

  // Parque: barra fixa, argolas, paralelas
  if (needsPark) return ["outdoor"];
  if (ex.is_bodyweight && eq.some((e) => e.includes("barbell") || e.includes("ez_bar"))) {
    return ["outdoor"];
  }

  // Academia: máquinas, barra olímpica com carga, cabo, smith…
  if (needsGym) return ["academia"];

  // Casa: peso do corpo no tapete/cadeira/parede, ou elástico/halter leve em casa
  if (ex.is_bodyweight || !eq.length) return ["indoor"];
  if (homeWeights) return ["academia", "indoor"];

  return ["academia"];
}

function mapPriority(ex) {
  let p = 50;
  if (ex.difficulty === "beginner") p -= 10;
  if (ex.difficulty === "advanced") p += 10;
  if (ex.category === "stretching") p += 20;
  if (ex.category === "olympic") p += 15;
  if (ex.mechanic === "compound" && ex.category === "strength") p -= 5;
  return p;
}

function ensureSteps(steps) {
  const cleaned = (steps || []).map((s) => String(s || "").trim()).filter(Boolean);
  while (cleaned.length < 3) {
    cleaned.push("Mantenha o controle do movimento e a respiração estável.");
  }
  return cleaned;
}

function convert(ex) {
  const name = translateName(tr(ex.name_en) || ex.name_en);
  // Prefer EN→PT cache; glossário BR no nome
  const summary = tr(ex.description_en) || esToPt(ex.description_es || "");
  const stepSource = ex.instructions_en?.length ? ex.instructions_en : ex.instructions_es;
  const tipSource = ex.tips_en?.length ? ex.tips_en : ex.tips_es || [];
  const steps = ensureSteps((stepSource || []).map((s) => tr(s)));
  const cues = tipSource.map((s) => tr(s)).filter(Boolean);
  /** @type {import('../src/types').Exercise} */
  const out = {
    id: ex.id,
    name,
    aliases: [ex.name_en, ex.id.replace(/-/g, " ")].filter(Boolean),
    env: mapEnv(ex),
    muscles: mapMuscles(ex.primary_muscles, ex.secondary_muscles),
    equipment: mapEquipment(ex),
    level: mapLevel(ex.difficulty),
    pattern: mapPattern(ex),
    loading: ex.is_bodyweight ? "corporal" : "externa",
    priority: mapPriority(ex),
    summary: summary || name,
    steps,
    cues: cues.length ? cues : ["Controle a descida e expire na fase de força."],
  };
  if (ex.variation_group) out.family = ex.variation_group;
  if (ex.category === "stretching") {
    out.kind = "alongamento";
    out.caution = "Alongamento suave: pare se sentir dor aguda.";
  } else {
    out.kind = "treino";
  }
  if (/^captains-chair-/.test(ex.id)) {
    out.equipment = ["Cadeira romana"];
    out.env = ["academia"];
  } else if (ex.id === "back-extension" || ex.id === "hyperextension-hold-bench") {
    out.equipment = ["Banco romano"];
    out.env = ["academia"];
  } else if (ex.id === "box-squat") {
    out.equipment = ["Caixote"];
    out.env = ["academia"];
  } else if (
    ["bench-dips", "bench-decline-plank-hold", "bench-leg-pull-in", "triceps-dip-hold-bench"].includes(
      ex.id,
    ) ||
    (ex.id.startsWith("bench-") &&
      out.equipment.every((item) => /peso do corpo|banco/i.test(item)))
  ) {
    out.equipment = ["Banco"];
    if (!out.env.includes("indoor")) out.env = [...out.env, "indoor"];
    if (!out.env.includes("academia")) out.env = [...out.env, "academia"];
  }
  return out;
}

const converted = repdb.map(convert);
fs.writeFileSync(outJson, JSON.stringify(converted, null, 0));
console.log("wrote", outJson, converted.length);

/** Mapa id → arquivos flat para o runtime. */
const mediaMap = {};
for (const ex of repdb) {
  const flat = ex.images?.flat;
  if (!flat) continue;
  const entry = {};
  if (flat.start) entry.start = flat.start.split("/").pop();
  if (flat.peak) entry.peak = flat.peak.split("/").pop();
  if (flat.main) entry.main = flat.main.split("/").pop();
  mediaMap[ex.id] = entry;
}
const mediaTs = `/** Gerado por scripts/import-repdb.mjs — não editar à mão. */
export const repdbMedia: Record<string, { start?: string; peak?: string; main?: string }> = ${JSON.stringify(mediaMap)};

/** Fotos free-exercise-db legadas para extras Lastro (quase não usadas). */
export const legacyPhotoIds: Record<string, string> = {};
`;
fs.writeFileSync(path.join(root, "src/data/repdbMedia.ts"), mediaTs);
console.log("wrote repdbMedia.ts", Object.keys(mediaMap).length);

// --- Lastro extras: parse current TS exercise dumps ---
function parseLastroExercises() {
  const files = ["upper.ts", "lower.ts", "calisthenics.ts"].map((f) =>
    path.join(root, "src/data/exercises/_archive", f),
  );
  const text = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const chunks = [];
  const re = /ex\(\{([\s\S]*?)\}\),/g;
  let m;
  while ((m = re.exec(text))) {
    const body = m[1];
    const id = body.match(/id:\s*"([^"]+)"/)?.[1];
    const name = body.match(/name:\s*"([^"]+)"/)?.[1];
    const aliasesRaw = body.match(/aliases:\s*\[([^\]]*)\]/)?.[1] || "";
    const aliases = [...aliasesRaw.matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    if (id && name) chunks.push({ id, name, aliases, raw: `ex({${body}})` });
  }
  return chunks;
}

const lastro = parseLastroExercises();
const repNorm = repdb.map((e) => ({
  id: e.id,
  tokens: new Set(norm(`${e.id} ${e.name_en} ${e.name_es || ""}`).split(" ")),
  name: norm(e.name_en),
}));

/** lastro needle → repdb needles (any) */
const synonymPairs = [
  ["flexao", "push up"],
  ["flexao", "push-ups"],
  ["barra fixa", "pull up"],
  ["barra pronada", "pull-up"],
  ["barra supinada", "chin-up"],
  ["barra australiana", "inverted row"],
  ["supino", "bench press"],
  ["agachamento", "squat"],
  ["remada", "row"],
  ["puxada", "lat pulldown"],
  ["puxada", "pulldown"],
  ["rosca", "curl"],
  ["prancha", "plank"],
  ["afundo", "lunge"],
  ["passada", "lunge"],
  ["panturrilha", "calf"],
  ["mergulho", "dip"],
  ["dips", "dip"],
  ["desenvolvimento", "shoulder press"],
  ["desenvolvimento", "overhead press"],
  ["desenvolvimento", "ohp"],
  ["elevacao lateral", "lateral raise"],
  ["elevacao frontal", "front raise"],
  ["crucifixo", "fly"],
  ["crossover", "cable fly"],
  ["crossover", "cable crossover"],
  ["burpee", "burpees"],
  ["burpee", "burpee"],
  ["polichinelo", "jumping jack"],
  ["hollow", "hollow"],
  ["pistol", "pistol"],
  ["wall sit", "wall sit"],
  ["bear crawl", "bear crawl"],
  ["bird dog", "bird dog"],
  ["dead bug", "dead bug"],
  ["mountain climber", "mountain climber"],
  ["handstand", "handstand"],
  ["parada", "handstand"],
  ["l sit", "l-sit"],
  ["front lever", "front lever"],
  ["back lever", "back lever"],
  ["planche", "planche"],
  ["dragon flag", "dragon flag"],
  ["shrimp", "shrimp"],
  ["nordico", "nordic"],
  ["muscle up", "muscle-up"],
  ["superman", "superman"],
  ["russian twist", "russian twist"],
  ["toes to bar", "toes-to-bar"],
  ["hiperextensao", "back extension"],
  ["stiff", "romanian deadlift"],
  ["stiff", "stiff-leg"],
  ["levantamento terra", "deadlift"],
  ["terra sumo", "sumo deadlift"],
  ["bom dia", "good morning"],
  ["leg press", "leg press"],
  ["extensora", "leg extension"],
  ["flexora", "leg curl"],
  ["abdutora", "hip abduction"],
  ["adutora", "hip adduction"],
  ["pelvica", "hip thrust"],
  ["pelvica", "glute bridge"],
  ["chute gluteo", "cable kickback"],
  ["face pull", "face pull"],
  ["encolhimento", "shrug"],
  ["pullover", "pullover"],
  ["peck deck", "pec deck"],
  ["pulldown braco reto", "straight arm pulldown"],
  ["abdominal maquina", "machine seated crunch"],
  ["abdominal cabo", "cable crunch"],
  ["roda abdominal", "ab wheel"],
  ["abdominal supra", "crunch"],
  ["abdominal infra", "reverse crunch"],
  ["abdominal obliquo", "oblique"],
  ["abdominal bicicleta", "bicycle crunch"],
  ["elevacao pernas", "lying leg raise"],
  ["elevacao joelhos", "hanging knee"],
  ["salto banco", "box jump"],
  ["step up", "step-up"],
  ["step-up", "step up"],
  ["voador inverso", "reverse fly"],
  ["apoio paralelas", "support hold"],
  ["passada livre", "walking lunge"],
];

/** Forced Lastro id → RepDB id when fuzzy fails */
const forcedMap = {
  burpee: "burpees",
  "levantamento-terra": "deadlift",
  "terra-sumo": "sumo-deadlift",
  "bom-dia": "good-morning",
  "crossover-alto": "cable-fly",
  "crossover-medio": "cable-fly",
  "crossover-baixo": "cable-fly",
  "pulldown-braco-reto": "straight-arm-pulldown",
  "elevacao-frontal": "dumbbell-front-raise",
  "voador-inverso": "machine-reverse-fly",
  passada: "barbell-lunge",
  "passada-livre": "bodyweight-reverse-lunge",
  "cadeira-abdutora": "hip-abduction",
  "cadeira-adutora": "hip-adduction",
  "chute-gluteo-cabo": "cable-kickback",
  "abdominal-maquina": "machine-seated-crunch",
  "abdominal-cabo": "cable-crunch",
  "roda-abdominal": "ab-wheel-rollout",
  "salto-banco": "box-jump",
  "step-up": "db-step-up-to-balance",
  "abdominal-supra": "crunches",
  "abdominal-infra": "reverse-crunches",
  "abdominal-obliquo": "heel-touches",
  "abdominal-bicicleta": "bicycle-crunch",
  "elevacao-pernas": "lying-leg-raise",
  "triceps-corda": "tricep-pushdown",
  "triceps-testa-barra": "skull-crusher",
  "triceps-coice": "tricep-kickback",
  "barra-escapular": "scapular-pull-ups",
  "barra-arqueiro": "archer-pull-ups",
  "flexao-spiderman": "spiderman-push-up",
  "dips-cadeira": "bench-dips",
  "l-sit-chao": "l-sit",
  "l-sit-paralelas": "l-sit",
};

/** Sempre manter estes do Lastro (progressão/variação sem par bom no RepDB). */
const keepAsExtras = new Set([
  "flexao-hindu",
  "flexao-escapular",
  "front-lever-tuck",
  "back-lever-tuck",
  "dragon-flag-negativo",
  "pistol-assistido",
  "apoio-paralelas",
  "parada-mao-parede",
  "muscle-up-negativo",
  "barra-australiana-supinada",
  "barra-australiana-pes-elevados",
]);

function scoreMatch(L, R) {
  const ltokens = new Set(norm(`${L.id} ${L.name} ${L.aliases.join(" ")}`).split(" "));
  let score = 0;
  for (const t of R.tokens) if (ltokens.has(t) && t.length > 2) score += 1;
  const lblob = norm(`${L.id} ${L.name} ${L.aliases.join(" ")}`);
  const rblob = R.name + " " + R.id;
  for (const [a, b] of synonymPairs) {
    if (lblob.includes(a) && (rblob.includes(b) || norm(b).split(" ").every((w) => R.tokens.has(w)))) {
      score += 3;
    }
  }
  if (L.id === R.id) score += 20;
  return score;
}

const matched = [];
const unmatched = [];
const repById = new Map(repdb.map((e) => [e.id, e]));
for (const L of lastro) {
  if (keepAsExtras.has(L.id)) {
    unmatched.push(L);
    continue;
  }
  if (forcedMap[L.id] && repById.has(forcedMap[L.id])) {
    matched.push({ lastro: L.id, repdb: forcedMap[L.id], score: 100 });
    continue;
  }
  let best = null;
  let bestScore = 0;
  for (const R of repNorm) {
    const s = scoreMatch(L, R);
    if (s > bestScore) {
      bestScore = s;
      best = R;
    }
  }
  if (best && bestScore >= 3) matched.push({ lastro: L.id, repdb: best.id, score: bestScore });
  else unmatched.push(L);
}

fs.writeFileSync(outMatch, JSON.stringify({ matched, unmatchedIds: unmatched.map((u) => u.id) }, null, 2));
console.log("matched", matched.length, "extras", unmatched.length);

// Build lastro-extras.ts by extracting full ex({...}) blocks for unmatched ids
const unmatchedIds = new Set(unmatched.map((u) => u.id));
const sourceFiles = ["upper.ts", "lower.ts", "calisthenics.ts"];
const blocks = [];
for (const file of sourceFiles) {
  const text = fs.readFileSync(path.join(root, "src/data/exercises/_archive", file), "utf8");
  const re = /ex\(\{([\s\S]*?)\}\),/g;
  let m;
  while ((m = re.exec(text))) {
    const id = m[1].match(/id:\s*"([^"]+)"/)?.[1];
    if (id && unmatchedIds.has(id)) blocks.push(`  ex({${m[1]}})`);
  }
}

const extraEnv = {
  "flexao-hindu": '["indoor"]',
  "flexao-escapular": '["indoor"]',
  "parada-mao-parede": '["indoor"]',
  "apoio-paralelas": '["outdoor"]',
  "barra-australiana-supinada": '["indoor"]',
  "barra-australiana-pes-elevados": '["indoor"]',
  "muscle-up-negativo": '["outdoor"]',
  "front-lever-tuck": '["outdoor"]',
  "back-lever-tuck": '["outdoor"]',
  "pistol-assistido": '["indoor"]',
  "dragon-flag-negativo": '["indoor"]',
};

const patchedBlocks = blocks.map((block) => {
  const id = block.match(/id:\s*"([^"]+)"/)?.[1];
  const env = id && extraEnv[id];
  if (!env) return block;
  return block.replace(/env:\s*\[[^\]]*\]/, `env: ${env}`);
});

const extrasTs = `import type { Exercise } from "../../types";
import { ex } from "./create";

/** Exercícios do Lastro sem equivalente claro no RepDB free. */
export const lastroExtras: Exercise[] = [
${patchedBlocks.join(",\n")},
];
`;
fs.writeFileSync(outExtras, extrasTs);
console.log("wrote", outExtras, patchedBlocks.length);
