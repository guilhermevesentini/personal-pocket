import type { GoalId, Level } from "../types";

export type MealSlot = "cafe" | "almoco" | "lanche" | "jantar";

export type MealItem = {
  name: string;
  /** Porção base para ~referenciaKcal da refeição; escala depois. */
  portion: string;
};

export type MealTemplate = {
  id: string;
  slot: MealSlot;
  title: string;
  /** Objetivos em que esta sugestão cabe bem. */
  goals: GoalId[];
  /** kcal aproximadas da porção base listada. */
  baseKcal: number;
  items: MealItem[];
  tip?: string;
};

export type GoalNutrition = {
  baseKcal: number;
  /** Frações 0–1 que somam ~1. */
  protein: number;
  carbs: number;
  fat: number;
  tip: string;
  /** kcal por minuto de treino estimado. */
  burnPerMin: number;
  /** Se true, o gasto do treino entra na meta de ingestão. */
  refuelWorkout: boolean;
};

export const mealSlotLabel: Record<MealSlot, string> = {
  cafe: "Café da manhã",
  almoco: "Almoço",
  lanche: "Lanche",
  jantar: "Jantar",
};

/** Ordem e fração da meta diária por refeição. */
export const mealSlotShare: Record<MealSlot, number> = {
  cafe: 0.25,
  almoco: 0.35,
  lanche: 0.15,
  jantar: 0.25,
};

export const mealSlotOrder: MealSlot[] = ["cafe", "almoco", "lanche", "jantar"];

export const goalNutrition: Record<GoalId, GoalNutrition> = {
  hipertrofia: {
    baseKcal: 2800,
    protein: 0.3,
    carbs: 0.45,
    fat: 0.25,
    tip: "Priorize proteína em todas as refeições e carboidrato perto do treino para recuperar bem.",
    burnPerMin: 8,
    refuelWorkout: true,
  },
  forca: {
    baseKcal: 2700,
    protein: 0.28,
    carbs: 0.45,
    fat: 0.27,
    tip: "Mantenha energia estável: arroz, batata ou pão integral ajudam nas séries pesadas.",
    burnPerMin: 7.5,
    refuelWorkout: true,
  },
  definicao: {
    baseKcal: 2300,
    protein: 0.35,
    carbs: 0.35,
    fat: 0.3,
    tip: "Proteína alta e carboidrato mais controlado. O visual acompanha o déficit leve e o treino.",
    burnPerMin: 8.5,
    refuelWorkout: false,
  },
  emagrecimento: {
    baseKcal: 2000,
    protein: 0.35,
    carbs: 0.35,
    fat: 0.3,
    tip: "Déficit calórico manda na queima. Prefira volume com verduras e proteína magra.",
    burnPerMin: 9,
    refuelWorkout: false,
  },
  resistencia: {
    baseKcal: 2500,
    protein: 0.25,
    carbs: 0.5,
    fat: 0.25,
    tip: "Carboidrato é combustível: fruta, aveia e arroz ajudam a aguentar o ritmo.",
    burnPerMin: 9,
    refuelWorkout: true,
  },
  mobilidade: {
    baseKcal: 2200,
    protein: 0.28,
    carbs: 0.42,
    fat: 0.3,
    tip: "Sessão leve pede comida de manutenção: proteína, verdura e água ao longo do dia.",
    burnPerMin: 4,
    refuelWorkout: false,
  },
};

export const levelKcalAdjust: Record<Level, number> = {
  iniciante: -150,
  intermediario: 0,
  avancado: 150,
};

