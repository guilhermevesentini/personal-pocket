import type { Env, GearId, GearKitId } from "../types";

export const gearMeta: {
  id: GearId;
  label: string;
  places: Env[];
  blurb: string;
}[] = [
  {
    id: "corporal",
    label: "Peso do corpo",
    places: ["academia", "indoor", "outdoor"],
    blurb: "Flexão, agachamento, prancha e o resto sem carga externa.",
  },
  {
    id: "halteres",
    label: "Halteres",
    places: ["academia", "indoor"],
    blurb: "Pares ou ajustáveis em casa ou na academia.",
  },
  {
    id: "barra",
    label: "Barra e anilhas",
    places: ["academia", "indoor"],
    blurb: "Barra reta, W ou hexagonal com peso.",
  },
  {
    id: "elastico",
    label: "Elásticos",
    places: ["academia", "indoor", "outdoor"],
    blurb: "Faixas de resistência para puxar, empurrar e aquecer.",
  },
  {
    id: "kettlebell",
    label: "Kettlebell",
    places: ["academia", "indoor"],
    blurb: "Balanço, goblet e carregamentos.",
  },
  {
    id: "banco",
    label: "Banco",
    places: ["academia", "indoor"],
    blurb: "Banco reto ou ajustável para apoio e mergulho.",
  },
  {
    id: "barra_fixa",
    label: "Barra fixa",
    places: ["academia", "indoor", "outdoor"],
    blurb: "Em casa, na academia ou na praça.",
  },
  {
    id: "paralelas",
    label: "Paralelas",
    places: ["academia", "indoor", "outdoor"],
    blurb: "Barras paralelas ou apoio de mergulho.",
  },
  {
    id: "argolas",
    label: "Argolas",
    places: ["academia", "outdoor"],
    blurb: "Argolas de ginástica na academia ou no parque.",
  },
  {
    id: "trx",
    label: "TRX / fita",
    places: ["academia", "indoor"],
    blurb: "Fita de suspensão ancorada na porta ou no rack.",
  },
  {
    id: "academia",
    label: "Máquinas da academia",
    places: ["academia"],
    blurb: "Cabo, smith, leg press, cadeira e o resto da sala.",
  },
];

export const gearLabel = Object.fromEntries(gearMeta.map((item) => [item.id, item.label])) as Record<
  GearId,
  string
>;

const allGearIds = gearMeta.map((item) => item.id);

/** Equipamentos sugeridos ao escolher o local (o usuário pode ajustar). */
export function defaultGearForPlace(place: Env): GearId[] {
  if (place === "academia") {
    return ["corporal", "halteres", "barra", "banco", "barra_fixa", "academia"];
  }
  if (place === "outdoor") {
    return ["corporal", "barra_fixa", "paralelas"];
  }
  return ["corporal"];
}

/** Equipamento completo sugerido para cada atalho de kit. */
export function gearForKit(kit: GearKitId): { place: Env; gear: GearId[] } {
  if (kit === "academia_completa") {
    return {
      place: "academia",
      gear: [
        "corporal",
        "halteres",
        "barra",
        "elastico",
        "kettlebell",
        "banco",
        "barra_fixa",
        "paralelas",
        "argolas",
        "trx",
        "academia",
      ],
    };
  }
  if (kit === "parque_completo") {
    return {
      place: "outdoor",
      gear: ["corporal", "barra_fixa", "paralelas", "argolas", "elastico"],
    };
  }
  if (kit === "peso_corpo") {
    return { place: "indoor", gear: ["corporal"] };
  }
  return { place: "indoor", gear: ["corporal"] };
}

export function detectGearKit(place: Env, gear: GearId[]): GearKitId {
  const set = new Set(gear);
  const fullGym = gearForKit("academia_completa").gear;
  const fullPark = gearForKit("parque_completo").gear;
  if (place === "academia" && fullGym.every((id) => set.has(id))) return "academia_completa";
  if (place === "outdoor" && fullPark.every((id) => set.has(id))) return "parque_completo";
  if (gear.length === 1 && gear[0] === "corporal") return "peso_corpo";
  return "personalizado";
}

export function gearForPlace(place: Env): typeof gearMeta {
  return gearMeta.filter((item) => item.places.includes(place));
}

