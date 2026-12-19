import { useEffect, type ReactNode } from "react";
import { ExerciseFigure } from "./ExerciseFigure";
import { muscleColor, muscleLabel } from "../data/labels";
import { exerciseMap } from "../data/exercises";
import { prescribe } from "../data/prescriptions";
import { formatRest } from "../lib/text";
import { toHash } from "../router";
import { useApp } from "../state";
import type { GoalId, Muscle } from "../types";

export function Sheet({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const html = document.documentElement;
    const { body } = document;
    const scrollY = window.scrollY;
    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
    };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    return () => {
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      body.style.position = prev.bodyPosition;
      body.style.top = prev.bodyTop;
      body.style.width = prev.bodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, []);

  return (
    <div
      className="sheet-back"
      onClick={onClose}
      onWheel={(event) => {
        if (event.target === event.currentTarget) event.preventDefault();
      }}
      onTouchMove={(event) => {
        if (event.target === event.currentTarget) event.preventDefault();
      }}
    >
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>
        <div className="sheet-body">{children}</div>
        {footer ? <div className="sheet-foot">{footer}</div> : null}
      </div>
    </div>
  );
}

export function Chip({
  on,
  children,
  onClick,
}: {
  on: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" className={on ? "chip on" : "chip"} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

export function ExerciseLine({ id, goal }: { id: string; goal: GoalId }) {
  const { state } = useApp();
  const exercise = exerciseMap.get(id);
  if (!exercise) return null;
  const prescription = prescribe(exercise, goal, state.profile);
  return (
    <a className="line has-figure" href={toHash({ name: "exercise", id })}>
      <ExerciseFigure exercise={exercise} size="sm" />
      <span>
        <strong>{exercise.name}</strong>
        <small>
          {muscleLabel[exercise.muscles[0]]} · {prescription.sets} × {prescription.reps} ·{" "}
          {formatRest(prescription.restSec)}
        </small>
      </span>
    </a>
  );
}

export function MuscleTick({ muscle }: { muscle: Muscle }) {
  return <span className="tick" style={{ background: muscleColor[muscle] }} />;
}
