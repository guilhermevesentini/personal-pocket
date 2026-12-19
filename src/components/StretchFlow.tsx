import { useEffect, useState } from "react";
import { exerciseMap } from "../data/exercises";
import { muscleLabel } from "../data/labels";
import { stretchHoldSec } from "../lib/stretch";
import { beep, clock } from "../lib/text";
import type { ActiveSession, StretchPhase } from "../types";
import { ExerciseFigure } from "./ExerciseFigure";
import { AudioGuide } from "./SpeakButton";

export function StretchOffer({
  session,
  phase,
  onStart,
  onSkip,
}: {
  session: ActiveSession;
  phase: StretchPhase;
  onStart: () => void;
  onSkip: () => void;
}) {
  const ids = session.stretchIds ?? [];
  const title = phase === "pre" ? "Alongar antes do treino?" : "Alongar depois do treino?";
  const lead =
    phase === "pre"
      ? "Mobilidade curta para os músculos deste treino. Dá para pular."
      : "Soltura dos músculos que você acabou de treinar. Dá para pular e registrar o dia.";

  return (
    <div className="stack">
      <p className="eyebrow">{phase === "pre" ? "Antes de começar" : "Para fechar"}</p>
      <h1 className="display">{title}</h1>
      <p className="lead">{lead}</p>
      <div className="stack tight">
        {ids.map((id) => {
          const exercise = exerciseMap.get(id);
          if (!exercise) return null;
          return (
            <div key={id} className="line has-figure">
              <ExerciseFigure exercise={exercise} size="sm" />
              <span>
                <strong>{exercise.name}</strong>
                <small>
                  {muscleLabel[exercise.muscles[0]]} · {stretchHoldSec(phase)} s
                </small>
              </span>
            </div>
          );
        })}
      </div>
      <div className="row-actions">
        <button type="button" className="btn" onClick={onStart}>
          Alongar agora
        </button>
        <button type="button" className="btn ghost" onClick={onSkip}>
          {phase === "pre" ? "Pular e treinar" : "Pular e encerrar"}
        </button>
      </div>
    </div>
  );
}

export function StretchPlayer({
  session,
  sound,
  onDone,
  onSkipRest,
  onLeave,
}: {
  session: ActiveSession;
  sound: boolean;
  onDone: () => void;
  onSkipRest: () => void;
  onLeave: () => void;
}) {
  const phase = session.stretchMode ?? "pre";
  const ids = session.stretchIds ?? [];
  const index = session.stretchIndex ?? 0;
  const exercise = ids[index] ? exerciseMap.get(ids[index]) : undefined;
  const hold = stretchHoldSec(phase);
  const [left, setLeft] = useState(hold);
  const doneCount = (session.stretchDone ?? []).filter(Boolean).length;

  useEffect(() => {
    setLeft(hold);
  }, [exercise?.id, hold]);

  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => {
      setLeft((current) => {
        const next = current - 1;
        if (next === 0 && sound) beep();
        return next;
      });
    }, 1000);
    return () => window.clearTimeout(id);
  }, [left, sound]);

  if (!exercise) {
    return (
      <div className="stack">
        <h1>Alongamento indisponível</h1>
        <button type="button" className="btn" onClick={onSkipRest}>
          Seguir
        </button>
      </div>
    );
  }

  return (
    <div className="stack">
      <header className="session-top">
        <button type="button" className="btn ghost" onClick={onLeave}>
          {phase === "pre" ? "Ir para o treino" : "Encerrar"}
        </button>
        <p>
          {index + 1}/{ids.length}
        </p>
        <span className="muted">{phase === "pre" ? "Antes" : "Depois"}</span>
      </header>
      <p className="eyebrow">
        Alongamento · {muscleLabel[exercise.muscles[0]]} · {doneCount}/{ids.length} feitos
      </p>
      <h1 className="display">{exercise.name}</h1>
      <ExerciseFigure key={exercise.id} exercise={exercise} size="md" className="session-figure" />
      <div className="timer" role="timer" aria-label={`Alongamento ${clock(Math.max(left, 0))}`}>
        <span>{left > 0 ? "Segure" : "Pode soltar"}</span>
        <strong>{clock(Math.max(left, 0))}</strong>
      </div>
      {exercise.caution && <p className="caution">{exercise.caution}</p>}
      <AudioGuide exercise={exercise} />
      <details open>
        <summary>Como fazer</summary>
        <ol className="steps">
          {exercise.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <ul className="cues">
          {exercise.cues.map((cue) => (
            <li key={cue}>{cue}</li>
          ))}
        </ul>
      </details>
      <div className="row-actions">
        <button type="button" className="btn" onClick={onDone}>
          {index + 1 >= ids.length || doneCount + 1 >= ids.length ? "Concluir alongamento" : "Próximo"}
        </button>
        <button type="button" className="btn ghost" onClick={onSkipRest}>
          Pular o restante
        </button>
      </div>
    </div>
  );
}