export function isGearId(value: unknown): value is GearId {
  return typeof value === "string" && allGearIds.includes(value as GearId);
}

export function normalizeGear(value: unknown, place: Env): GearId[] {
  const allowed = new Set(gearForPlace(place).map((item) => item.id));
  const list = Array.isArray(value) ? value.filter(isGearId).filter((id) => allowed.has(id)) : [];
  const unique = [...new Set(list)];
  if (!unique.includes("corporal")) unique.unshift("corporal");
  if (unique.length === 1 && unique[0] === "corporal" && !Array.isArray(value)) {
    return defaultGearForPlace(place);
  }
  return unique;
}

/**
 * Mapeia o texto livre do RepDB e dos extras do app para os equipamentos do perfil.
 * Um exercício só entra se o usuário tiver tudo que o movimento pede
 * (peso do corpo sozinho sempre passa).
 */
export function exerciseGearNeeds(equipment: string[]): GearId[] {
  const needs = new Set<GearId>();
  for (const raw of equipment) {
    const text = raw.toLowerCase();
    if (/peso do corpo|bodyweight|nenhum|mesa|barra baixa|parede|wall|apoio/.test(text)) {
      needs.add("corporal");
      continue;
    }
    if (/halter|dumbbell/.test(text)) {
      needs.add("halteres");
      continue;
    }
    if (/kettlebell/.test(text)) {
      needs.add("kettlebell");
      continue;
    }
    if (/el[aá]stic|band|faixa/.test(text)) {
      needs.add("elastico");
      continue;
    }
    // Máquina antes de "pull-up": Assisted Pullup Machine não é barra fixa.
    if (
      /smith|cabo|cable|m[aá]quina|machine|assisted|assistid|leg press|hack|puxada|peck|crossover|extensora|flexora|polia|sled|esteira|bike|remo|erg|corda naval/.test(
        text,
      )
    ) {
      needs.add("academia");
      continue;
    }
    if (/barra fixa|pull.?up|chin.?up/.test(text)) {
      needs.add("barra_fixa");
      continue;
    }
    if (/paralel/.test(text)) {
      needs.add("paralelas");
      continue;
    }
    if (/argola|ring/.test(text)) {
      needs.add("argolas");
      continue;
    }
    if (/trx|suspens/.test(text)) {
      needs.add("trx");
      continue;
    }
    if (/banco romano|cadeira romana|captain|roman chair/.test(text)) {
      needs.add("academia");
      continue;
    }
    if (/banco|bench/.test(text)) {
      needs.add("banco");
      continue;
    }
    if (
      /barra|barbell|anilhas|ez.?bar|w\b|hexagonal|medicine|slam|wall ball|bosu|bola|caixa|caixote|sandbag|ghd|wrist roller|climbing rope/.test(
        text,
      )
    ) {
      if (/medicine|slam|wall ball|bosu|bola su|caixa|caixote|sandbag/.test(text)) {
        needs.add("academia");
      } else {
        needs.add("barra");
      }
      continue;
    }
    // Desconhecido: exige sala de musculação para não vazar máquina sem o usuário ter
    needs.add("academia");
  }
  if (needs.size === 0) needs.add("corporal");
  return [...needs];
}

export function exerciseFitsGear(equipment: string[], gear: GearId[]): boolean {
  const owned = new Set(gear);
  const needs = exerciseGearNeeds(equipment);
  return needs.every((need) => need === "corporal" || owned.has(need));
}

/** Peso do corpo no chão ou na parede cabe em casa, praça e academia. */
export function exerciseFitsPlace(
  exercise: { env: Env[]; equipment: string[]; loading: "externa" | "corporal" },
  place: Env,
): boolean {
  if (exercise.env.includes(place)) return true;
  return (
    exercise.loading === "corporal" &&
    exerciseFitsGear(exercise.equipment, ["corporal"])
  );
}

export function exerciseFitsContext(
  exercise: { env: Env[]; equipment: string[]; loading: "externa" | "corporal" },
  place: Env,
  gear: GearId[],
): boolean {
  return exerciseFitsPlace(exercise, place) && exerciseFitsGear(exercise.equipment, gear);
}
