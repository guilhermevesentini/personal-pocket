import {
  goalNutrition,
  mealSlotOrder,
  mealSlotShare,
  mealsForGoal,
  type MealSlot,
  type MealTemplate,
} from "../data/meals";
import type { CustomWorkout, Profile } from "../types";
import {
  bmi,
  bmrKcal,
  intakeTargetKcal,
  proteinPerKg,
  tdeeKcal,
  workoutBurnKcal,
} from "./body";
import { mondayIndex } from "./dates";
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

/**
 * Monta a orientação do dia: meta kcal/macros + 4 refeições,
 * usando biometria do perfil, objetivo e o treino marcado na semana.
 */
export function nutritionDayPlan(
  profile: Profile,
  week: (string | null)[],
  customs: CustomWorkout[],
  date = new Date(),
): NutritionDayPlan {
  const meta = goalNutrition[profile.goal];
  const bmr = bmrKcal(profile);
  const tdee = tdeeKcal(profile);
  const baseKcal = intakeTargetKcal(profile);

  const plannedRef = week[mondayIndex(date)] ?? null;
  const planned = plannedRef ? resolveWorkout(plannedRef, customs, profile.place) : null;
  const workoutMinutes = planned
    ? estimateMinutes(planned.exerciseIds, profile.goal, profile)
    : 0;
  const burn = workoutBurnKcal(profile.weightKg, workoutMinutes, profile.goal);

  const targetKcal = Math.round(meta.refuelWorkout ? baseKcal + burn : baseKcal);

  const proteinG = Math.round(profile.weightKg * proteinPerKg(profile.goal));
  const proteinKcal = proteinG * 4;
  const fatG = Math.round((targetKcal * meta.fat) / 9);
  const fatKcal = fatG * 9;
  const carbsG = Math.max(0, Math.round((targetKcal - proteinKcal - fatKcal) / 4));

  const seed = daySeed(date);
  const meals: DayMealSuggestion[] = mealSlotOrder.map((slot, slotIndex) => {
    const share = mealSlotShare[slot];
    const mealKcal = Math.round(targetKcal * share);
    const template = pickTemplate(mealsForGoal(profile.goal, slot), seed, slotIndex);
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
    workoutMinutes,
    workoutName: planned?.name ?? null,
    refuelWorkout: meta.refuelWorkout,
    proteinG,
    carbsG,
    fatG,
    tip: meta.tip,
    meals,
  };
}
