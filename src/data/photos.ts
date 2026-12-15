import { legacyPhotoIds, repdbMedia } from "./repdbMedia";

const freeBase = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises";

/**
 * Exercícios dinâmicos com só uma ilustração: reaproveitam um par início/fim
 * do RepDB com o mesmo movimento (ou variação bem próxima).
 */
const pairFromRepdb: Record<string, string> = {
  // Flexão hindu = onda do pike/cão descendente até o peito aberto
  "flexao-hindu": "downward-dog-to-upward-dog",
  "dive-bomber": "downward-dog-to-upward-dog",
  "barra-australiana-supinada": "inverted-row",
  "barra-australiana-pes-elevados": "inverted-row",
  "pistol-assistido": "pistol-squat",
  "pendurada-ativa": "scapular-pull-ups",
  "mergulho-negativo": "dips",
  "barra-salto": "assisted-pull-ups",
  "peito-na-barra": "pull-up",
  "barra-typewriter": "archer-pull-ups",
  "flexao-uma-mao": "archer-push-ups",
  "korean-dip": "straight-bar-dips",
  "butt-kicks": "heel-flicks",
  "glute-ham-raise": "nordic-hamstring-curl",
  "patinador": "side-lunge",
  // Corda de batalha contínua → par do slam (mesmo padrão de onda)
  "battle-ropes": "battle-rope-double-slam",
};

/** Pares locais início/fim em `public/exercises/`. */
const localPairs: Record<string, [string, string]> = {
  "flexao-escapular": ["flexao-escapular-start.jpg", "flexao-escapular-peak.jpg"],
};

/**
 * Movimento contínuo sem par no RepDB: GIF local anima o padrão.
 * (Continua como `single`, mas o arquivo se move.)
 */
const animatedLocals: Record<string, string> = {
  burpees: "burpee.gif",
};

/** Isometrias / poses com uma ilustração flat (não precisam de par). */
const illustrated = new Set([
  "parada-mao-parede",
  "apoio-paralelas",
  "front-lever-tuck",
  "back-lever-tuck",
]);

export type ExerciseMedia =
  | { kind: "pair"; src: [string, string]; source: "repdb" | "free" | "ia" }
  | { kind: "single"; src: string; source: "ia" | "repdb" };

const local = (file: string) => `${import.meta.env.BASE_URL}exercises/${file}`;
const repdbUrl = (file: string) => `${import.meta.env.BASE_URL}repdb/images/flat/${file}`;

function pairFromFlat(flat?: { start?: string; peak?: string; main?: string }): ExerciseMedia | null {
  if (flat?.start && flat?.peak) {
    return { kind: "pair", src: [repdbUrl(flat.start), repdbUrl(flat.peak)], source: "repdb" };
  }
  return null;
}

export function exerciseMedia(id: string): ExerciseMedia | null {
  const localPair = localPairs[id];
  if (localPair) {
    return { kind: "pair", src: [local(localPair[0]), local(localPair[1])], source: "ia" };
  }

  const mappedId = pairFromRepdb[id];
  if (mappedId) {
    const mapped = pairFromFlat(repdbMedia[mappedId]);
    if (mapped) return mapped;
  }

  const animated = animatedLocals[id];
  if (animated) {
    return { kind: "single", src: local(animated), source: "ia" };
  }

  const flat = repdbMedia[id];
  if (flat) {
    const pair = pairFromFlat(flat);
    if (pair) return pair;
    const one = flat.main || flat.start || flat.peak;
    if (one) return { kind: "single", src: repdbUrl(one), source: "repdb" };
  }

  const photoId = legacyPhotoIds[id];
  if (photoId) {
    return {
      kind: "pair",
      src: [`${freeBase}/${photoId}/0.jpg`, `${freeBase}/${photoId}/1.jpg`],
      source: "free",
    };
  }
  if (illustrated.has(id)) {
    return { kind: "single", src: local(`${id}.jpg`), source: "ia" };
  }
  return null;
}
