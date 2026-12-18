import { legacyPhotoIds, repdbMedia } from "./repdbMedia";

const freeBase = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises";

/**
 * Exercícios dinâmicos com só uma ilustração: reaproveitam um par início/fim
 * do RepDB com o mesmo movimento (ou variação bem próxima).
 */
const pairFromRepdb: Record<string, string> = {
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
  "battle-ropes": "battle-rope-double-slam",
};

/** Pares locais início/fim em `public/exercises/`. */
const localPairs: Record<string, [string, string]> = {
  "flexao-escapular": ["flexao-escapular-start.jpg", "flexao-escapular-peak.jpg"],
};

/**
 * GIFs locais em `public/exercises/` — demonstração animada do movimento.
 * Aceita ids do app e aliases do RepDB.
 */
const animatedLocals: Record<string, string> = {
  burpee: "burpee.gif",
  burpees: "burpee.gif",
  "bear-crawl": "bear-crawl.gif",
  "barra-fechada": "barra-fechada.gif",
  "close-grip-pull-ups": "barra-fechada.gif",
  "crossover-medio": "crossover-medio.gif",
  "cable-fly": "crossover-medio.gif",
  "dips-cadeira": "dips-cadeira.gif",
  "bench-dips": "dips-cadeira.gif",
  "flexao-arqueiro": "flexao-arqueiro.gif",
  "archer-push-ups": "flexao-arqueiro.gif",
  "flexao-joelhos": "flexao-joelhos.gif",
  "knee-push-ups": "flexao-joelhos.gif",
  "flexao-spiderman": "flexao-spiderman.gif",
  "spiderman-push-up": "flexao-spiderman.gif",
  "l-sit-chao": "l-sit-chao.gif",
  "l-sit": "l-sit-chao.gif",
  pistol: "pistol.gif",
  "pistol-squat": "pistol.gif",
  "planche-lean": "planche-lean.gif",
  "planche-lean-floor": "planche-lean.gif",
  polichinelo: "polichinelo.gif",
  "jumping-jacks": "polichinelo.gif",
  "pullover-cabo": "pullover-cabo.gif",
};

/** Isometrias / poses com uma ilustração flat (não precisam de par). */
const illustrated = new Set([
  "parada-mao-parede",
  "apoio-paralelas",
  "front-lever-tuck",
  "back-lever-tuck",
]);

export type ExerciseMedia =
  | {
      kind: "pair";
      src: [string, string];
      source: "repdb" | "free" | "ia";
      /** GIF real do movimento, quando existir em public/exercises. */
      gif?: string;
    }
  | { kind: "single"; src: string; source: "ia" | "repdb"; animated?: boolean };

const local = (file: string) => `${import.meta.env.BASE_URL}exercises/${file}`;
const repdbUrl = (file: string) => `${import.meta.env.BASE_URL}repdb/images/flat/${file}`;

function pairFromFlat(flat?: { start?: string; peak?: string; main?: string }): ExerciseMedia | null {
  if (flat?.start && flat?.peak) {
    return { kind: "pair", src: [repdbUrl(flat.start), repdbUrl(flat.peak)], source: "repdb" };
  }
  return null;
}

function withGif(id: string, media: ExerciseMedia): ExerciseMedia {
  const file = animatedLocals[id];
  if (!file) return media;
  const gif = local(file);
  if (media.kind === "pair") return { ...media, gif };
  return { kind: "single", src: gif, source: "ia", animated: true };
}

export function exerciseMedia(id: string): ExerciseMedia | null {
  const localPair = localPairs[id];
  if (localPair) {
    return withGif(id, {
      kind: "pair",
      src: [local(localPair[0]), local(localPair[1])],
      source: "ia",
    });
  }

  const mappedId = pairFromRepdb[id];
  if (mappedId) {
    const mapped = pairFromFlat(repdbMedia[mappedId]);
    if (mapped) return withGif(id, mapped);
  }

  const flat = repdbMedia[id];
  if (flat) {
    const pair = pairFromFlat(flat);
    if (pair) return withGif(id, pair);
    const one = flat.main || flat.start || flat.peak;
    if (one) {
      const gifFile = animatedLocals[id];
      if (gifFile) {
        return { kind: "single", src: local(gifFile), source: "ia", animated: true };
      }
      return { kind: "single", src: repdbUrl(one), source: "repdb" };
    }
  }

  const animated = animatedLocals[id];
  if (animated) {
    return { kind: "single", src: local(animated), source: "ia", animated: true };
  }

  const photoId = legacyPhotoIds[id];
  if (photoId) {
    return withGif(id, {
      kind: "pair",
      src: [`${freeBase}/${photoId}/0.jpg`, `${freeBase}/${photoId}/1.jpg`],
      source: "free",
    });
  }
  if (illustrated.has(id)) {
    return { kind: "single", src: local(`${id}.jpg`), source: "ia" };
  }
  return null;
}
