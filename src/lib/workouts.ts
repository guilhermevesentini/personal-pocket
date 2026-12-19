import { exerciseMap, isStretch } from "../data/exercises";
import { defaultGearForPlace, exerciseFitsContext } from "../data/gear";
import { presetMap } from "../data/presets";
import { prescribe } from "../data/prescriptions";
import type { CustomWorkout, Env, GearId, GoalId, Profile, ResolvedWorkout } from "../types";

export function resolveWorkout(
  ref: string,
  customs: CustomWorkout[],
  placeHint?: Env,
): ResolvedWorkout | null {
  if (ref.startsWith("preset:")) {
    const preset = presetMap.get(ref.slice("preset:".length));
    if (!preset) return null;
    return {
      ref,
      name: preset.name,
      goal: preset.goal,
      place: preset.place,
      focuses: preset.focuses,
      level: preset.level,
      exerciseIds: preset.exerciseIds,
      blurb: preset.blurb,
      source: preset.source,
    };
  }
  if (ref.startsWith("custom:")) {
    const custom = customs.find((item) => item.id === ref.slice("custom:".length));
    if (!custom) return null;
    return {
      ref,
      customId: custom.id,
      name: custom.name,
      goal: custom.goal,
      place: custom.place,
      focuses: custom.focuses,
      exerciseIds: custom.exerciseIds,
      note: custom.note,
    };
  }
  if (ref.startsWith("solo:")) {
    const exercise = exerciseMap.get(ref.slice("solo:".length));
    if (!exercise) return null;
    const place =
      placeHint && exercise.env.includes(placeHint) ? placeHint : exercise.env[0];
    return {
      ref,
      name: exercise.name,
      goal: "hipertrofia",
      place,
      focuses: [exercise.muscles[0]],
      exerciseIds: [exercise.id],
      blurb: "Série avulsa para consultar e executar na hora.",
    };
  }
  return null;
}

type PrescribeProfile = Pick<Profile, "age" | "intensity" | "goals" | "goal"> | null | undefined;

export function estimateMinutes(
  ids: string[],
  goal: GoalId,
  profile?: PrescribeProfile,
) {
  let seconds = 0;
  let count = 0;
  for (const id of ids) {
    const exercise = exerciseMap.get(id);
    if (!exercise) continue;
    count += 1;
    const prescription = prescribe(exercise, goal, profile);
    seconds += prescription.sets * 35 + Math.max(0, prescription.sets - 1) * prescription.restSec + 45;
  }
  if (count === 0) return 0;
  return Math.max(15, Math.round(seconds / 60));
}

export function unfitWorkoutMoves(
  ids: string[],
  place: Env,
  gear?: GearId[],
) {
  const owned = gear?.length ? gear : defaultGearForPlace(place);
  return ids.filter((id) => {
    const exercise = exerciseMap.get(id);
    if (!exercise || isStretch(exercise)) return false;
    return !exerciseFitsContext(exercise, place, owned);
  });
}

export function totalSets(
  ids: string[],
  goal: GoalId,
  profile?: PrescribeProfile,
) {
  return ids.reduce((sum, id) => {
    const exercise = exerciseMap.get(id);
    return sum + (exercise ? prescribe(exercise, goal, profile).sets : 0);
  }, 0);
}
