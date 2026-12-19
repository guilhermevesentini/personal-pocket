import type { GoalId, Level, Profile, SexId } from "../types";
import { blendedGoalDelta, normalizeGoals } from "./goals";

export const sexLabel: Record<SexId, string> = {
  masc: "Masculino",
  fem: "Feminino",
};

/** Defaults seguros para perfis antigos sem biometria. */
export const defaultBody = {
  age: 28,
  weightKg: 70,
  heightCm: 170,
  sex: "masc" as SexId,
};

export function clampAge(value: number) {
  return Math.min(90, Math.max(14, Math.round(value)));
}

export function clampWeight(value: number) {
  return Math.min(250, Math.max(35, Math.round(value * 10) / 10));
}

export function clampHeight(value: number) {
  return Math.min(230, Math.max(130, Math.round(value)));
}

export function parseBodyNumber(raw: string, fallback: number) {
  const n = Number(String(raw).replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

/** Mifflin–St Jeor (kcal/dia em repouso). */
export function bmrKcal(profile: Pick<Profile, "sex" | "weightKg" | "heightCm" | "age">) {
  const base = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age;
  return Math.round(profile.sex === "masc" ? base + 5 : base - 161);
}

/** Fator de atividade pela frequência semanal + nível. */
export function activityFactor(daysPerWeek: Profile["daysPerWeek"], level: Level) {
  const byDays: Record<Profile["daysPerWeek"], number> = {
    3: 1.375,
    4: 1.46,
    5: 1.55,
    6: 1.65,
  };
  const levelBump = level === "avancado" ? 0.05 : level === "iniciante" ? -0.03 : 0;
  return byDays[daysPerWeek] + levelBump;
}

/** Gasto diário estimado sem contar a sessão extra do dia. */
export function tdeeKcal(profile: Profile) {
  return Math.round(bmrKcal(profile) * activityFactor(profile.daysPerWeek, profile.level));
}

const goalDelta: Record<GoalId, number> = {
  hipertrofia: 300,
  forca: 200,
  definicao: -250,
  emagrecimento: -450,
  resistencia: 100,
  mobilidade: 0,
};

/** Meta de ingestão do dia (antes do ajuste fino do treino do dia). */
export function intakeTargetKcal(profile: Profile) {
  const delta = blendedGoalDelta(normalizeGoals(profile.goals, profile.goal), goalDelta);
  const raw = tdeeKcal(profile) + delta;
  const floor = profile.sex === "fem" ? 1400 : 1600;
  return Math.max(floor, raw);
}

/** Proteína g/kg conforme objetivo (média se houver vários). */
export function proteinPerKg(goal: GoalId, goals?: GoalId[]) {
  const map: Record<GoalId, number> = {
    hipertrofia: 2.0,
    forca: 1.8,
    definicao: 2.2,
    emagrecimento: 2.2,
    resistencia: 1.6,
    mobilidade: 1.4,
  };
  const list = normalizeGoals(goals, goal);
  const avg = list.reduce((sum, id) => sum + map[id], 0) / list.length;
  return Math.round(avg * 10) / 10;
}

export function bmi(profile: Pick<Profile, "weightKg" | "heightCm">) {
  const m = profile.heightCm / 100;
  return Math.round((profile.weightKg / (m * m)) * 10) / 10;
}

/**
 * MET aproximado de musculação/calistenia × peso × horas.
 * Mais fiel ao gasto real do que um fator fixo por minuto.
 */
export function workoutBurnKcal(
  weightKg: number,
  minutes: number,
  goal: GoalId,
  goals?: GoalId[],
) {
  if (minutes <= 0) return 0;
  const met: Record<GoalId, number> = {
    hipertrofia: 6,
    forca: 5.5,
    definicao: 6.5,
    emagrecimento: 7,
    resistencia: 7.5,
    mobilidade: 3.5,
  };
  const list = normalizeGoals(goals, goal);
  const avg = list.reduce((sum, id) => sum + met[id], 0) / list.length;
  return Math.round(avg * weightKg * (minutes / 60));
}

/**
 * Ajuste de volume/descanso por idade:
 * 40+ descansa um pouco mais; 50+ reduz 1 série nos compostos.
 */
export function ageTrainingAdjust(age: number) {
  return {
    restMult: age >= 55 ? 1.25 : age >= 40 ? 1.12 : 1,
    dropCompoundSet: age >= 50,
    effortNote:
      age >= 50
        ? " Com 50+, priorize amplitude limpa e recupere bem entre as séries."
        : age >= 40
          ? " Com 40+, alongue o descanso se a técnica começar a falhar."
          : "",
  };
}
