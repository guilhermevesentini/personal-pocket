import {
  goalNutrition,
  mealSlotOrder,
  mealSlotShare,
  mealsForGoal,
  type MealSlot,
  type MealTemplate,
} from "../data/meals";
import type { CustomWorkout, LogEntry, Profile } from "../types";
import {
  bmi,
  bmrKcal,
  intakeTargetKcal,
  proteinPerKg,
  tdeeKcal,
  workoutBurnKcal,
} from "./body";
import { dateKey, mondayIndex } from "./dates";
import { normalizeGoals } from "./goals";
import { estimateMinutes, resolveWorkout } from "./workouts";

export type DayMealSuggestion = {
  slot: MealSlot;
  title: string;
  kcal: number;
  items: { name: string; portion: string }[];
  tip?: string;
  templateId: string;
};

export type NutritionDayPlan = {
  targetKcal: number;
  baseKcal: number;
  bmrKcal: number;
  tdeeKcal: number;
  bmi: number;
  workoutBurnKcal: number;
  workoutMinutes: number;
  workoutName: string | null;
  refuelWorkout: boolean;
  trainedToday: boolean;
  /** Calorias que a pessoa ainda pode ingerir hoje (meta do dia; sem log de refeições). */
  remainingKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  tip: string;
  meals: DayMealSuggestion[];
};

function pickTemplate(templates: MealTemplate[], daySeed: number, slotIndex: number): MealTemplate {
  const list = templates.length ? templates : mealsForGoal("hipertrofia", mealSlotOrder[slotIndex]!);
  const index = Math.abs(daySeed + slotIndex * 17) % list.length;
  return list[index]!;
}

/** Escala a porção textual de forma simples quando a meta da refeição foge da base. */
function scalePortion(portion: string, factor: number): string {
  if (factor >= 0.9 && factor <= 1.1) return portion;
  if (factor > 1.15) return `${portion} (porção cheia)`;
  if (factor < 0.85) return `${portion} (porção menor)`;
  return portion;
}

function daySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function blendNutrition(goals: Profile["goals"], primary: Profile["goal"]) {
  const list = normalizeGoals(goals, primary);
  const rows = list.map((id) => goalNutrition[id]);
  const fat = rows.reduce((sum, row) => sum + row.fat, 0) / rows.length;
  const refuelWorkout = rows.some((row) => row.refuelWorkout);
  const tip =
    list.length === 1
      ? rows[0]!.tip
      : `Metas combinadas (${list.length} objetivos). ${rows[0]!.tip}`;
  return { fat, refuelWorkout, tip, primary: list[0]! };
}

/**
 * Monta a orientação do dia: meta kcal/macros + 4 refeições,
 * usando biometria do perfil, objetivos e o treino marcado na semana.
 */
export function nutritionDayPlan(
  profile: Profile,
  week: (string | null)[],
  customs: CustomWorkout[],
  date = new Date(),
  logs: LogEntry[] = [],
): NutritionDayPlan {
  const meta = blendNutrition(profile.goals, profile.goal);
  const bmr = bmrKcal(profile);
  const tdee = tdeeKcal(profile);
  const baseKcal = intakeTargetKcal(profile);

  const plannedRef = week[mondayIndex(date)] ?? null;
  const planned = plannedRef ? resolveWorkout(plannedRef, customs, profile.place) : null;
  const workoutMinutes = planned
    ? estimateMinutes(planned.exerciseIds, profile.goal, profile)
    : 0;
  const plannedBurn = workoutBurnKcal(
    profile.weightKg,
    workoutMinutes,
    profile.goal,
    profile.goals,
  );

  const today = dateKey(date);
  const todayLogs = logs.filter((log) => log.date === today);
  const trainedToday = todayLogs.length > 0;
  const loggedBurn = todayLogs.reduce((sum, log) => {
    const minutes = log.minutes > 0 ? log.minutes : workoutMinutes;
    return (
      sum +
      workoutBurnKcal(profile.weightKg, minutes, log.goal, profile.goals)
    );
  }, 0);

  const burn = trainedToday ? Math.max(loggedBurn, plannedBurn) : plannedBurn;
  const targetKcal = Math.round(
    meta.refuelWorkout && (trainedToday || planned)
      ? baseKcal + burn
      : baseKcal,
  );
  const remainingKcal = targetKcal;

  const proteinG = Math.round(profile.weightKg * proteinPerKg(profile.goal, profile.goals));
  const proteinKcal = proteinG * 4;
  const fatG = Math.round((targetKcal * meta.fat) / 9);
  const fatKcal = fatG * 9;
  const carbsG = Math.max(0, Math.round((targetKcal - proteinKcal - fatKcal) / 4));

  const seed = daySeed(date);
  const meals: DayMealSuggestion[] = mealSlotOrder.map((slot, slotIndex) => {
    const share = mealSlotShare[slot];
    const mealKcal = Math.round(targetKcal * share);
    const template = pickTemplate(mealsForGoal(meta.primary, slot), seed, slotIndex);
    const factor = template.baseKcal > 0 ? mealKcal / template.baseKcal : 1;
    return {
      slot,
      title: template.title,
      kcal: mealKcal,
      templateId: template.id,
      tip: template.tip,
      items: template.items.map((item) => ({
        name: item.name,
        portion: scalePortion(item.portion, factor),
      })),
    };
  });

  return {
    targetKcal,
    baseKcal,
    bmrKcal: bmr,
    tdeeKcal: tdee,
    bmi: bmi(profile),
    workoutBurnKcal: burn,
    workoutMinutes: trainedToday
      ? todayLogs.reduce((sum, log) => sum + log.minutes, 0) || workoutMinutes
      : workoutMinutes,
    workoutName: trainedToday
      ? todayLogs[0]?.name ?? planned?.name ?? null
      : planned?.name ?? null,
    refuelWorkout: meta.refuelWorkout,
    trainedToday,
    remainingKcal,
    proteinG,
    carbsG,
    fatG,
    tip: meta.tip,
    meals,
  };
}
