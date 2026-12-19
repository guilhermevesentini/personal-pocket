import { detectGearKit, normalizeGear } from "../data/gear";
import {
  clampAge,
  clampHeight,
  clampWeight,
  defaultBody,
} from "./body";
import { normalizeGoals, normalizeIntensity, withGoals } from "./goals";
import { normalizeSession } from "./session";
import type {
  ActiveSession,
  Env,
  GearKitId,
  GoalId,
  Level,
  LogEntry,
  LogExercise,
  Muscle,
  Persisted,
  Profile,
  SexId,
  Vote,
} from "../types";

const gearKits: GearKitId[] = [
  "academia_completa",
  "parque_completo",
  "peso_corpo",
  "personalizado",
];

const KEY = "personal-pocket.v1";
const LEGACY_KEY = "lastro.v1";

const goals: GoalId[] = [
  "hipertrofia",
  "forca",
  "definicao",
  "emagrecimento",
  "resistencia",
  "mobilidade",
];
const places: Env[] = ["academia", "indoor", "outdoor"];
const levels: Level[] = ["iniciante", "intermediario", "avancado"];
const muscles: Muscle[] = [
  "peito",
  "costas",
  "ombro",
  "biceps",
  "triceps",
  "abdomen",
  "pernas",
  "gluteos",
  "panturrilha",
];

function normalizeVotes(value: unknown): Record<string, Vote> {
  if (!value || typeof value !== "object") return {};
  const out: Record<string, Vote> = {};
  for (const [key, vote] of Object.entries(value as Record<string, unknown>)) {
    if ((vote === "like" || vote === "dislike") && key) out[key] = vote;
  }
  return out;
}

function normalizeLogExercises(value: unknown): LogExercise[] | undefined {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  const list = value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const raw = item as Partial<LogExercise>;
      if (typeof raw.id !== "string" || typeof raw.name !== "string") return null;
      const doneSets = Number(raw.doneSets);
      const totalSets = Number(raw.totalSets);
      return {
        id: raw.id,
        name: raw.name,
        doneSets: Number.isFinite(doneSets) ? Math.max(0, doneSets) : 0,
        totalSets: Number.isFinite(totalSets) ? Math.max(0, totalSets) : 0,
      };
    })
    .filter((item): item is LogExercise => Boolean(item));
  return list.length ? list : undefined;
}

function normalizeLogs(value: unknown): LogEntry[] {
  if (!Array.isArray(value)) return [];
  const logs: LogEntry[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Partial<LogEntry>;
    if (
      typeof raw.id !== "string" ||
      typeof raw.date !== "string" ||
      typeof raw.ref !== "string" ||
      typeof raw.name !== "string" ||
      !goals.includes(raw.goal as GoalId)
    ) {
      continue;
    }
    const doneSets = Number(raw.doneSets);
    const totalSets = Number(raw.totalSets);
    const minutes = Number(raw.minutes);
    const exercises = normalizeLogExercises(raw.exercises);
    const entry: LogEntry = {
      id: raw.id,
      date: raw.date,
      ref: raw.ref,
      name: raw.name,
      goal: raw.goal as GoalId,
      doneSets: Number.isFinite(doneSets) ? doneSets : 0,
      totalSets: Number.isFinite(totalSets) ? totalSets : 0,
      minutes: Number.isFinite(minutes) ? minutes : 0,
    };
    if (exercises) entry.exercises = exercises;
    logs.push(entry);
  }
  return logs;
}

export function emptyState(): Persisted {
  return {
    profile: null,
    customs: [],
    week: [null, null, null, null, null, null, null],
    weekNote: "",
    logs: [],
    session: null,
    sound: true,
    exerciseVotes: {},
    workoutVotes: {},
  };
}

function asDays(value: unknown): Profile["daysPerWeek"] | null {
  const days = typeof value === "string" ? Number(value) : value;
  if (days === 3 || days === 4 || days === 5 || days === 6) return days;
  return null;
}

function normalizeProfile(value: unknown): Profile | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<Profile>;
  const synced = withGoals(normalizeGoals(raw.goals, raw.goal));
  if (!goals.includes(synced.goal)) return null;
  const daysPerWeek = asDays(raw.daysPerWeek);
  if (!daysPerWeek) return null;

  const focuses = Array.isArray(raw.focuses)
    ? raw.focuses.filter((item): item is Muscle => muscles.includes(item as Muscle))
    : [];
  const fullBody = Boolean(raw.fullBody) || focuses.length === 0;

  const place = places.includes(raw.place as Env) ? (raw.place as Env) : "academia";
  const gear = normalizeGear((raw as { gear?: unknown }).gear, place);
  const kitRaw = (raw as { gearKit?: unknown }).gearKit;
  const gearKit = gearKits.includes(kitRaw as GearKitId)
    ? (kitRaw as GearKitId)
    : detectGearKit(place, gear);
  const sexRaw = (raw as { sex?: unknown }).sex;
  const sex: SexId = sexRaw === "fem" || sexRaw === "masc" ? sexRaw : defaultBody.sex;
  const ageNum = Number((raw as { age?: unknown }).age);
  const weightNum = Number((raw as { weightKg?: unknown }).weightKg);
  const heightNum = Number((raw as { heightCm?: unknown }).heightCm);

  return {
    name: typeof raw.name === "string" ? raw.name.slice(0, 40) : "",
    goal: synced.goal,
    goals: synced.goals,
    intensity: normalizeIntensity((raw as { intensity?: unknown }).intensity),
    place,
    gearKit,
    gear,
    level: levels.includes(raw.level as Level) ? (raw.level as Level) : "iniciante",
    fullBody,
    focuses: fullBody ? [] : focuses,
    daysPerWeek,
    age: Number.isFinite(ageNum) ? clampAge(ageNum) : defaultBody.age,
    weightKg: Number.isFinite(weightNum) ? clampWeight(weightNum) : defaultBody.weightKg,
    heightCm: Number.isFinite(heightNum) ? clampHeight(heightNum) : defaultBody.heightCm,
    sex,
  };
}

export function loadState(): Persisted {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return emptyState();
    const data = JSON.parse(raw) as Partial<Persisted>;
    const week = Array.isArray(data.week) ? data.week.slice(0, 7) : [];
    while (week.length < 7) week.push(null);
    return {
      profile: normalizeProfile(data.profile),
      customs: Array.isArray(data.customs) ? data.customs : [],
      week: week.map((slot) => (typeof slot === "string" ? slot : null)),
      weekNote: typeof data.weekNote === "string" ? data.weekNote : "",
      logs: normalizeLogs(data.logs),
      session: data.session ? normalizeSession(data.session as ActiveSession) : null,
      sound: data.sound !== false,
      exerciseVotes: normalizeVotes(data.exerciseVotes),
      workoutVotes: normalizeVotes(data.workoutVotes),
    };
  } catch {
    return emptyState();
  }
}

export function saveState(state: Persisted) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Não foi possível salvar no navegador", error);
  }
}
