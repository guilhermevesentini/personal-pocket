import type { Exercise } from "../../types";
import { presets } from "../presets";
import { lastroExtras } from "./lastro-extras";
import { normalizeExercise } from "./normalize";
import repdbGenerated from "./repdb.generated.json";

export const repdbExercises = (repdbGenerated as Exercise[]).map(normalizeExercise);

export const exercises: Exercise[] = [...repdbExercises, ...lastroExtras.map(normalizeExercise)];

export const exerciseMap = new Map(exercises.map((exercise) => [exercise.id, exercise]));

export { isStretch } from "./normalize";

export function assertData() {
  const seen = new Set<string>();
  for (const exercise of exercises) {
    if (seen.has(exercise.id)) throw new Error(`Exercício duplicado: ${exercise.id}`);
    seen.add(exercise.id);
    if (exercise.steps.length < 3) throw new Error(`Passos insuficientes: ${exercise.id}`);
    if (exercise.muscles.length < 1) throw new Error(`Sem músculo: ${exercise.id}`);
    if (exercise.env.length < 1) throw new Error(`Sem ambiente: ${exercise.id}`);
  }
  for (const preset of presets) {
    if (preset.exerciseIds.length < 4) throw new Error(`Treino curto: ${preset.id}`);
    for (const id of preset.exerciseIds) {
      if (!seen.has(id)) throw new Error(`Treino ${preset.id} sem exercício ${id}`);
    }
  }
}

assertData();
