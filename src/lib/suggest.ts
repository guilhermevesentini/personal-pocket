import { exercises, isStretch } from "../data/exercises";
import { defaultGearForPlace, exerciseFitsContext, exerciseFitsGear } from "../data/gear";
import { formatGoalsLabel, intensityById, muscleLabel } from "../data/labels";
import { dominantSuggestGoal, hasGoal, normalizeGoals } from "./goals";
import { mobilityDays, suggestMobilitySession, wantsMobilityPlan } from "./mobility";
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
import { createId } from "./id";
import { dayName } from "./text";

const rank: Record<Level, number> = { iniciante: 0, intermediario: 1, avancado: 2 };

const pair: Partial<Record<Muscle, Muscle>> = {
  peito: "triceps",
  triceps: "ombro",
  costas: "biceps",
  biceps: "costas",
  ombro: "triceps",
  pernas: "gluteos",
  gluteos: "pernas",
  panturrilha: "pernas",
};

const slots: Record<Profile["daysPerWeek"], number[]> = {
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
};

function defaultPlan(days: Profile["daysPerWeek"]): Muscle[][] {
  const plans: Record<Profile["daysPerWeek"], Muscle[][]> = {
    3: [
      ["peito", "ombro", "triceps"],
      ["costas", "biceps"],
      ["pernas", "gluteos", "abdomen"],
    ],
    4: [
      ["peito", "triceps"],
      ["costas", "biceps"],
      ["ombro", "abdomen"],
      ["pernas", "gluteos"],
    ],
    5: [
      ["peito"],
      ["costas"],
      ["pernas", "gluteos"],
      ["ombro"],
      ["biceps", "triceps", "abdomen"],
    ],
    6: [
      ["peito", "ombro", "triceps"],
      ["costas", "biceps"],
      ["pernas", "gluteos", "abdomen"],
      ["peito", "ombro", "triceps"],
      ["costas", "biceps"],
      ["pernas", "panturrilha", "abdomen"],
    ],
  };
  return plans[days];
}

/** Planos extras para variar a semana conforme objetivo dominante. */
function altPlan(days: Profile["daysPerWeek"], goal: GoalId): Muscle[][] | null {
  if (goal === "forca") {
    const plans: Record<Profile["daysPerWeek"], Muscle[][]> = {
      3: [
        ["peito", "triceps", "ombro"],
        ["costas", "biceps"],
        ["pernas", "gluteos"],
      ],
      4: [
        ["peito", "ombro"],
        ["costas", "biceps"],
        ["pernas", "gluteos"],
        ["peito", "costas", "abdomen"],
      ],
      5: [
        ["peito", "triceps"],
        ["costas", "biceps"],
        ["pernas"],
        ["ombro", "abdomen"],
        ["costas", "gluteos"],
      ],
      6: [
        ["peito", "triceps"],
        ["costas", "biceps"],
        ["pernas", "gluteos"],
        ["ombro", "abdomen"],
        ["peito", "costas"],
        ["pernas", "panturrilha"],
      ],
    };
    return plans[days];
  }
  if (goal === "emagrecimento" || goal === "resistencia") {
    const plans: Record<Profile["daysPerWeek"], Muscle[][]> = {
      3: [
        ["peito", "costas", "abdomen"],
        ["pernas", "gluteos", "ombro"],
        ["costas", "biceps", "triceps"],
      ],
      4: [
        ["peito", "costas", "abdomen"],
        ["pernas", "gluteos"],
        ["ombro", "triceps", "biceps"],
        ["peito", "costas", "pernas"],
      ],
      5: [
        ["peito", "triceps", "abdomen"],
        ["costas", "biceps"],
        ["pernas", "gluteos"],
        ["ombro", "abdomen"],
        ["peito", "costas", "pernas"],
      ],
      6: [
        ["peito", "costas", "abdomen"],
        ["pernas", "gluteos"],
        ["ombro", "triceps"],
        ["costas", "biceps"],
        ["peito", "pernas"],
        ["gluteos", "abdomen", "panturrilha"],
      ],
    };
    return plans[days];
  }
  return null;
}

