import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { muscleColor } from "../data/labels";
import { exerciseMedia } from "../data/photos";
import { figureKey, type FigureKey } from "../lib/figureKey";
import type { Exercise } from "../types";
import { LazyImage } from "./LazyImage";

type Size = "sm" | "md" | "lg";

const sizes: Record<Size, number> = { sm: 64, md: 120, lg: 220 };

function credit(source: "repdb" | "free" | "ia") {
  if (source === "repdb") {
    return (
      <>
        Exercise data by{" "}
        <a href="https://repdb.co" target="_blank" rel="nofollow noreferrer">
          RepDB (repdb.co)
        </a>
        . Início e Fim são estáticos; o último slide anima o movimento. Siga o passo a passo se a
        variação for diferente.
      </>
    );
  }
  if (source === "free") {
    return (
      <>
        Foto de referência do{" "}
        <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noreferrer">
          free-exercise-db
        </a>{" "}
        (domínio público). Início e Fim são estáticos; o último slide anima o movimento.
      </>
    );
  }
  return (
    <>
      Ilustração do Personal Pocket. Início e Fim são estáticos; o último slide anima o movimento.
      Siga o passo a passo se a variação for diferente.
    </>
  );
}

/** Loop visual Início ↔ Fim (como um GIF) quando não há arquivo .gif. */
function LoopDemo({
  src,
  name,
  active,
  priority,
  onError,
}: {
  src: [string, string];
  name: string;
  active: boolean;
  priority: boolean;
  onError: () => void;
}) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setPhase((value) => (value === 0 ? 1 : 0)), 900);
    return () => window.clearInterval(id);
  }, [active]);

  return (
    <div className="photo-frame motion-slide loop-demo" aria-label={`Demonstração animada de ${name}`}>
      {src.map((url, layer) => (
        <div
          key={url}
          className={layer === phase ? "loop-layer is-on" : "loop-layer"}
          aria-hidden={layer !== phase}
        >
          <LazyImage src={url} alt="" priority={priority && layer === 0} onError={onError} />
        </div>
      ))}
      <span>Movimento</span>
    </div>
  );
}

type Slide =
  | { key: string; label: string; kind: "gif"; src: string }
  | { key: string; label: string; kind: "loop"; src: [string, string] }
  | { key: string; label: string; kind: "still"; src: string };

/** Carrossel: Início + Fim + Movimento animado. */
function MotionSlider({
  src,
  gif,
  name,
  priority,
  startAt = 0,
  onError,
}: {
  src: [string, string];
  gif?: string;
  name: string;
  priority: boolean;
  startAt?: number;
  onError: () => void;
}) {
  const slides: Slide[] = [
    { key: "start", label: "Início", kind: "still", src: src[0] },
    { key: "end", label: "Fim", kind: "still", src: src[1] },
    gif
      ? { key: "gif", label: "Movimento", kind: "gif", src: gif }
      : { key: "loop", label: "Movimento", kind: "loop", src },
  ];
  const [index, setIndex] = useState(startAt);
  const startX = useRef<number | null>(null);
  const dragging = useRef(false);

  function go(next: number) {
    setIndex(Math.max(0, Math.min(slides.length - 1, next)));
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    startX.current = event.clientX;
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!dragging.current || startX.current == null) return;
    const delta = event.clientX - startX.current;
    dragging.current = false;
    startX.current = null;
    if (Math.abs(delta) < 40) return;
    go(delta < 0 ? index + 1 : index - 1);
  }

  function onPointerCancel() {
    dragging.current = false;
    startX.current = null;
  }

  return (
    <div className="motion-slider">
      <div
        className="motion-viewport"
        role="region"
        aria-roledescription="carrossel"
        aria-label={`Como fazer ${name}: início, fim e movimento animado`}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div className="motion-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {slides.map((slide, slideIndex) => {
            if (slide.kind === "loop") {
              return (
                <LoopDemo
                  key={slide.key}
                  src={slide.src}
                  name={name}
                  active={slideIndex === index}
                  priority={priority}
                  onError={onError}
                />
              );
            }
            return (
              <div
                key={slide.key}
                className="photo-frame motion-slide"
                aria-hidden={slideIndex !== index}
              >
                <LazyImage
                  src={slide.src}
                  alt={`${name}, ${slide.label}`}
                  priority={priority && slideIndex === 0}
                  onError={onError}
                />
                <span>{slide.label}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="motion-controls">
        <button
          type="button"
          className="icon-btn"
          aria-label="Anterior"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          ←
        </button>
        <div className="motion-dots" role="tablist" aria-label="Posições do movimento">
          {slides.map((slide, dot) => (
            <button
              key={slide.key}
              type="button"
              role="tab"
              aria-selected={dot === index}
              aria-label={slide.label}
              className={dot === index ? "motion-dot on" : "motion-dot"}
              onClick={() => go(dot)}
            />
          ))}
        </div>
        <button
          type="button"
          className="icon-btn"
          aria-label="Próximo"
          disabled={index === slides.length - 1}
          onClick={() => go(index + 1)}
        >
          →
        </button>
      </div>
      <p className="motion-hint">
        {slides[index]?.label === "Movimento"
          ? "Demonstração animada do exercício"
          : "Deslize: Início → Fim → Movimento animado"}
      </p>
    </div>
  );
}

