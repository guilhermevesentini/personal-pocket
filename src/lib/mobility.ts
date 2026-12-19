import { exercises, isStretch } from "../data/exercises";
import { defaultGearForPlace, exerciseFitsContext } from "../data/gear";
import { formatGoalsLabel, intensityById, muscleLabel } from "../data/labels";
import { isMobilityOnly, normalizeGoals } from "./goals";
import type {
  Env,
  Exercise,
  GearId,
  GoalId,
  IntensityId,
  Level,
  Muscle,
  Profile,
} from "../types";

const rank: Record<Level, number> = { iniciante: 0, intermediario: 1, avancado: 2 };

const unsafeHint = /neck|pescoco|pescoço|queixo|chin-tuck|headstand|parada-cabeca|parada de cabeça/i;

/** Movimentos leves de circulação e mobilidade que não são alongamento. */
const flowIds = new Set([
  "walking",
  "jumping-jacks",
  "high-knees",
  "heel-flicks",
  "heel-to-toe-walk",
  "butt-kicks",
  "inchworm",
  "bird-dog",
  "dead-bug",
  "tandem-stance",
  "flexao-escapular",
  "banded-lateral-walk",
  "banded-sumo-walk",
]);

const circulationIds = new Set([
  "walking",
  "jumping-jacks",
  "high-knees",
  "heel-flicks",
  "heel-to-toe-walk",
  "butt-kicks",
]);

function blobOf(exercise: Exercise) {
  return `${exercise.id} ${exercise.name} ${exercise.aliases.join(" ")}`;
}

export function isCirculationMove(exercise: Exercise) {
  return circulationIds.has(exercise.id);
}

export function isMobilityMove(exercise: Exercise | undefined | null) {
  if (!exercise) return false;
  if (unsafeHint.test(blobOf(exercise))) return false;
  return isStretch(exercise) || flowIds.has(exercise.id);
}

export function isMobilityWorkout(exerciseIds: string[], lookup: Map<string, Exercise>) {
  const list = exerciseIds
    .map((id) => lookup.get(id))
    .filter((item): item is Exercise => Boolean(item));
  return list.length > 0 && list.every((exercise) => isMobilityMove(exercise));
}

export function mobilityDays(days: Profile["daysPerWeek"]) {
  const plans: Record<Profile["daysPerWeek"], { name: string; focuses: Muscle[] }[]> = {
    3: [
      { name: "Circulação e corpo todo", focuses: ["pernas", "ombro", "costas", "abdomen"] },
      { name: "Quadril e pernas", focuses: ["pernas", "gluteos", "panturrilha"] },
      { name: "Coluna e ombros", focuses: ["costas", "ombro", "peito"] },
    ],
    4: [
      { name: "Circulação e corpo todo", focuses: ["pernas", "ombro", "costas", "abdomen"] },
      { name: "Quadril e pernas", focuses: ["pernas", "gluteos", "panturrilha"] },
      { name: "Coluna e ombros", focuses: ["costas", "ombro", "peito"] },
      { name: "Tornozelo e equilíbrio", focuses: ["panturrilha", "pernas", "gluteos"] },
    ],
    5: [
      { name: "Circulação e corpo todo", focuses: ["pernas", "ombro", "costas", "abdomen"] },
      { name: "Quadril e pernas", focuses: ["pernas", "gluteos", "panturrilha"] },
      { name: "Coluna e ombros", focuses: ["costas", "ombro", "peito"] },
      { name: "Tornozelo e equilíbrio", focuses: ["panturrilha", "pernas"] },
      { name: "Soltura completa", focuses: ["pernas", "costas", "ombro", "gluteos", "abdomen"] },
    ],
    6: [
      { name: "Circulação e corpo todo", focuses: ["pernas", "ombro", "costas", "abdomen"] },
      { name: "Quadril e pernas", focuses: ["pernas", "gluteos", "panturrilha"] },
      { name: "Coluna e ombros", focuses: ["costas", "ombro", "peito"] },
      { name: "Tornozelo e equilíbrio", focuses: ["panturrilha", "pernas"] },
      { name: "Quadril e coluna", focuses: ["gluteos", "costas", "abdomen"] },
      { name: "Soltura completa", focuses: ["pernas", "costas", "ombro", "gluteos", "abdomen"] },
    ],
  };
  return plans[days];
}

