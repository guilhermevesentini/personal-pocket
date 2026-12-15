import { ageTrainingAdjust } from "../lib/body";
import type { Exercise, GoalId, Pattern, Prescription, Profile } from "../types";
import { goalById } from "./labels";

const table: Record<Pattern, Record<GoalId, Pick<Prescription, "sets" | "reps" | "restSec">>> = {
  composto: {
    hipertrofia: { sets: 4, reps: "6–12", restSec: 120 },
    forca: { sets: 5, reps: "3–6", restSec: 180 },
    definicao: { sets: 3, reps: "10–15", restSec: 75 },
    emagrecimento: { sets: 3, reps: "12–15", restSec: 50 },
    resistencia: { sets: 3, reps: "15–20", restSec: 40 },
  },
  isolado: {
    hipertrofia: { sets: 3, reps: "10–15", restSec: 90 },
    forca: { sets: 4, reps: "6–10", restSec: 120 },
    definicao: { sets: 3, reps: "12–15", restSec: 60 },
    emagrecimento: { sets: 3, reps: "15–20", restSec: 40 },
    resistencia: { sets: 3, reps: "15–25", restSec: 30 },
  },
  isometrico: {
    hipertrofia: { sets: 4, reps: "20–40 s", restSec: 60 },
    forca: { sets: 5, reps: "10–20 s", restSec: 120 },
    definicao: { sets: 3, reps: "30–45 s", restSec: 45 },
    emagrecimento: { sets: 3, reps: "30–45 s", restSec: 30 },
    resistencia: { sets: 3, reps: "45–60 s", restSec: 30 },
  },
  pliometrico: {
    hipertrofia: { sets: 4, reps: "6–10", restSec: 90 },
    forca: { sets: 5, reps: "3–5", restSec: 120 },
    definicao: { sets: 3, reps: "8–12", restSec: 60 },
    emagrecimento: { sets: 3, reps: "10–15", restSec: 45 },
    resistencia: { sets: 3, reps: "12–20", restSec: 30 },
  },
};

const isoEffort: Record<GoalId, string> = {
  hipertrofia: "Segure firme e respire curto, sem relaxar a posição no meio do tempo.",
  forca: "Segure o máximo com o corpo alinhado. Descanse bem entre as tentativas.",
  definicao: "Mantenha a linha do corpo. Pare quando o quadril cair ou a lombar aumentar a curva.",
  emagrecimento: "Cumpra o tempo respirando. Se a postura cair, apoie e recomece.",
  resistencia: "O objetivo é o tempo. Encurte a alavanca se não chegar até o fim.",
};

const plyoEffort =
  "Aterrisse macio, com o joelho na direção da ponta do pé. Qualidade antes de velocidade.";

export function prescribe(
  exercise: Exercise,
  goal: GoalId,
  profile?: Pick<Profile, "age"> | null,
): Prescription {
  const base = table[exercise.pattern][goal];
  const age = profile?.age;
  const adjust = age != null ? ageTrainingAdjust(age) : null;
  let sets = base.sets;
  let restSec = base.restSec;
  if (adjust) {
    restSec = Math.round(restSec * adjust.restMult);
    if (adjust.dropCompoundSet && exercise.pattern === "composto" && sets > 3) {
      sets -= 1;
    }
  }
  let effort = goalById(goal).load;
  if (exercise.pattern === "isometrico") effort = isoEffort[goal];
  if (exercise.pattern === "pliometrico") effort = plyoEffort;
  if (exercise.loading === "corporal" && exercise.pattern !== "isometrico") {
    if (goal === "forca") {
      effort += " Se passar de 6 repetições com folga, use uma variação mais difícil ou um lastro.";
    } else if (goal === "hipertrofia") {
      effort += " Se passar de 12 com folga, dificulte a variação ou encoste uma carga leve.";
    }
  }
  if (adjust?.effortNote) effort += adjust.effortNote;
  return { sets, reps: base.reps, restSec, effort };
}
