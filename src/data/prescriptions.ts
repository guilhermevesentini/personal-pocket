import { isStretch } from "./exercises/normalize";
import { ageTrainingAdjust } from "../lib/body";
import { normalizeGoals } from "../lib/goals";
import type {
  Exercise,
  GoalId,
  IntensityId,
  Pattern,
  Prescription,
  Profile,
} from "../types";
import { goalById } from "./labels";

const table: Record<Pattern, Record<GoalId, Pick<Prescription, "sets" | "reps" | "restSec">>> = {
  composto: {
    hipertrofia: { sets: 4, reps: "6–12", restSec: 120 },
    forca: { sets: 5, reps: "3–6", restSec: 180 },
    definicao: { sets: 3, reps: "10–15", restSec: 75 },
    emagrecimento: { sets: 3, reps: "12–15", restSec: 50 },
    resistencia: { sets: 3, reps: "15–20", restSec: 40 },
    mobilidade: { sets: 2, reps: "8–12 lentas", restSec: 20 },
  },
  isolado: {
    hipertrofia: { sets: 3, reps: "10–15", restSec: 90 },
    forca: { sets: 4, reps: "6–10", restSec: 120 },
    definicao: { sets: 3, reps: "12–15", restSec: 60 },
    emagrecimento: { sets: 3, reps: "15–20", restSec: 40 },
    resistencia: { sets: 3, reps: "15–25", restSec: 30 },
    mobilidade: { sets: 2, reps: "8–10 lentas", restSec: 20 },
  },
  isometrico: {
    hipertrofia: { sets: 4, reps: "20–40 s", restSec: 60 },
    forca: { sets: 5, reps: "10–20 s", restSec: 120 },
    definicao: { sets: 3, reps: "30–45 s", restSec: 45 },
    emagrecimento: { sets: 3, reps: "30–45 s", restSec: 30 },
    resistencia: { sets: 3, reps: "45–60 s", restSec: 30 },
    mobilidade: { sets: 2, reps: "30–40 s", restSec: 15 },
  },
  pliometrico: {
    hipertrofia: { sets: 4, reps: "6–10", restSec: 90 },
    forca: { sets: 5, reps: "3–5", restSec: 120 },
    definicao: { sets: 3, reps: "8–12", restSec: 60 },
    emagrecimento: { sets: 3, reps: "10–15", restSec: 45 },
    resistencia: { sets: 3, reps: "12–20", restSec: 30 },
    mobilidade: { sets: 2, reps: "30–40 s", restSec: 20 },
  },
};

const isoEffort: Record<GoalId, string> = {
  hipertrofia: "Segure firme e respire curto, sem relaxar a posição no meio do tempo.",
  forca: "Segure o máximo com o corpo alinhado. Descanse bem entre as tentativas.",
  definicao: "Mantenha a linha do corpo. Pare quando o quadril cair ou a lombar aumentar a curva.",
  emagrecimento: "Cumpra o tempo respirando. Se a postura cair, apoie e recomece.",
  resistencia: "O objetivo é o tempo. Encurte a alavanca se não chegar até o fim.",
  mobilidade: "Segure com respiração calma. A articulação pode trabalhar, sem travar nem doer.",
};

const plyoEffort =
  "Aterrisse macio, com o joelho na direção da ponta do pé. Qualidade antes de velocidade.";

const intensityFactor: Record<
  IntensityId,
  { setDelta: number; restMult: number; minSets: number; maxSets: number }
> = {
  suave: { setDelta: -1, restMult: 1.2, minSets: 2, maxSets: 4 },
  moderado: { setDelta: 0, restMult: 1, minSets: 2, maxSets: 5 },
  intenso: { setDelta: 1, restMult: 0.85, minSets: 3, maxSets: 6 },
};

type PrescribeProfile = Pick<Profile, "age" | "intensity" | "goals" | "goal"> | null | undefined;

function blendBase(pattern: Pattern, goals: GoalId[]) {
  const list = normalizeGoals(goals);
  const rows = list.map((goal) => table[pattern][goal]);
  const sets = Math.round(rows.reduce((sum, row) => sum + row.sets, 0) / rows.length);
  const restSec = Math.round(rows.reduce((sum, row) => sum + row.restSec, 0) / rows.length);
  const primary = list[0]!;
  return { sets, reps: table[pattern][primary].reps, restSec, primary };
}

export function prescribe(
  exercise: Exercise,
  goal: GoalId,
  profile?: PrescribeProfile,
): Prescription {
  const goals =
    goal === "mobilidade" ? (["mobilidade"] as GoalId[]) : normalizeGoals(profile?.goals, goal);
  const mobility = goals.includes("mobilidade");
  if (isStretch(exercise)) {
    return {
      sets: mobility ? 2 : 1,
      reps: "30–40 s",
      restSec: mobility ? 15 : 10,
      effort: "Entre no alongamento sem quicar. A tensão pode ser clara, sem virar dor aguda.",
    };
  }
  const intensity: IntensityId = profile?.intensity ?? "moderado";
  const base = blendBase(exercise.pattern, goals);
  const factor = intensityFactor[intensity];
  const age = profile?.age;
  const adjust = age != null ? ageTrainingAdjust(age) : null;

  let sets = Math.min(
    factor.maxSets,
    Math.max(factor.minSets, base.sets + factor.setDelta),
  );
  let restSec = Math.round(base.restSec * factor.restMult);
  if (adjust) {
    restSec = Math.round(restSec * adjust.restMult);
    if (adjust.dropCompoundSet && exercise.pattern === "composto" && sets > 3) {
      sets -= 1;
    }
  }

  let effort = goalById(base.primary).load;
  if (goals.length > 1) {
    effort = `Objetivos: ${goals.map((id) => goalById(id).short).join(" · ")}. ${effort}`;
  }
  if (exercise.pattern === "isometrico") effort = isoEffort[base.primary];
  if (exercise.pattern === "pliometrico") effort = plyoEffort;
  if (exercise.loading === "corporal" && exercise.pattern !== "isometrico") {
    if (goals.includes("forca")) {
      effort += " Se passar de 6 repetições com folga, use uma variação mais difícil ou um lastro.";
    } else if (goals.includes("hipertrofia")) {
      effort += " Se passar de 12 com folga, dificulte a variação ou encoste uma carga leve.";
    }
  }
  if (mobility) {
    effort += " Sem carga de musculação: o ponto é circular, soltar e ganhar amplitude.";
  } else if (intensity === "suave") {
    effort += " Intensidade suave: priorize técnica e pare com folga.";
  } else if (intensity === "intenso") {
    effort += " Intensidade alta: aproxime do limite com a postura ainda limpa.";
  }
  if (adjust?.effortNote) effort += adjust.effortNote;
  return { sets, reps: base.reps, restSec, effort };
}