function sessionCount(intensity: IntensityId) {
  if (intensity === "suave") return 6;
  if (intensity === "intenso") return 8;
  return 7;
}

function shuffleSoft<T extends { id: string }>(list: T[], salt: number) {
  return [...list].sort((a, b) => {
    const ha = (a.id.length * 17 + salt) % 97;
    const hb = (b.id.length * 17 + salt) % 97;
    return ha - hb;
  });
}

function familyOf(exercise: Exercise) {
  return (exercise.family ?? exercise.id).replace(/-flow$/i, "").replace(/-stretch$/i, "");
}

function scoreMove(exercise: Exercise, focuses: Muscle[], level: Level) {
  const overlap = exercise.muscles.filter((muscle) => focuses.includes(muscle)).length;
  const primary = focuses.includes(exercise.muscles[0]) ? 10 : 0;
  const circulation = isCirculationMove(exercise) ? 4 : 0;
  const flow = !isStretch(exercise) ? 2 : 0;
  const levelPenalty = exercise.level === level ? 0 : 8;
  return overlap * 5 + primary + circulation + flow - levelPenalty - exercise.priority / 50;
}

export function suggestMobilitySession(opts: {
  place: Env;
  level: Level;
  focuses: Muscle[];
  fullBody?: boolean;
  gear?: GearId[];
  intensity?: IntensityId;
  goals?: GoalId[];
  goal?: GoalId;
  avoid?: Set<string>;
  varietySalt?: number;
}) {
  const goals = normalizeGoals(opts.goals, opts.goal ?? "mobilidade");
  const intensity = opts.intensity ?? "moderado";
  const count = sessionCount(intensity);
  const gear = opts.gear?.length ? opts.gear : defaultGearForPlace(opts.place);
  const focuses =
    opts.fullBody || opts.focuses.length === 0
      ? (["pernas", "gluteos", "costas", "ombro", "abdomen", "panturrilha"] as Muscle[])
      : opts.focuses;
  const salt = opts.varietySalt ?? 0;
  const pool = shuffleSoft(
    exercises.filter((exercise) => {
      if (!isMobilityMove(exercise)) return false;
      if (!exerciseFitsContext(exercise, opts.place, gear)) return false;
      if (opts.avoid?.has(exercise.id)) return false;
      return rank[exercise.level] <= rank[opts.level];
    }),
    salt,
  ).sort(
    (a, b) =>
      scoreMove(b, focuses, opts.level) - scoreMove(a, focuses, opts.level) ||
      a.name.localeCompare(b.name, "pt-BR"),
  );

  const picked: Exercise[] = [];
  const families = new Set<string>();

  function take(list: Exercise[], amount: number) {
    let got = 0;
    for (const exercise of list) {
      if (got >= amount || picked.length >= count) break;
      if (picked.some((item) => item.id === exercise.id)) continue;
      const family = familyOf(exercise);
      if (families.has(family)) continue;
      picked.push(exercise);
      families.add(family);
      got += 1;
    }
    return got;
  }

  const circulationWanted = intensity === "suave" ? 1 : 2;
  take(
    pool.filter((exercise) => isCirculationMove(exercise)),
    circulationWanted,
  );

  for (const muscle of focuses) {
    take(
      pool.filter((exercise) => exercise.muscles.includes(muscle)),
      1,
    );
  }

  take(
    pool.filter((exercise) => !isCirculationMove(exercise)),
    count,
  );
  take(pool, count);

  const ordered = [...picked].sort((a, b) => {
    const rankA = isCirculationMove(a) ? 0 : isStretch(a) ? 2 : 1;
    const rankB = isCirculationMove(b) ? 0 : isStretch(b) ? 2 : 1;
    return rankA - rankB;
  });

  const names = [...new Set(ordered.map((exercise) => muscleLabel[exercise.muscles[0]]))];
  const note = names.length
    ? `Sessão só de mobilidade: circulação, flexibilidade e articulações (${names.join(", ")}). Sem musculação. Objetivo ${formatGoalsLabel(goals).toLowerCase()} · intensidade ${intensityById(intensity).label.toLowerCase()}.`
    : "Não encontrei movimentos de mobilidade suficientes para esse filtro.";
  return { exercises: ordered.slice(0, count), note };
}

export function wantsMobilityPlan(goals: GoalId[] | undefined, goal?: GoalId) {
  return isMobilityOnly(normalizeGoals(goals, goal));
}
