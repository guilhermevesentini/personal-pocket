import { exerciseMap, exercises, isStretch } from "../data/exercises";
import { defaultGearForPlace, exerciseFitsGear } from "../data/gear";
import type { Env, Exercise, GearId, Muscle, StretchPhase } from "../types";

const warmupHint =
  /switch|rock|swing|flow|pedal|cat-cow|gato|vaca|inchworm|world|maior|torção|twist|mobil/i;
const cooldownHint = /alongamento|stretch|pose|postura|fold|flexor|pigeon|sapo|borboleta/i;

export function stretchHoldSec(phase: StretchPhase) {
  return phase === "pre" ? 30 : 40;
}

function stretchFits(exercise: Exercise, place: Env, gear: GearId[]) {
  if (!isStretch(exercise)) return false;
  if (!exerciseFitsGear(exercise.equipment, gear)) return false;
  if (exerciseFitsGear(exercise.equipment, ["corporal"])) return true;
  return exercise.env.includes(place) || place === "academia";
}

function workoutMuscles(exerciseIds: string[]): { primary: Muscle[]; all: Muscle[] } {
  const primary = new Set<Muscle>();
  const all = new Set<Muscle>();
  for (const id of exerciseIds) {
    const exercise = exerciseMap.get(id);
    if (!exercise || isStretch(exercise)) continue;
    if (exercise.muscles[0]) primary.add(exercise.muscles[0]);
    if (exercise.muscles[0]) all.add(exercise.muscles[0]);
    if (exercise.muscles[1]) all.add(exercise.muscles[1]);
  }
  return { primary: [...primary], all: [...all] };
}

function scoreStretch(
  exercise: Exercise,
  muscles: { primary: Muscle[]; all: Muscle[] },
  phase: StretchPhase,
  levelRank: number,
) {
  const primaryOverlap = exercise.muscles.filter((muscle) => muscles.primary.includes(muscle)).length;
  const secondaryOverlap = exercise.muscles.filter(
    (muscle) => muscles.all.includes(muscle) && !muscles.primary.includes(muscle),
  ).length;
  const primaryHit = muscles.primary.includes(exercise.muscles[0]) ? 16 : 0;
  const synergistHit = muscles.all.includes(exercise.muscles[0]) ? 6 : 0;
  const specificity = Math.max(0, 5 - exercise.muscles.length);
  const blob = `${exercise.id} ${exercise.name} ${exercise.aliases.join(" ")}`;
  const phaseBias =
    phase === "pre"
      ? warmupHint.test(blob)
        ? 5
        : 0
      : cooldownHint.test(blob) && !warmupHint.test(blob)
        ? 4
        : 0;
  const neckPenalty = /neck|pescoco|pescoço|queixo/i.test(blob) ? 20 : 0;
  const levelPenalty = exercise.level === "avancado" && levelRank < 2 ? 6 : 0;
  return (
    primaryOverlap * 8 +
    secondaryOverlap * 2 +
    primaryHit +
    synergistHit +
    specificity +
    phaseBias -
    exercise.priority / 40 -
    neckPenalty -
    levelPenalty
  );
}

export function pickStretches(opts: {
  exerciseIds: string[];
  place: Env;
  gear?: GearId[];
  phase: StretchPhase;
  level?: Exercise["level"];
  count?: number;
}): Exercise[] {
  const gear = opts.gear?.length ? opts.gear : defaultGearForPlace(opts.place);
  const muscles = workoutMuscles(opts.exerciseIds);
  const levelRank = opts.level === "avancado" ? 2 : opts.level === "intermediario" ? 1 : 0;
  const count = opts.count ?? (opts.phase === "pre" ? 4 : 5);
  const fitted = exercises
    .filter((exercise) => stretchFits(exercise, opts.place, gear))
    .filter((exercise) => {
      const rank = exercise.level === "avancado" ? 2 : exercise.level === "intermediario" ? 1 : 0;
      return rank <= levelRank;
    });
  const related = fitted.filter((exercise) =>
    exercise.muscles.some(
      (muscle) => muscles.primary.includes(muscle) || muscles.all.includes(muscle),
    ),
  );
  const pool = (related.length >= 3 ? related : fitted)
    .map((exercise) => ({
      exercise,
      score: scoreStretch(exercise, muscles, opts.phase, levelRank),
    }))
    .sort((a, b) => b.score - a.score || a.exercise.name.localeCompare(b.exercise.name, "pt-BR"));

  const picked: Exercise[] = [];
  const used = new Set<string>();
  const families = new Set<string>();

  function familyOf(exercise: Exercise) {
    return (exercise.family ?? exercise.id).replace(/-flow$/i, "").replace(/-stretch$/i, "");
  }

  function take(list: typeof pool) {
    for (const item of list) {
      if (picked.length >= count) break;
      if (used.has(item.exercise.id)) continue;
      const family = familyOf(item.exercise);
      if (families.has(family)) continue;
      picked.push(item.exercise);
      used.add(item.exercise.id);
      families.add(family);
    }
  }

  for (const muscle of muscles.primary) {
    if (picked.length >= count) break;
    const open = pool.filter((item) => {
      if (used.has(item.exercise.id)) return false;
      return !families.has(familyOf(item.exercise));
    });
    const match =
      open.find((item) => item.exercise.muscles[0] === muscle) ??
      open.find((item) => item.exercise.muscles.includes(muscle));
    if (match) {
      picked.push(match.exercise);
      used.add(match.exercise.id);
      families.add(familyOf(match.exercise));
    }
  }
  take(pool);
  return picked;
}

export function stretchesForWorkout(
  exerciseIds: string[],
  place: Env,
  gear: GearId[] | undefined,
  phase: StretchPhase,
  level?: Exercise["level"],
) {
  return pickStretches({ exerciseIds, place, gear, phase, level }).map((exercise) => exercise.id);
}
