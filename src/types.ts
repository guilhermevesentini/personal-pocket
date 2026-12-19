export type Env = "academia" | "indoor" | "outdoor";

export type Muscle =
  | "peito"
  | "costas"
  | "ombro"
  | "biceps"
  | "triceps"
  | "abdomen"
  | "pernas"
  | "gluteos"
  | "panturrilha";

export type Level = "iniciante" | "intermediario" | "avancado";

export type Pattern = "composto" | "isolado" | "isometrico" | "pliometrico";

export type GoalId =
  | "hipertrofia"
  | "forca"
  | "definicao"
  | "emagrecimento"
  | "resistencia"
  | "mobilidade";

/** Volume e esforço do treino sugerido. */
export type IntensityId = "suave" | "moderado" | "intenso";

/** Atalho de equipamentos no onboarding/perfil. */
export type GearKitId =
  | "academia_completa"
  | "parque_completo"
  | "peso_corpo"
  | "personalizado";

export type Loading = "externa" | "corporal";

/** Treino de força ou alongamento/mobilidade. */
export type ExerciseKind = "treino" | "alongamento";

/** Usado no BMR (Mifflin–St Jeor) e nos ajustes de treino. */
export type SexId = "masc" | "fem";

/** Equipamentos que o usuário declara ter (filtram a montagem do treino). */
export type GearId =
  | "corporal"
  | "halteres"
  | "barra"
  | "elastico"
  | "kettlebell"
  | "banco"
  | "barra_fixa"
  | "paralelas"
  | "argolas"
  | "trx"
  | "academia";

export interface Exercise {
  id: string;
  name: string;
  aliases: string[];
  env: Env[];
  muscles: Muscle[];
  equipment: string[];
  level: Level;
  pattern: Pattern;
  loading: Loading;
  priority: number;
  kind?: ExerciseKind;
  family?: string;
  summary: string;
  steps: string[];
  cues: string[];
  caution?: string;
}

export interface Prescription {
  sets: number;
  reps: string;
  restSec: number;
  effort: string;
}

export interface Profile {
  name: string;
  /** Objetivo principal (primeiro da lista `goals`). Mantido para compatibilidade. */
  goal: GoalId;
  /** Um ou mais objetivos; a prescrição e a semana consideram o conjunto. */
  goals: GoalId[];
  /** Suave / moderado / intenso — muda séries, descanso e volume da semana. */
  intensity: IntensityId;
  place: Env;
  /** Atalho usado em “o que você tem aí”. */
  gearKit: GearKitId;
  /** O que a pessoa tem no local escolhido. Sempre inclui peso do corpo. */
  gear: GearId[];
  level: Level;
  fullBody: boolean;
  focuses: Muscle[];
  daysPerWeek: 3 | 4 | 5 | 6;
  /** Anos completos. */
  age: number;
  /** Quilos. */
  weightKg: number;
  /** Centímetros. */
  heightCm: number;
  sex: SexId;
}

export interface CustomWorkout {
  id: string;
  name: string;
  goal: GoalId;
  place: Env;
  focuses: Muscle[];
  exerciseIds: string[];
  note?: string;
  autoWeek?: boolean;
  createdAt: string;
}

export interface PresetWorkout {
  id: string;
  name: string;
  goal: GoalId;
  place: Env;
  focuses: Muscle[];
  level: Level;
  exerciseIds: string[];
  blurb: string;
  source: string;
}

/** Snapshot de um exercício no momento em que o treino foi registrado. */
export interface LogExercise {
  id: string;
  name: string;
  doneSets: number;
  totalSets: number;
}

export interface LogEntry {
  id: string;
  date: string;
  ref: string;
  name: string;
  goal: GoalId;
  doneSets: number;
  totalSets: number;
  minutes: number;
  /**
   * Cópia do que foi feito naquele dia.
   * Continua válido mesmo se o treino/exercícios forem alterados depois.
   */
  exercises?: LogExercise[];
}

export type StretchPhase = "pre" | "pos";

export interface ActiveSession {
  ref: string;
  name: string;
  goal: GoalId;
  place: Env;
  exerciseIds: string[];
  /** Exercício em foco agora. */
  index: number;
  checks: boolean[][];
  /**
   * Grupos de índices que revezam juntos.
   * Ex.: [[0, 2], [1], [3]] → 0 e 2 alternam série a série; 1 e 3 vão sozinhos.
   */
  groups: number[][];
  startedAt: number;
  /** Oferta de alongamento antes ou depois do treino. */
  stretchOffer?: StretchPhase | null;
  /** Alongamento em andamento. */
  stretchMode?: StretchPhase | null;
  stretchIds?: string[];
  stretchIndex?: number;
  stretchDone?: boolean[];
  warmupHandled?: boolean;
  cooldownHandled?: boolean;
}

export type Vote = "like" | "dislike";

export interface Persisted {
  profile: Profile | null;
  customs: CustomWorkout[];
  week: (string | null)[];
  weekNote: string;
  logs: LogEntry[];
  session: ActiveSession | null;
  sound: boolean;
  /** id do exercício → like/dislike */
  exerciseVotes: Record<string, Vote>;
  /** ref do treino (preset:/custom:) → like/dislike */
  workoutVotes: Record<string, Vote>;
}

export interface ResolvedWorkout {
  ref: string;
  name: string;
  goal: GoalId;
  place: Env;
  focuses: Muscle[];
  level?: Level;
  exerciseIds: string[];
  blurb?: string;
  note?: string;
  source?: string;
  customId?: string;
}