export function buildDays(profile: Profile) {
  const goals = normalizeGoals(profile.goals, profile.goal);
  const extra: string[] = [];
  if (wantsMobilityPlan(goals, profile.goal)) {
    extra.push(
      "Semana só com circulação, alongamento e mobilidade. Sem musculação e sem carga alta.",
    );
    return { days: mobilityDays(profile.daysPerWeek), extra };
  }
  const dominant = dominantSuggestGoal(goals);
  const base =
    altPlan(profile.daysPerWeek, dominant) ?? defaultPlan(profile.daysPerWeek);

  if (profile.fullBody || profile.focuses.length === 0) {
    return {
      days: base.map((focuses) => ({
        name: dayName(focuses),
        focuses,
      })),
      extra,
    };
  }
  const selected = profile.focuses.filter((muscle) => muscle !== "abdomen");
  const wantAbs = profile.focuses.includes("abdomen");
  if (selected.length === 0) {
    extra.push(
      "Abdômen sozinho não reduz a barriga. A semana usa o corpo todo e deixa o core no plano.",
    );
    return {
      days: base.map((focuses) => ({
        name: dayName(focuses),
        focuses,
      })),
      extra,
    };
  }
  const days = Array.from({ length: profile.daysPerWeek }, (_, index) => {
    const main = selected[index % selected.length];
    const focuses: Muscle[] = [main];
    const partner = pair[main];
    if (partner && !focuses.includes(partner)) focuses.push(partner);
    if (wantAbs) focuses.push("abdomen");
    if (selected.length >= 3 && index % 2 === 1) {
      const extraMuscle = selected[(index + 1) % selected.length];
      if (extraMuscle && !focuses.includes(extraMuscle)) focuses.push(extraMuscle);
    }
    return { name: dayName(focuses), focuses };
  });
  const hasLegs = days.some(
    (day) => day.focuses.includes("pernas") || day.focuses.includes("gluteos"),
  );
  if (
    !hasLegs &&
    (hasGoal(goals, "emagrecimento") || hasGoal(goals, "definicao")) &&
    profile.daysPerWeek >= 4
  ) {
    const focuses: Muscle[] = ["pernas", "gluteos", "abdomen"];
    days[days.length - 1] = { name: dayName(focuses), focuses };
    extra.push(
      "O último dia virou pernas. Para perder gordura, ficar só no treino de braço costuma ser pouco.",
    );
  }
  if (days.some((day) => day.focuses.includes("costas")) && !profile.focuses.includes("costas")) {
    extra.push("Costas entrou junto do bíceps. É o par do braço e equilibra o treino de peito.");
  }
  if (goals.length > 1) {
    extra.push(`Objetivos combinados: ${formatGoalsLabel(goals)}.`);
  }
  return { days, extra };
}

function score(
  exercise: Exercise,
  level: Level,
  place: Env,
  gear: GearId[],
  goals: GoalId[],
) {
  const levelPenalty = exercise.level === level ? 0 : 20;
  const loadPenalty = place === "academia" && exercise.loading === "corporal" ? 30 : 0;
  const outsidePenalty = place !== "academia" && exercise.loading === "externa" ? 20 : 0;
  const gearBonus =
    place !== "academia" &&
    exercise.loading === "externa" &&
    exerciseFitsGear(exercise.equipment, gear)
      ? -25
      : 0;
  let goalBias = 0;
  if (hasGoal(goals, "forca") && exercise.pattern === "composto") goalBias -= 8;
  if (hasGoal(goals, "emagrecimento") && exercise.pattern === "pliometrico") goalBias -= 10;
  if (hasGoal(goals, "hipertrofia") && exercise.pattern === "isolado") goalBias -= 4;
  if (hasGoal(goals, "resistencia") && exercise.pattern !== "isometrico") goalBias -= 3;
  const neckPenalty = /neck|pescoco|queixo|chin-tuck/i.test(`${exercise.id} ${exercise.name}`)
    ? 30
    : 0;
  const blob = `${exercise.id} ${exercise.name}`;
  const filler =
    /pose|postura|walk|caminhada|heel-to-toe|bear-crawl|inchworm|running|jumping-jack|tandem|chair-pose|locust|reverse-tabletop|shoulderstand|bow-pose|warrior|heel-flick|butt-kick/i.test(
      blob,
    );
  const fatLoss = hasGoal(goals, "emagrecimento") || hasGoal(goals, "resistencia");
  const fillerPenalty = filler ? (fatLoss ? 8 : 28) : 0;
  const stapleBonus = /push-up|flexao|bodyweight-squat|reverse-lunge|glute-bridge|superman|bird-dog|plank|pike-push|diamond-push|barra-australiana|calf-raise|overhead-press|lateral-raise|dead-bug|mountain-climber|hip-thrust/i.test(
    blob,
  )
    ? -12
    : 0;
  return (
    levelPenalty +
    loadPenalty +
    outsidePenalty +
    gearBonus +
    goalBias +
    neckPenalty +
    fillerPenalty +
    stapleBonus +
    exercise.priority
  );
}

function sessionCount(level: Level, intensity: IntensityId) {
  const base = level === "iniciante" ? 5 : level === "avancado" ? 7 : 6;
  if (intensity === "suave") return Math.max(4, base - 1);
  if (intensity === "intenso") return Math.min(8, base + 1);
  return base;
}

