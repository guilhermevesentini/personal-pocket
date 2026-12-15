import type { Env, GoalId, Level, Muscle, Pattern } from "../types";

export const muscleLabel: Record<Muscle, string> = {
  peito: "Peito",
  costas: "Costas",
  ombro: "Ombro",
  biceps: "Bíceps",
  triceps: "Tríceps",
  abdomen: "Abdômen",
  pernas: "Pernas",
  gluteos: "Glúteos",
  panturrilha: "Panturrilha",
};

export const muscleColor: Record<Muscle, string> = {
  peito: "#ff8aa0",
  costas: "#8fd0ff",
  ombro: "#ffb15a",
  biceps: "#d2b4ff",
  triceps: "#ffe08a",
  abdomen: "#e2ff54",
  pernas: "#8dffa8",
  gluteos: "#ff9d73",
  panturrilha: "#8eefe0",
};

export const muscleOrder: Muscle[] = [
  "peito",
  "costas",
  "ombro",
  "biceps",
  "triceps",
  "pernas",
  "gluteos",
  "panturrilha",
  "abdomen",
];

export const envLabel: Record<Env, string> = {
  academia: "Academia",
  indoor: "Casa",
  outdoor: "Praça",
};

export const envBlurb: Record<Env, string> = {
  academia: "Máquinas, livres e o que a sala oferecer.",
  indoor: "Em casa, com ou sem equipamentos.",
  outdoor: "Praça ou parque: barra, paralelas e peso do corpo.",
};

export const levelLabel: Record<Level, string> = {
  iniciante: "Iniciante",
  intermediario: "Intermediário",
  avancado: "Avançado",
};

export const patternLabel: Record<Pattern, string> = {
  composto: "Composto",
  isolado: "Isolado",
  isometrico: "Isometria",
  pliometrico: "Pliometria",
};

export const goalMeta: {
  id: GoalId;
  label: string;
  short: string;
  blurb: string;
  load: string;
}[] = [
  {
    id: "hipertrofia",
    label: "Ganhar músculo",
    short: "Hipertrofia",
    blurb:
      "Séries moderadas e carga com esforço de verdade. É o caminho mais direto para peito, braço e o resto do corpo.",
    load: "Deixe 1 a 3 repetições na reserva. Na última série, pode chegar perto da falha sem perder a postura.",
  },
  {
    id: "forca",
    label: "Ficar mais forte",
    short: "Força",
    blurb: "Menos repetições, mais carga e descanso longo. A técnica manda mais do que o número.",
    load: "Carga alta com o movimento ainda limpo. Não quebre a postura para completar a série.",
  },
  {
    id: "definicao",
    label: "Definir",
    short: "Definição",
    blurb:
      "Um pouco mais de repetição, contração marcada e descanso médio. O visual acompanha quando a alimentação também acompanha.",
    load: "Carga moderada. Desça em dois ou três segundos e contraia no ponto de maior esforço.",
  },
  {
    id: "emagrecimento",
    label: "Perder gordura",
    short: "Queima",
    blurb:
      "Treino forte e descanso mais curto. A barriga reduz no déficit calórico; o abdominal fortalece a região, não derrete gordura sozinho.",
    load: "Ritmo contínuo e descanso curto. Se a técnica cair, encerre a série antes de bagunçar o movimento.",
  },
  {
    id: "resistencia",
    label: "Resistência",
    short: "Resistência",
    blurb: "Mais repetições e pouco descanso, para sustentar o esforço por mais tempo.",
    load: "Carga leve o bastante para terminar todas as repetições com o mesmo padrão.",
  },
];

export function goalById(id: GoalId) {
  return goalMeta.find((goal) => goal.id === id) ?? goalMeta[0];
}