export function ExerciseFigure({
  exercise,
  size = "md",
  className = "",
}: {
  exercise: Exercise;
  size?: Size;
  className?: string;
}) {
  const media = exerciseMedia(exercise.id);
  const [failed, setFailed] = useState(false);
  const classes = `ex-figure ${size} ${className}`.trim();

  if (media && !failed) {
    const priority = size === "lg" || size === "md";
    if (media.kind === "single") {
      if (size === "sm") {
        return (
          <figure className={`${classes} is-photo`}>
            <LazyImage
              src={media.src}
              alt=""
              width={64}
              height={64}
              onError={() => setFailed(true)}
            />
          </figure>
        );
      }
      // Uma imagem só: sem carrossel — só a figura estática (ou GIF, se já for animado).
      return (
        <figure className={`${classes} is-photo is-single`}>
          <div className="photo-frame">
            <LazyImage
              src={media.src}
              alt={exercise.name}
              priority={priority}
              onError={() => setFailed(true)}
            />
            {size === "lg" && media.animated && <span>Movimento</span>}
          </div>
          {size === "lg" && <figcaption>{credit(media.source)}</figcaption>}
        </figure>
      );
    }
    // Par Início/Fim vira carrossel: o terceiro slide anima as duas imagens.
    if (size === "lg" || size === "md") {
      return (
        <figure className={`${classes} is-photo is-motion`}>
          <MotionSlider
            src={media.src}
            gif={media.gif}
            name={exercise.name}
            priority={priority}
            startAt={size === "md" ? 2 : 0}
            onError={() => setFailed(true)}
          />
          {size === "lg" && <figcaption>{credit(media.source)}</figcaption>}
        </figure>
      );
    }

    if (size === "sm") {
      return (
        <figure className={`${classes} is-photo`}>
          <LazyImage
            src={media.src[0]}
            alt=""
            width={64}
            height={64}
            onError={() => setFailed(true)}
          />
        </figure>
      );
    }

    return (
      <figure className={`${classes} is-photo`}>
        <div className="photo-pair">
          {media.src.map((src, index) => (
            <div key={src} className="photo-frame">
              <LazyImage
                src={src}
                alt={`${exercise.name}, ${index === 0 ? "posição inicial" : "posição final"}`}
                priority={priority && index === 0}
                onError={() => setFailed(true)}
              />
              <span>{index === 0 ? "Início" : "Fim"}</span>
            </div>
          ))}
        </div>
      </figure>
    );
  }

  return (
    <figure className={classes} aria-hidden="true" title={`Ilustração: ${exercise.name}`}>
      <StickFigure exercise={exercise} px={sizes[size]} />
    </figure>
  );
}

function StickFigure({ exercise, px }: { exercise: Exercise; px: number }) {
  return (
    <svg viewBox="0 0 120 120" width={px} height={px} role="img">
      <rect width="120" height="120" rx="22" fill="var(--bg-3)" />
      <Pose kind={figureKey(exercise)} accent={muscleColor[exercise.muscles[0]]} />
    </svg>
  );
}

