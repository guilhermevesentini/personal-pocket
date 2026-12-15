import type { Exercise } from "../types";

export type FigureKey =
  | "supino"
  | "supino-inclinado"
  | "crucifixo"
  | "crossover"
  | "flexao"
  | "flexao-inclinada"
  | "flexao-declinada"
  | "mergulho"
  | "triceps-banco"
  | "puxada"
  | "barra-fixa"
  | "remada"
  | "australiana"
  | "pullover"
  | "desenvolvimento"
  | "elevacao-lateral"
  | "encolhimento"
  | "rosca"
  | "triceps-polia"
  | "triceps-testa"
  | "agachamento"
  | "bulgaro"
  | "leg-press"
  | "stiff"
  | "hip-thrust"
  | "panturrilha"
  | "flexora"
  | "extensora"
  | "abdominal"
  | "prancha"
  | "hollow"
  | "elevacao-joelhos"
  | "bird-dog"
  | "parada"
  | "pike"
  | "pliometrico"
  | "l-sit"
  | "peito"
  | "costas"
  | "ombro"
  | "biceps"
  | "triceps"
  | "pernas"
  | "gluteos"
  | "abdomen";

const familyMap: Record<string, FigureKey> = {
  "supino-reto": "supino",
  "supino-inclinado": "supino-inclinado",
  desenvolvimento: "desenvolvimento",
  puxada: "puxada",
  "barra-fixa": "barra-fixa",
  australiana: "australiana",
  "elevacao-lateral": "elevacao-lateral",
  encolhimento: "encolhimento",
  "rosca-direta": "rosca",
  "triceps-testa": "triceps-testa",
  agachamento: "agachamento",
  bulgaro: "bulgaro",
  panturrilha: "panturrilha",
  flexora: "flexora",
  "elevacao-pelvica": "hip-thrust",
  "abdominal-supra": "abdominal",
  flexao: "flexao",
  mergulho: "mergulho",
};

export function figureKey(exercise: Exercise): FigureKey {
  if (exercise.family && familyMap[exercise.family]) {
    return familyMap[exercise.family];
  }

  const blob = `${exercise.id} ${exercise.name} ${exercise.aliases.join(" ")}`.toLowerCase();

  if (/l-sit/.test(blob)) return "l-sit";
  if (/crossover|polia alta|polia baixa|polia m[eé]dia/.test(blob)) return "crossover";
  if (/crucifixo|peck|voador/.test(blob)) return "crucifixo";
  if (/pullover/.test(blob)) return "pullover";
  if (/supino.*inclin|inclin.*supino/.test(blob)) return "supino-inclinado";
  if (/supino/.test(blob)) return "supino";
  if (/flex[aã]o.*inclin|inclinada/.test(blob) && /flex/.test(blob)) return "flexao-inclinada";
  if (/flex[aã]o.*declin|declinada|p[eé]s elev/.test(blob) && /flex/.test(blob)) {
    return "flexao-declinada";
  }
  if (/diamante|pike/.test(blob) && /flex|pike/.test(blob)) {
    return /pike/.test(blob) ? "pike" : "flexao";
  }
  if (/flex[aã]o|push.?up/.test(blob)) return "flexao";
  if (/banco.*tr[ií]ceps|tr[ií]ceps.*banco/.test(blob)) return "triceps-banco";
  if (/mergulho|paralela|dip/.test(blob)) return "mergulho";
  if (/australiana|inverted row/.test(blob)) return "australiana";
  if (/barra fixa|barra pron|barra supin|chin.?up|pull.?up|muscle.?up/.test(blob)) {
    return "barra-fixa";
  }
  if (/puxada|pulldown|lat.?pull/.test(blob)) return "puxada";
  if (/remada|row/.test(blob)) return "remada";
  if (/desenvolv|military|ombros? com/.test(blob)) return "desenvolvimento";
  if (/lateral|eleva[cç][aã]o.*ombro|front raise/.test(blob)) return "elevacao-lateral";
  if (/encolh|shrug/.test(blob)) return "encolhimento";
  if (/rosca|curl|scott|martelo|concentrada/.test(blob)) return "rosca";
  if (/testa|fran[cç][eê]s|skull/.test(blob)) return "triceps-testa";
  if (/tr[ií]ceps.*(polia|corda|coice|m[aá]quina)|pulley.*tr[ií]/.test(blob)) {
    return "triceps-polia";
  }
  if (/b[uú]lgaro|afundo|lunge/.test(blob)) return "bulgaro";
  if (/leg.?press|hack|leg press/.test(blob)) return "leg-press";
  if (/stiff|terra|deadlift|levantamento terra/.test(blob)) return "stiff";
  if (/hip.?thrust|eleva[cç][aã]o p[eé]lv|gl[uú]teo pont/.test(blob)) return "hip-thrust";
  if (/panturrilha|calf/.test(blob)) return "panturrilha";
  if (/flexora|mesa flexora|curl de perna/.test(blob)) return "flexora";
  if (/extensora|cadeira extensora/.test(blob)) return "extensora";
  if (/agach|squat|pistol|afundo/.test(blob)) return "agachamento";
  if (/prancha|plank|hollow|dead bug|bird.?dog|superman/.test(blob)) {
    if (/hollow/.test(blob)) return "hollow";
    if (/bird/.test(blob)) return "bird-dog";
    if (/prancha|plank/.test(blob)) return "prancha";
    return "prancha";
  }
  if (/joelhos na barra|eleva[cç][aã]o de joelhos|hanging|toes.?to/.test(blob)) {
    return "elevacao-joelhos";
  }
  if (/abdominal|crunch|supra|infra|bicicleta|roda abdominal|ab wheel/.test(blob)) {
    return "abdominal";
  }
  if (/parada de m[aã]o|handstand/.test(blob)) return "parada";
  if (/pike/.test(blob)) return "pike";
  if (exercise.pattern === "pliometrico" || /explos|salto|jump|burpee/.test(blob)) {
    return "pliometrico";
  }

  const muscle = exercise.muscles[0];
  if (muscle === "peito") return "peito";
  if (muscle === "costas") return "costas";
  if (muscle === "ombro") return "ombro";
  if (muscle === "biceps") return "biceps";
  if (muscle === "triceps") return "triceps";
  if (muscle === "gluteos") return "gluteos";
  if (muscle === "abdomen") return "abdomen";
  if (muscle === "panturrilha") return "panturrilha";
  return "pernas";
}