function shuffleSoft<T>(list: T[], salt: number) {
  return [...list].sort((a, b) => {
    const ha = (String((a as { id?: string }).id ?? a).length * 17 + salt) % 97;
    const hb = (String((b as { id?: string }).id ?? b).length * 17 + salt) % 97;
    return ha - hb;
  });
}

export function suggestSession(opts: {
  place: Env;
  level: Level;
  goal: GoalId;
  goals?: GoalId[];
  intensity?: IntensityId;
  focuses: Muscle[];
  fullBody?: boolean;
  gear?: GearId[];
  avoid?: Set<string>;
  varietySalt?: number;
}) {
  const goals = normalizeGoals(opts.goals, opts.goal);
  const intensity = opts.intensity ?? "moderado";
  if (wantsMobilityPlan(goals, opts.goal)) {
    return suggestMobilitySession({ ...opts, goals, intensity });
  }
  const count = sessionCount(opts.level, intensity);
  const gear = opts.gear?.length ? opts.gear : defaultGearForPlace(opts.place);
  const chosen =
    opts.fullBody || opts.focuses.length === 0
      ? (["peito", "costas", "pernas", "abdomen"] as Muscle[])
      : opts.focuses;
  const targets: Muscle[] = chosen.filter((muscle) => muscle !== "abdomen");
  const explicitAbs = chosen.includes("abdomen");
  const salt = opts.varietySalt ?? 0;
  const pool = shuffleSoft(
    exercises.filter(
      (exercise) =>
        !isStretch(exercise) &&
        !/neck|chin-tuck|pescoco/i.test(`${exercise.id} ${exercise.name}`) &&
        exerciseFitsContext(exercise, opts.place, gear) &&
        !opts.avoid?.has(exercise.id) &&
        rank[exercise.level] <= rank[opts.level],
    ),
    salt,
  ).sort(
    (a, b) =>
      score(a, opts.level, opts.place, gear, goals) -
        score(b, opts.level, opts.place, gear, goals) ||
      a.name.localeCompare(b.name, "pt-BR"),
  );
  const picked: Exercise[] = [];
  const families = new Set<string>();

  function take(list: Exercise[], amount: number) {
    let got = 0;
    const pickFrom = (respectFamily: boolean) => {
      for (const exercise of list) {
        if (got >= amount || picked.length >= count) break;
        const family = exercise.family ?? exercise.id;
        if (picked.some((item) => item.id === exercise.id)) continue;
        if (respectFamily && families.has(family)) continue;
        picked.push(exercise);
        families.add(family);
        got += 1;
      }
    };
    pickFrom(true);
    if (got < amount) pickFrom(false);
    return got;
  }

  for (const muscle of targets) {
    const compounds = pool.filter(
      (exercise) => exercise.muscles[0] === muscle && exercise.pattern === "composto",
    );
    if (take(compounds, 1) === 0) {
      const primary = pool.filter(
        (exercise) => exercise.muscles[0] === muscle && exercise.pattern !== "isometrico",
      );
      if (take(primary, 1) === 0) {
        take(
          pool.filter(
            (exercise) =>
              exercise.muscles[1] === muscle &&
              exercise.pattern === "composto" &&
              (exercise.muscles[0] === muscle || targets.includes(exercise.muscles[0])),
          ),
          1,
        );
      }
    }
  }

  const absCount =
    targets.length === 0
      ? Math.min(4, count)
      : explicitAbs
        ? targets.length >= 2
          ? 1
          : 2
        : hasGoal(goals, "emagrecimento")
          ? 1
          : 0;
  if (absCount > 0) {
    const core = pool.filter((exercise) => exercise.muscles[0] === "abdomen");
    const before = picked.length;
    take(
      core.filter((exercise) => exercise.pattern !== "isometrico"),
      1,
    );
    take(core, absCount - (picked.length - before));
  }

  for (const muscle of targets) {
    take(
      pool.filter(
        (exercise) => exercise.muscles[0] === muscle && exercise.pattern === "isolado",
      ),
      intensity === "intenso" ? 2 : 1,
    );
  }
  take(
    pool.filter(
      (exercise) =>
        targets.includes(exercise.muscles[0]) && exercise.pattern !== "isometrico",
    ),
    count,
  );
  if (picked.length < Math.min(4, count)) {
    const fatLoss = hasGoal(goals, "emagrecimento") || hasGoal(goals, "resistencia");
    take(
      pool.filter((exercise) => {
        if (!targets.includes(exercise.muscles[0])) return false;
        if (fatLoss) return true;
        return !/pose|postura|locust|reverse-tabletop|shoulderstand|bow-pose|warrior|chair-pose/i.test(
          `${exercise.id} ${exercise.name}`,
        );
      }),
      count,
    );
  }
  if (picked.length < Math.min(4, count) && (explicitAbs || targets.length === 0)) {
    take(
      pool.filter((exercise) => exercise.muscles[0] === "abdomen"),
      count,
    );
  }

  const wantPlyo =
    (hasGoal(goals, "emagrecimento") || hasGoal(goals, "resistencia")) &&
    (opts.fullBody || targets.includes("pernas") || targets.length >= 3);
  if (wantPlyo && !picked.some((exercise) => exercise.pattern === "pliometrico")) {
    const plyo = pool.find(
      (exercise) =>
        exercise.pattern === "pliometrico" && !families.has(exercise.family ?? exercise.id),
    );
    const isolationIndex = picked.findIndex((exercise) => exercise.pattern === "isolado");
    if (plyo && isolationIndex >= 0) picked[isolationIndex] = plyo;
    else if (plyo && picked.length > 0) picked[picked.length - 1] = plyo;
  }

  if (hasGoal(goals, "forca") && intensity !== "suave") {
    const compound = pool.find(
      (exercise) =>
        exercise.pattern === "composto" &&
        targets.includes(exercise.muscles[0]) &&
        !picked.some((item) => item.id === exercise.id) &&
        !families.has(exercise.family ?? exercise.id),
    );
    if (compound && picked.length < count) {
      picked.push(compound);
      families.add(compound.family ?? compound.id);
    }
  }

  const ordered = [...picked].sort((a, b) => patternOrder(a) - patternOrder(b));
  const names = [...new Set(ordered.map((exercise) => muscleLabel[exercise.muscles[0]]))];
  const note = names.length
    ? `Sugestão com ${names.join(", ")}. Séries no objetivo de ${formatGoalsLabel(goals).toLowerCase()} · intensidade ${intensityById(intensity).label.toLowerCase()}. Dá para tirar, trocar e reordenar.`
    : "Não encontrei exercícios suficientes para esse filtro.";
  return { exercises: ordered.slice(0, count), note };
}