/** Catálogo estático — porções em medidas caseiras, tom brasileiro. */
export const mealTemplates: MealTemplate[] = [
  {
    id: "cafe-ovos-aveia",
    slot: "cafe",
    title: "Ovos com aveia",
    goals: ["hipertrofia", "forca", "resistencia", "definicao", "mobilidade"],
    baseKcal: 550,
    items: [
      { name: "Ovos", portion: "3 unidades" },
      { name: "Aveia em flocos", portion: "5 colheres de sopa" },
      { name: "Banana", portion: "1 unidade" },
      { name: "Leite ou bebida vegetal", portion: "200 ml" },
    ],
    tip: "Bom antes de treinar de manhã.",
  },
  {
    id: "cafe-tapioca-queijo",
    slot: "cafe",
    title: "Tapioca com queijo",
    goals: ["emagrecimento", "definicao", "resistencia"],
    baseKcal: 420,
    items: [
      { name: "Tapioca", portion: "3 colheres de sopa (goma)" },
      { name: "Queijo minas ou cottage", portion: "2 fatias / 100 g" },
      { name: "Ovo", portion: "1 unidade" },
      { name: "Café sem açúcar", portion: "1 xícara" },
    ],
  },
  {
    id: "cafe-pao-ovos",
    slot: "cafe",
    title: "Pão com ovos",
    goals: ["hipertrofia", "forca", "resistencia"],
    baseKcal: 600,
    items: [
      { name: "Pão integral", portion: "2 fatias" },
      { name: "Ovos mexidos", portion: "3 unidades" },
      { name: "Abacate", portion: "1/4 unidade" },
      { name: "Fruta", portion: "1 unidade" },
    ],
  },
  {
    id: "cafe-iogurte-proteina",
    slot: "cafe",
    title: "Iogurte proteico",
    goals: ["emagrecimento", "definicao", "hipertrofia"],
    baseKcal: 400,
    items: [
      { name: "Iogurte natural", portion: "200 g" },
      { name: "Whey (opcional)", portion: "1 scoop" },
      { name: "Morango ou mamão", portion: "1 xícara" },
      { name: "Granola leve", portion: "2 colheres de sopa" },
    ],
  },
  {
    id: "almoco-frango-arroz",
    slot: "almoco",
    title: "Frango com arroz e feijão",
    goals: ["hipertrofia", "forca", "resistencia", "definicao", "emagrecimento", "mobilidade"],
    baseKcal: 700,
    items: [
      { name: "Peito de frango grelhado", portion: "150–180 g" },
      { name: "Arroz", portion: "4 colheres de sopa" },
      { name: "Feijão", portion: "1 concha" },
      { name: "Salada crua", portion: "à vontade" },
    ],
  },
  {
    id: "almoco-carne-batata",
    slot: "almoco",
    title: "Carne com batata-doce",
    goals: ["hipertrofia", "forca", "definicao"],
    baseKcal: 750,
    items: [
      { name: "Patinho ou alcatra", portion: "150 g" },
      { name: "Batata-doce", portion: "1 unidade média" },
      { name: "Brócolis ou legume", portion: "1 prato de sobremesa" },
      { name: "Azeite", portion: "1 colher de chá" },
    ],
  },
  {
    id: "almoco-peixe-salada",
    slot: "almoco",
    title: "Peixe com salada reforçada",
    goals: ["emagrecimento", "definicao", "resistencia"],
    baseKcal: 550,
    items: [
      { name: "Tilápia ou salmão", portion: "150 g" },
      { name: "Quinoa ou arroz", portion: "3 colheres de sopa" },
      { name: "Salada colorida", portion: "à vontade" },
      { name: "Abacate", portion: "2 colheres de sopa" },
    ],
  },
  {
    id: "almoco-ovo-arroz",
    slot: "almoco",
    title: "Ovos com arroz e legumes",
    goals: ["emagrecimento", "definicao", "hipertrofia", "resistencia", "mobilidade"],
    baseKcal: 620,
    items: [
      { name: "Ovos", portion: "3–4 unidades" },
      { name: "Arroz", portion: "3–4 colheres de sopa" },
      { name: "Feijão ou lentilha", portion: "1/2 concha" },
      { name: "Legumes refogados", portion: "1 prato de sobremesa" },
    ],
  },
  {
    id: "lanche-whey-fruta",
    slot: "lanche",
    title: "Shake com fruta",
    goals: ["hipertrofia", "forca", "definicao", "emagrecimento", "resistencia", "mobilidade"],
    baseKcal: 280,
    items: [
      { name: "Whey ou leite", portion: "1 scoop / 200 ml" },
      { name: "Banana ou maçã", portion: "1 unidade" },
      { name: "Pasta de amendoim (opcional)", portion: "1 colher de chá" },
    ],
  },
  {
    id: "lanche-iogurte-castanha",
    slot: "lanche",
    title: "Iogurte com castanhas",
    goals: ["definicao", "emagrecimento", "forca"],
    baseKcal: 320,
    items: [
      { name: "Iogurte natural", portion: "170 g" },
      { name: "Castanhas", portion: "1 punhado (15 g)" },
      { name: "Mel (opcional)", portion: "1 colher de chá" },
    ],
  },
  {
    id: "lanche-pao-atum",
    slot: "lanche",
    title: "Pão com atum",
    goals: ["hipertrofia", "forca", "resistencia", "definicao", "mobilidade"],
    baseKcal: 350,
    items: [
      { name: "Pão integral", portion: "1–2 fatias" },
      { name: "Atum em água", portion: "1/2 lata" },
      { name: "Tomate", portion: "2 rodelas" },
    ],
  },
  {
    id: "lanche-tapioca-ovo",
    slot: "lanche",
    title: "Tapioca com ovo",
    goals: ["emagrecimento", "definicao", "resistencia"],
    baseKcal: 300,
    items: [
      { name: "Tapioca", portion: "2 colheres de sopa" },
      { name: "Ovo", portion: "1–2 unidades" },
      { name: "Chá ou café", portion: "1 xícara" },
    ],
  },
  {
    id: "jantar-frango-legumes",
    slot: "jantar",
    title: "Frango com legumes",
    goals: ["emagrecimento", "definicao", "hipertrofia", "forca", "resistencia", "mobilidade"],
    baseKcal: 550,
    items: [
      { name: "Frango grelhado", portion: "140–160 g" },
      { name: "Arroz ou batata", portion: "3 colheres / 1/2 unidade" },
      { name: "Legumes no vapor", portion: "à vontade" },
      { name: "Salada", portion: "à vontade" },
    ],
  },
  {
    id: "jantar-omelete",
    slot: "jantar",
    title: "Omelete reforçada",
    goals: ["emagrecimento", "definicao", "forca"],
    baseKcal: 480,
    items: [
      { name: "Ovos", portion: "3 unidades" },
      { name: "Queijo branco", portion: "1 fatia" },
      { name: "Vegetais (espinafre, tomate)", portion: "1 xícara" },
      { name: "Salada", portion: "à vontade" },
    ],
  },
  {
    id: "jantar-carne-salada",
    slot: "jantar",
    title: "Carne magra com salada",
    goals: ["hipertrofia", "forca", "definicao"],
    baseKcal: 600,
    items: [
      { name: "Carne magra", portion: "150 g" },
      { name: "Arroz", portion: "3 colheres de sopa" },
      { name: "Feijão", portion: "1/2 concha" },
      { name: "Salada e legume", portion: "à vontade" },
    ],
  },
  {
    id: "jantar-sopa-proteina",
    slot: "jantar",
    title: "Sopa com proteína",
    goals: ["emagrecimento", "resistencia", "definicao"],
    baseKcal: 450,
    items: [
      { name: "Sopa de legumes", portion: "1 prato fundo" },
      { name: "Frango desfiado ou ovo", portion: "100 g / 2 ovos" },
      { name: "Torrada integral", portion: "1 unidade" },
    ],
  },
];

export function mealsForGoal(goal: GoalId, slot: MealSlot): MealTemplate[] {
  return mealTemplates.filter((meal) => meal.slot === slot && meal.goals.includes(goal));
}