function Pose({ kind, accent }: { kind: FigureKey; accent: string }) {
  switch (kind) {
    case "supino":
      return <BenchPress accent={accent} incline={0} />;
    case "supino-inclinado":
      return <BenchPress accent={accent} incline={18} />;
    case "crucifixo":
      return <Fly accent={accent} />;
    case "crossover":
      return <Crossover accent={accent} />;
    case "flexao":
      return <PushUp accent={accent} feet={0} />;
    case "flexao-inclinada":
      return <PushUp accent={accent} feet={-10} />;
    case "flexao-declinada":
      return <PushUp accent={accent} feet={12} />;
    case "mergulho":
      return <Dip accent={accent} />;
    case "triceps-banco":
      return <BenchDip accent={accent} />;
    case "puxada":
      return <LatPull accent={accent} />;
    case "barra-fixa":
      return <HangPull accent={accent} />;
    case "remada":
      return <Row accent={accent} />;
    case "australiana":
      return <Australian accent={accent} />;
    case "pullover":
      return <Pullover accent={accent} />;
    case "desenvolvimento":
      return <Press accent={accent} />;
    case "elevacao-lateral":
      return <LateralRaise accent={accent} />;
    case "encolhimento":
      return <Shrug accent={accent} />;
    case "rosca":
      return <Curl accent={accent} />;
    case "triceps-polia":
      return <Pushdown accent={accent} />;
    case "triceps-testa":
      return <SkullCrush accent={accent} />;
    case "agachamento":
      return <Squat accent={accent} />;
    case "bulgaro":
      return <Bulgarian accent={accent} />;
    case "leg-press":
      return <LegPress accent={accent} />;
    case "stiff":
      return <Hinge accent={accent} />;
    case "hip-thrust":
      return <HipThrust accent={accent} />;
    case "panturrilha":
      return <CalfRaise accent={accent} />;
    case "flexora":
      return <LegCurl accent={accent} />;
    case "extensora":
      return <LegExt accent={accent} />;
    case "abdominal":
      return <Crunch accent={accent} />;
    case "prancha":
      return <Plank accent={accent} />;
    case "hollow":
      return <Hollow accent={accent} />;
    case "elevacao-joelhos":
      return <HangingKnee accent={accent} />;
    case "bird-dog":
      return <BirdDog accent={accent} />;
    case "parada":
      return <Handstand accent={accent} />;
    case "pike":
      return <Pike accent={accent} />;
    case "pliometrico":
      return <Jump accent={accent} />;
    case "l-sit":
      return <LSit accent={accent} />;
    case "peito":
      return <PushUp accent={accent} feet={0} />;
    case "costas":
      return <Row accent={accent} />;
    case "ombro":
      return <Press accent={accent} />;
    case "biceps":
      return <Curl accent={accent} />;
    case "triceps":
      return <Pushdown accent={accent} />;
    case "gluteos":
      return <HipThrust accent={accent} />;
    case "abdomen":
      return <Crunch accent={accent} />;
    case "pernas":
    default:
      return <Squat accent={accent} />;
  }
}

