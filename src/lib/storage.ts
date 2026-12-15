import { normalizeGear } from "../data/gear";
import {
  clampAge,
  clampHeight,
  clampWeight,
  defaultBody,
} from "./body";
import { normalizeSession } from "./session";
import type {
  ActiveSession,
  Env,
  GoalId,
  Level,
  Muscle,
  Persisted,
  Profile,
  SexId,
  Vote,
} from "../types";

const KEY = "personal-pocket.v1";
const LEGACY_KEY = "lastro.v1";

const goals: GoalId[] = ["hipertrofia", "forca", "definicao", "emagrecimento", "resistencia"];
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
  if (!goals.includes(raw.goal as GoalId)) return null;
  const daysPerWeek = asDays(raw.daysPerWeek);
  if (!daysPerWeek) return null;

  const focuses = Array.isArray(raw.focuses)
    ? raw.focuses.filter((item): item is Muscle => muscles.includes(item as Muscle))
    : [];
  const fullBody = Boolean(raw.fullBody) || focuses.length === 0;

  const place = places.includes(raw.place as Env) ? (raw.place as Env) : "academia";
  const sexRaw = (raw as { sex?: unknown }).sex;
  const sex: SexId = sexRaw === "fem" || sexRaw === "masc" ? sexRaw : defaultBody.sex;
  const ageNum = Number((raw as { age?: unknown }).age);
  const weightNum = Number((raw as { weightKg?: unknown }).weightKg);
  const heightNum = Number((raw as { heightCm?: unknown }).heightCm);

  return {
    name: typeof raw.name === "string" ? raw.name.slice(0, 40) : "",
    goal: raw.goal as GoalId,
    place,
    gear: normalizeGear((raw as { gear?: unknown }).gear, place),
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
      logs: Array.isArray(data.logs) ? data.logs : [],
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