function patternOrder(exercise: Exercise) {
  if (exercise.pattern === "pliometrico") return 5;
  if (exercise.muscles[0] === "abdomen" || exercise.pattern === "isometrico") return 4;
  if (exercise.pattern === "composto") return 0;
  return 1;
}

export function suggestWeek(profile: Profile) {
  const { days, extra } = buildDays(profile);
  const goals = normalizeGoals(profile.goals, profile.goal);
  const nameCount = new Map<string, number>();
  const seen = new Set<string>();
  const week: (string | null)[] = [null, null, null, null, null, null, null];
  const workouts = days.flatMap((day, index) => {
    const base = {
      place: profile.place,
      level: profile.level,
      goal: profile.goal,
      goals,
      intensity: profile.intensity,
      focuses: day.focuses,
      gear: profile.gear,
      varietySalt: index * 13 + profile.daysPerWeek * 3,
    };
    let suggestion = suggestSession({ ...base, avoid: seen });
    if (suggestion.exercises.length < 4) suggestion = suggestSession(base);
    const { exercises: list, note } = suggestion;
    for (const exercise of list) seen.add(exercise.id);
    if (list.length === 0) return [];
    const count = (nameCount.get(day.name) ?? 0) + 1;
    nameCount.set(day.name, count);
    const id = createId();
    const slot = slots[profile.daysPerWeek][index];
    if (slot !== undefined) week[slot] = `custom:${id}`;
    return [
      {
        id,
        name: count === 1 ? day.name : `${day.name} ${count}`,
        goal: profile.goal,
        place: profile.place,
        focuses: day.focuses,
        exerciseIds: list.map((exercise) => exercise.id),
        note,
        autoWeek: true,
        createdAt: new Date().toISOString(),
      },
    ];
  });
  const note = wantsMobilityPlan(goals, profile.goal)
    ? [
        `Semana de mobilidade para circulação, flexibilidade e articulações, intensidade ${intensityById(profile.intensity).label.toLowerCase()}, no local e com o que você tem.`,
        ...extra,
        "Qualquer dia pode ser trocado.",
      ].join(" ")
    : [
        `Semana sugerida para ${formatGoalsLabel(goals).toLowerCase()}, intensidade ${intensityById(profile.intensity).label.toLowerCase()}, no local, com o que você tem e na quantidade de dias que escolheu.`,
        ...extra,
        "Qualquer dia pode ser trocado.",
      ].join(" ");
  return { workouts, week, note };
}
