import type { Env, Exercise, ExerciseKind, Muscle } from "../../types";

const STRETCH_CAUTION = "Alongamento suave";

const captainIds = new Set(["captains-chair-knee-raise", "captains-chair-leg-raise"]);
const romanChairIds = new Set(["back-extension", "hyperextension-hold-bench"]);
const benchIds = new Set([
  "bench-decline-plank-hold",
  "bench-dips",
  "bench-leg-pull-in",
  "triceps-dip-hold-bench",
]);
const boxIds = new Set(["box-squat"]);

const leadMuscle: Record<string, Muscle> = {
  "bodyweight-squat": "pernas",
  "squat-hold": "pernas",
  "squat-pulse": "pernas",
  "wall-sit": "pernas",
  "deep-squat-hold": "pernas",
  "bodyweight-reverse-lunge": "pernas",
  "jump-squat": "pernas",
  "bulgarian-split-squat": "pernas",
};

const displayName: Record<string, string> = {
  "bodyweight-overhead-press": "Desenvolvimento com o peso do corpo",
  "bodyweight-lateral-raise": "Elevação lateral sem carga",
};

function uniqueEnv(env: Env[]): Env[] {
  return [...new Set(env)];
}

function kindOf(exercise: Exercise): ExerciseKind {
  if (exercise.kind === "alongamento" || exercise.kind === "treino") return exercise.kind;
  if (exercise.caution?.startsWith(STRETCH_CAUTION)) return "alongamento";
  return "treino";
}

function musclesOf(exercise: Exercise): Muscle[] {
  const lead = leadMuscle[exercise.id];
  if (!lead || exercise.muscles[0] === lead) return exercise.muscles;
  return [lead, ...exercise.muscles.filter((muscle) => muscle !== lead)];
}

function needsBench(exercise: Exercise): boolean {
  if (benchIds.has(exercise.id)) return true;
  if (!exercise.id.startsWith("bench-")) return false;
  const gear = exercise.equipment.join(" ").toLowerCase();
  return /peso do corpo|banco/.test(gear) && !/barra|halter|cabo|smith/.test(gear);
}

/**
 * O RepDB marca várias estações como peso do corpo e sem equipamento.
 * Sem este ajuste, a cadeira do capitão entra em treino de casa só com o corpo.
 */
function inferStation(exercise: Exercise): Pick<Exercise, "equipment" | "env" | "loading"> {
  if (captainIds.has(exercise.id)) {
    return { equipment: ["Cadeira romana"], env: ["academia"], loading: "corporal" };
  }
  if (romanChairIds.has(exercise.id)) {
    return { equipment: ["Banco romano"], env: ["academia"], loading: "corporal" };
  }
  if (boxIds.has(exercise.id)) {
    return { equipment: ["Caixote"], env: ["academia"], loading: "corporal" };
  }
  if (needsBench(exercise)) {
    return {
      equipment: ["Banco"],
      env: uniqueEnv([...exercise.env, "academia", "indoor"]),
      loading: "corporal",
    };
  }
  return {
    equipment: exercise.equipment,
    env: exercise.env,
    loading: exercise.loading,
  };
}

export function normalizeExercise(exercise: Exercise): Exercise {
  const station = inferStation(exercise);
  return {
    ...exercise,
    ...station,
    muscles: musclesOf(exercise),
    name: displayName[exercise.id] ?? exercise.name,
    kind: kindOf(exercise),
  };
}

export function isStretch(exercise: Exercise | undefined | null): boolean {
  return Boolean(
    exercise && (exercise.kind === "alongamento" || exercise.caution?.startsWith(STRETCH_CAUTION)),
  );
}