function Stick({
  accent,
  cx,
  cy,
  head = 7,
  body,
  arms,
  legs,
  extras,
}: {
  accent: string;
  cx: number;
  cy: number;
  head?: number;
  body: [number, number, number, number];
  arms: Array<[number, number, number, number]>;
  legs: Array<[number, number, number, number]>;
  extras?: ReactNode;
}) {
  return (
    <g stroke={accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx={cx} cy={cy} r={head} fill={accent} stroke="none" opacity="0.95" />
      <line x1={body[0]} y1={body[1]} x2={body[2]} y2={body[3]} />
      {arms.map((line, index) => (
        <line key={`a${index}`} x1={line[0]} y1={line[1]} x2={line[2]} y2={line[3]} />
      ))}
      {legs.map((line, index) => (
        <line key={`l${index}`} x1={line[0]} y1={line[1]} x2={line[2]} y2={line[3]} />
      ))}
      {extras}
    </g>
  );
}

function Gear({ children }: { children: ReactNode }) {
  return (
    <g stroke="rgba(244,240,230,0.55)" strokeWidth="2.4" strokeLinecap="round" fill="none">
      {children}
    </g>
  );
}

function BenchPress({ accent, incline }: { accent: string; incline: number }) {
  const tilt = incline;
  return (
    <g>
      <Gear>
        <line x1="28" y1={78 - tilt} x2="92" y2={78 + tilt * 0.2} />
        <line x1="34" y1={78 - tilt} x2="34" y2="94" />
        <line x1="86" y1={78 + tilt * 0.2} x2="86" y2="94" />
        <line x1="40" y1={52 - tilt} x2="80" y2={52 - tilt} />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={42 - tilt * 0.4}
        body={[60, 49 - tilt * 0.4, 60, 70 - tilt * 0.1]}
        arms={[
          [60, 55 - tilt * 0.3, 42, 52 - tilt],
          [60, 55 - tilt * 0.3, 78, 52 - tilt],
        ]}
        legs={[
          [60, 70 - tilt * 0.1, 48, 86],
          [60, 70 - tilt * 0.1, 74, 86],
        ]}
      />
    </g>
  );
}

function Fly({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="30" y1="76" x2="90" y2="76" />
        <line x1="36" y1="76" x2="36" y2="94" />
        <line x1="84" y1="76" x2="84" y2="94" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={40}
        body={[60, 47, 60, 70]}
        arms={[
          [60, 54, 34, 48],
          [60, 54, 86, 48],
        ]}
        legs={[
          [60, 70, 48, 88],
          [60, 70, 74, 88],
        ]}
      />
    </g>
  );
}

function Crossover({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="24" y1="22" x2="24" y2="96" />
        <line x1="96" y1="22" x2="96" y2="96" />
        <line x1="18" y1="22" x2="30" y2="22" />
        <line x1="90" y1="22" x2="102" y2="22" />
        <path d="M24 28 C40 48, 50 62, 58 70" />
        <path d="M96 28 C80 48, 70 62, 62 70" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={42}
        body={[60, 49, 60, 74]}
        arms={[
          [60, 56, 46, 66],
          [60, 56, 74, 66],
        ]}
        legs={[
          [60, 74, 48, 98],
          [60, 74, 72, 98],
        ]}
      />
    </g>
  );
}

function PushUp({ accent, feet }: { accent: string; feet: number }) {
  return (
    <g>
      {feet !== 0 && (
        <Gear>
          <rect x={feet > 0 ? 78 : 18} y={feet > 0 ? 72 - feet : 78} width="22" height="10" rx="2" />
        </Gear>
      )}
      <Stick
        accent={accent}
        cx={38}
        cy={48}
        body={[44, 52, 78, 58 + feet * 0.15]}
        arms={[
          [48, 54, 34, 72],
          [48, 54, 52, 72],
        ]}
        legs={[
          [78, 58 + feet * 0.15, 96, 72 - feet],
          [78, 58 + feet * 0.15, 88, 74 - feet * 0.6],
        ]}
      />
    </g>
  );
}

function Dip({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="34" y1="34" x2="34" y2="96" />
        <line x1="86" y1="34" x2="86" y2="96" />
        <line x1="28" y1="48" x2="40" y2="48" />
        <line x1="80" y1="48" x2="92" y2="48" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={36}
        body={[60, 43, 60, 68]}
        arms={[
          [60, 50, 36, 48],
          [60, 50, 84, 48],
        ]}
        legs={[
          [60, 68, 50, 92],
          [60, 68, 72, 92],
        ]}
      />
    </g>
  );
}

function BenchDip({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <rect x="68" y="58" width="28" height="10" rx="2" />
        <line x1="74" y1="68" x2="74" y2="92" />
        <line x1="90" y1="68" x2="90" y2="92" />
      </Gear>
      <Stick
        accent={accent}
        cx={58}
        cy={42}
        body={[58, 49, 58, 70]}
        arms={[
          [58, 54, 78, 58],
          [58, 54, 70, 56],
        ]}
        legs={[
          [58, 70, 42, 92],
          [58, 70, 54, 92],
        ]}
      />
    </g>
  );
}

function LatPull({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="30" y1="20" x2="90" y2="20" />
        <line x1="60" y1="20" x2="60" y2="34" />
        <line x1="38" y1="34" x2="82" y2="34" />
        <rect x="44" y="78" width="32" height="10" rx="2" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={48}
        body={[60, 55, 60, 78]}
        arms={[
          [60, 58, 42, 36],
          [60, 58, 78, 36],
        ]}
        legs={[
          [60, 78, 50, 96],
          [60, 78, 70, 96],
        ]}
      />
    </g>
  );
}

function HangPull({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="28" y1="22" x2="92" y2="22" />
        <line x1="36" y1="22" x2="36" y2="28" />
        <line x1="84" y1="22" x2="84" y2="28" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={42}
        body={[60, 49, 60, 74]}
        arms={[
          [60, 52, 40, 26],
          [60, 52, 80, 26],
        ]}
        legs={[
          [60, 74, 50, 98],
          [60, 74, 72, 98],
        ]}
      />
    </g>
  );
}

function Row({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="42" y1="58" x2="88" y2="42" />
      </Gear>
      <Stick
        accent={accent}
        cx={42}
        cy={40}
        body={[46, 46, 62, 72]}
        arms={[
          [50, 52, 70, 48],
          [50, 52, 78, 44],
        ]}
        legs={[
          [62, 72, 48, 98],
          [62, 72, 78, 98],
        ]}
      />
    </g>
  );
}

function Australian({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="24" y1="48" x2="96" y2="48" />
        <line x1="28" y1="48" x2="28" y2="96" />
        <line x1="92" y1="48" x2="92" y2="96" />
      </Gear>
      <Stick
        accent={accent}
        cx={40}
        cy={58}
        body={[46, 58, 82, 68]}
        arms={[
          [48, 58, 40, 48],
          [52, 58, 56, 48],
        ]}
        legs={[
          [82, 68, 96, 88],
          [82, 68, 88, 90],
        ]}
      />
    </g>
  );
}

function Pullover({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="28" y1="74" x2="92" y2="74" />
        <line x1="34" y1="74" x2="34" y2="94" />
        <line x1="86" y1="74" x2="86" y2="94" />
      </Gear>
      <Stick
        accent={accent}
        cx={54}
        cy={40}
        body={[54, 47, 70, 70]}
        arms={[
          [54, 52, 36, 34],
          [54, 52, 44, 30],
        ]}
        legs={[
          [70, 70, 62, 92],
          [70, 70, 84, 92],
        ]}
      />
    </g>
  );
}

function Press({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="40" y1="28" x2="80" y2="28" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={42}
        body={[60, 49, 60, 74]}
        arms={[
          [60, 54, 44, 30],
          [60, 54, 76, 30],
        ]}
        legs={[
          [60, 74, 48, 98],
          [60, 74, 72, 98],
        ]}
      />
    </g>
  );
}

function LateralRaise({ accent }: { accent: string }) {
  return (
    <Stick
      accent={accent}
      cx={60}
      cy={36}
      body={[60, 43, 60, 72]}
      arms={[
        [60, 52, 28, 52],
        [60, 52, 92, 52],
      ]}
      legs={[
        [60, 72, 48, 98],
        [60, 72, 72, 98],
      ]}
    />
  );
}

function Shrug({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <circle cx="38" cy="62" r="5" />
        <circle cx="82" cy="62" r="5" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={34}
        body={[60, 41, 60, 72]}
        arms={[
          [60, 50, 38, 56],
          [60, 50, 82, 56],
        ]}
        legs={[
          [60, 72, 48, 98],
          [60, 72, 72, 98],
        ]}
      />
    </g>
  );
}

function Curl({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <circle cx="42" cy="58" r="4.5" />
        <circle cx="78" cy="58" r="4.5" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={34}
        body={[60, 41, 60, 72]}
        arms={[
          [60, 50, 42, 54],
          [60, 50, 78, 54],
        ]}
        legs={[
          [60, 72, 48, 98],
          [60, 72, 72, 98],
        ]}
      />
    </g>
  );
}

function Pushdown({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="60" y1="18" x2="60" y2="40" />
        <line x1="48" y1="40" x2="72" y2="40" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={46}
        body={[60, 53, 60, 76]}
        arms={[
          [60, 56, 50, 42],
          [60, 56, 70, 42],
        ]}
        legs={[
          [60, 76, 48, 98],
          [60, 76, 72, 98],
        ]}
      />
    </g>
  );
}

function SkullCrush({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="30" y1="76" x2="90" y2="76" />
        <line x1="36" y1="76" x2="36" y2="94" />
        <line x1="84" y1="76" x2="84" y2="94" />
        <line x1="52" y1="34" x2="68" y2="34" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={42}
        body={[60, 49, 60, 70]}
        arms={[
          [60, 52, 54, 34],
          [60, 52, 66, 34],
        ]}
        legs={[
          [60, 70, 48, 90],
          [60, 70, 74, 90],
        ]}
      />
    </g>
  );
}

function Squat({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="42" y1="48" x2="78" y2="48" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={34}
        body={[60, 41, 60, 62]}
        arms={[
          [60, 48, 44, 48],
          [60, 48, 76, 48],
        ]}
        legs={[
          [60, 62, 44, 78],
          [44, 78, 40, 96],
          [60, 62, 76, 78],
          [76, 78, 80, 96],
        ]}
      />
    </g>
  );
}

function Bulgarian({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <rect x="78" y="62" width="24" height="10" rx="2" />
      </Gear>
      <Stick
        accent={accent}
        cx={52}
        cy={34}
        body={[52, 41, 52, 64]}
        arms={[
          [52, 48, 38, 56],
          [52, 48, 66, 56],
        ]}
        legs={[
          [52, 64, 38, 82],
          [38, 82, 34, 98],
          [52, 64, 78, 66],
        ]}
      />
    </g>
  );
}

function LegPress({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <path d="M28 86 L70 50 L96 50 L96 62 L74 62 L40 96 Z" />
      </Gear>
      <Stick
        accent={accent}
        cx={48}
        cy={62}
        body={[52, 66, 66, 78]}
        arms={[
          [54, 70, 44, 78],
          [54, 70, 58, 80],
        ]}
        legs={[
          [66, 78, 82, 56],
          [66, 78, 88, 60],
        ]}
      />
    </g>
  );
}

function Hinge({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="58" y1="42" x2="92" y2="70" />
      </Gear>
      <Stick
        accent={accent}
        cx={48}
        cy={40}
        body={[50, 46, 58, 68]}
        arms={[
          [52, 52, 70, 58],
          [52, 52, 78, 62],
        ]}
        legs={[
          [58, 68, 48, 98],
          [58, 68, 72, 98],
        ]}
      />
    </g>
  );
}

function HipThrust({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <rect x="24" y="62" width="28" height="10" rx="2" />
        <line x1="48" y1="52" x2="84" y2="52" />
      </Gear>
      <Stick
        accent={accent}
        cx={38}
        cy={48}
        body={[44, 52, 70, 54]}
        arms={[
          [46, 54, 42, 66],
          [48, 54, 54, 66],
        ]}
        legs={[
          [70, 54, 86, 70],
          [86, 70, 92, 88],
          [70, 54, 78, 74],
        ]}
      />
    </g>
  );
}

function CalfRaise({ accent }: { accent: string }) {
  return (
    <Stick
      accent={accent}
      cx={60}
      cy={30}
      body={[60, 37, 60, 68]}
      arms={[
        [60, 46, 46, 58],
        [60, 46, 74, 58],
      ]}
      legs={[
        [60, 68, 54, 84],
        [54, 84, 52, 96],
        [60, 68, 66, 84],
        [66, 84, 68, 96],
      ]}
    />
  );
}

function LegCurl({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="28" y1="58" x2="86" y2="58" />
        <line x1="34" y1="58" x2="34" y2="78" />
        <line x1="80" y1="58" x2="80" y2="78" />
      </Gear>
      <Stick
        accent={accent}
        cx={44}
        cy={42}
        body={[48, 48, 70, 56]}
        arms={[
          [50, 50, 40, 58],
          [52, 50, 56, 58],
        ]}
        legs={[
          [70, 56, 86, 48],
          [70, 56, 82, 70],
        ]}
      />
    </g>
  );
}

function LegExt({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <rect x="40" y="56" width="28" height="12" rx="2" />
        <line x1="46" y1="68" x2="46" y2="90" />
        <line x1="62" y1="68" x2="62" y2="90" />
      </Gear>
      <Stick
        accent={accent}
        cx={54}
        cy={36}
        body={[54, 43, 54, 58]}
        arms={[
          [54, 48, 42, 56],
          [54, 48, 66, 56],
        ]}
        legs={[
          [54, 58, 72, 70],
          [54, 58, 48, 78],
        ]}
      />
    </g>
  );
}

function Crunch({ accent }: { accent: string }) {
  return (
    <Stick
      accent={accent}
      cx={48}
      cy={52}
      body={[52, 56, 78, 70]}
      arms={[
        [52, 56, 44, 48],
        [52, 56, 58, 46],
      ]}
      legs={[
        [78, 70, 92, 66],
        [78, 70, 90, 84],
      ]}
    />
  );
}

function Plank({ accent }: { accent: string }) {
  return (
    <Stick
      accent={accent}
      cx={34}
      cy={52}
      body={[40, 56, 84, 56]}
      arms={[
        [42, 56, 30, 72],
        [46, 56, 44, 72],
      ]}
      legs={[
        [84, 56, 98, 72],
        [84, 56, 90, 72],
      ]}
    />
  );
}

function Hollow({ accent }: { accent: string }) {
  return (
    <Stick
      accent={accent}
      cx={42}
      cy={58}
      body={[48, 58, 72, 58]}
      arms={[
        [48, 58, 28, 48],
        [48, 58, 34, 44],
      ]}
      legs={[
        [72, 58, 96, 48],
        [72, 58, 92, 54],
      ]}
    />
  );
}

function HangingKnee({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="30" y1="22" x2="90" y2="22" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={40}
        body={[60, 47, 60, 70]}
        arms={[
          [60, 50, 42, 24],
          [60, 50, 78, 24],
        ]}
        legs={[
          [60, 70, 48, 78],
          [48, 78, 44, 90],
          [60, 70, 72, 78],
          [72, 78, 76, 90],
        ]}
      />
    </g>
  );
}

function BirdDog({ accent }: { accent: string }) {
  return (
    <Stick
      accent={accent}
      cx={54}
      cy={48}
      body={[58, 52, 78, 58]}
      arms={[
        [58, 52, 34, 42],
        [60, 54, 56, 70],
      ]}
      legs={[
        [78, 58, 98, 48],
        [76, 58, 72, 74],
      ]}
    />
  );
}

function Handstand({ accent }: { accent: string }) {
  return (
    <Stick
      accent={accent}
      cx={60}
      cy={78}
      body={[60, 70, 60, 42]}
      arms={[
        [60, 70, 46, 96],
        [60, 70, 74, 96],
      ]}
      legs={[
        [60, 42, 50, 24],
        [60, 42, 70, 24],
      ]}
    />
  );
}

function Pike({ accent }: { accent: string }) {
  return (
    <Stick
      accent={accent}
      cx={60}
      cy={42}
      body={[60, 49, 60, 62]}
      arms={[
        [60, 56, 40, 84],
        [60, 56, 80, 84],
      ]}
      legs={[
        [60, 62, 44, 84],
        [60, 62, 76, 84],
      ]}
    />
  );
}

function LSit({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="22" y1="64" x2="70" y2="64" />
        <line x1="30" y1="64" x2="30" y2="98" />
        <line x1="62" y1="64" x2="62" y2="98" />
      </Gear>
      <Stick
        accent={accent}
        cx={46}
        cy={30}
        body={[46, 37, 46, 60]}
        arms={[
          [46, 44, 40, 64],
          [46, 44, 52, 64],
        ]}
        legs={[
          [46, 60, 98, 60],
          [46, 60, 96, 64],
        ]}
      />
    </g>
  );
}

function Jump({ accent }: { accent: string }) {
  return (
    <g>
      <Gear>
        <line x1="40" y1="98" x2="80" y2="98" opacity="0.5" />
      </Gear>
      <Stick
        accent={accent}
        cx={60}
        cy={28}
        body={[60, 35, 60, 58]}
        arms={[
          [60, 42, 42, 30],
          [60, 42, 78, 30],
        ]}
        legs={[
          [60, 58, 46, 78],
          [60, 58, 74, 78],
        ]}
      />
    </g>
  );
}
