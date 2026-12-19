import type { GoalId, IntensityId, Profile } from "../types";

const allGoals: GoalId[] = [
  "hipertrofia",
  "forca",
  "definicao",
  "emagrecimento",
  "resistencia",
  "mobilidade",
];

/** Objetivo de circulação, flexibilidade e articulações: fica sozinho. */
export function isMobilityOnly(goals: GoalId[]) {
  const list = normalizeGoals(goals);
  return list.length === 1 && list[0] === "mobilidade";
}

export function isGoalId(value: unknown): value is GoalId {
  return typeof value === "string" && allGoals.includes(value as GoalId);
}

/** Garante pelo menos um objetivo e sincroniza o campo `goal` principal. */
export function normalizeGoals(goals: unknown, fallback?: GoalId): GoalId[] {
  const list = Array.isArray(goals)
    ? [...new Set(goals.filter(isGoalId))]
    : [];
  if (list.length) return list;
  return [fallback && isGoalId(fallback) ? fallback : "hipertrofia"];
}

export function withGoals(goals: GoalId[]): Pick<Profile, "goal" | "goals"> {
  const next = normalizeGoals(goals);
  return { goals: next, goal: next[0]! };
}

export function toggleGoal(current: GoalId[], id: GoalId): GoalId[] {
  if (id === "mobilidade") {
    return current.length === 1 && current[0] === "mobilidade" ? current : ["mobilidade"];
  }
  const withoutMobility = current.filter((item) => item !== "mobilidade");
  const base = withoutMobility.length
    ? withoutMobility
    : current.filter((item) => item !== "mobilidade");
  const has = base.includes(id);
  if (has) {
    if (base.length <= 1) return base.length ? base : [id];
    return base.filter((item) => item !== id);
  }
  return [...base, id];
}

export function isIntensityId(value: unknown): value is IntensityId {
  return value === "suave" || value === "moderado" || value === "intenso";
}

export function normalizeIntensity(value: unknown): IntensityId {
  return isIntensityId(value) ? value : "moderado";
}

/** Média dos deltas calóricos dos objetivos selecionados. */
export function blendedGoalDelta(goals: GoalId[], deltas: Record<GoalId, number>) {
  const list = normalizeGoals(goals);
  const sum = list.reduce((total, id) => total + deltas[id], 0);
  return sum / list.length;
}

export function hasGoal(goals: GoalId[], id: GoalId) {
  return normalizeGoals(goals).includes(id);
}

/** Objetivo “dominante” para regras de sugestão (emagrecimento > definição > força > resto). */
export function dominantSuggestGoal(goals: GoalId[]): GoalId {
  const list = normalizeGoals(goals);
  const order: GoalId[] = [
    "emagrecimento",
    "definicao",
    "forca",
    "hipertrofia",
    "resistencia",
    "mobilidade",
  ];
  return order.find((id) => list.includes(id)) ?? list[0]!;
}
