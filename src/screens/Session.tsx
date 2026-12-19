import { useEffect, useState } from "react";
import { ExerciseFigure } from "../components/ExerciseFigure";
import { AudioGuide } from "../components/SpeakButton";
import { ExercisePicker } from "../components/pickers";
import { StretchOffer, StretchPlayer } from "../components/StretchFlow";
import { Sheet } from "../components/ui";
import { exerciseMap } from "../data/exercises";
import { goalMeta, muscleLabel, patternLabel } from "../data/labels";
import { prescribe } from "../data/prescriptions";
import { dateKey } from "../lib/dates";
import { createId } from "../lib/id";
import {
  doneSets,
  exerciseFullyDone,
  groupFullyDone,
  groupOf,
  groupRoundComplete,
  nextInRevezamento,
  normalizeSession,
  remainingExercises,
  beginStretch,
  finishStretchPhase,
  markStretchDone,
  offerCooldown,
  sessionLogExercises,
  sessionTotals,
  skipStretchOffer,
  withCompleteExercise,
  withGoal,
  withRevezar,
  withRevezarNew,
  withSwap,
  withToggle,
} from "../lib/session";
import { beep, clock, formatRest } from "../lib/text";
import { useApp } from "../state";

type SheetMode = null | "revezar-treino" | "revezar-biblioteca" | "trocar" | "proximo" | "sair";

export function Session() {
  const { state, setSession, addLog, go, toggleSound } = useApp();
  const session = state.session ? normalizeSession(state.session) : null;
  const [rest, setRest] = useState<number | null>(null);
  const [sheet, setSheet] = useState<SheetMode>(null);
  const [warn, setWarn] = useState("");
  const [pickPartners, setPickPartners] = useState<number[]>([]);

  useEffect(() => {
    if (rest == null || rest <= 0) return;
    const id = window.setTimeout(() => {
      setRest((current) => {
        if (current == null) return current;
        const next = current - 1;
        if (next === 0 && state.sound) beep();
        return next;
      });
    }, 1000);
    return () => window.clearTimeout(id);
  }, [rest, state.sound]);

  if (!session) {
    return (
      <div className="stack page-pad">
        <h1>Nenhum treino aberto</h1>
        <button type="button" className="btn" onClick={() => go({ name: "home" })}>
          Voltar para hoje
        </button>
      </div>
    );
  }

  const live = session;

  if (live.stretchOffer) {
    const phase = live.stretchOffer;
    return (
      <div className="session-screen">
        <StretchOffer
          session={live}
          phase={phase}
          onStart={() => setSession(beginStretch(live, phase, state.profile))}
          onSkip={() => {
            const next = skipStretchOffer(live, phase);
            if (phase === "pos") {
              const totals = sessionTotals(next);
              const minutes = Math.max(1, Math.round((Date.now() - next.startedAt) / 60000));
              addLog({
                id: createId(),
                date: dateKey(),
                ref: next.ref,
                name: next.name,
                goal: next.goal,
                doneSets: totals.done,
                totalSets: totals.total,
                minutes,
                exercises: sessionLogExercises(next),
              });
              setSession(null);
              go({ name: "home" });
              return;
            }
            setSession(next);
          }}
        />
      </div>
    );
  }

  if (live.stretchMode) {
    const phase = live.stretchMode;
    function leaveStretch() {
      const next = finishStretchPhase(live);
      if (phase === "pos") {
        const totals = sessionTotals(next);
        const minutes = Math.max(1, Math.round((Date.now() - next.startedAt) / 60000));
        addLog({
          id: createId(),
          date: dateKey(),
          ref: next.ref,
          name: next.name,
          goal: next.goal,
          doneSets: totals.done,
          totalSets: totals.total,
          minutes,
          exercises: sessionLogExercises(next),
        });
        setSession(null);
        go({ name: "home" });
        return;
      }
      setSession(next);
    }
    return (
      <div className="session-screen">
        <StretchPlayer
          session={live}
          sound={state.sound}
          onDone={() => {
            const marked = markStretchDone(live, live.stretchIndex ?? 0);
            const allDone = (marked.stretchDone ?? []).every(Boolean);
            if (allDone) {
              const next = finishStretchPhase(marked);
              if (phase === "pos") {
                const totals = sessionTotals(next);
                const minutes = Math.max(1, Math.round((Date.now() - next.startedAt) / 60000));
                addLog({
                  id: createId(),
                  date: dateKey(),
                  ref: next.ref,
                  name: next.name,
                  goal: next.goal,
                  doneSets: totals.done,
                  totalSets: totals.total,
                  minutes,
                  exercises: sessionLogExercises(next),
                });
                setSession(null);
                go({ name: "home" });
                return;
              }
              setSession(next);
              return;
            }
            setSession(marked);
          }}
          onSkipRest={leaveStretch}
          onLeave={leaveStretch}
        />
      </div>
    );
  }

  const exerciseId = live.exerciseIds[live.index];
  const exercise = exerciseId ? exerciseMap.get(exerciseId) : undefined;
  const prescription = exercise ? prescribe(exercise, live.goal, state.profile) : null;
  const checks = live.checks[live.index] ?? [];
  const { done, total } = sessionTotals(live);
  const group = groupOf(live, live.index);
  const partners = group.filter((i) => i !== live.index);
  const remaining = remainingExercises(live);
  const groupDone = groupFullyDone(live, live.index);

  function jump(index: number) {
    setSession({ ...live, index });
    setRest(null);
    setSheet(null);
    setPickPartners([]);
  }

  function toggle(setIndex: number) {
    const turningOn = !checks[setIndex];
    const next = withToggle(live, live.index, setIndex);
    setSession(next);
    setWarn("");
    if (!turningOn || !prescription) return;

    const partner = nextInRevezamento(next, live.index);
    if (partner != null) {
      setRest(null);
      setSession({ ...next, index: partner });
      return;
    }

    if (groupFullyDone(next, live.index)) {
      setRest(null);
      const left = remainingExercises(next).filter(({ index }) => !groupOf(next, live.index).includes(index));
      if (left.length) setSheet("proximo");
      return;
    }

    if (groupRoundComplete(next, live.index)) {
      setRest(prescription.restSec);
    }
  }

  function saveAndLeave() {
    const totals = sessionTotals(live);
    if (totals.done === 0) {
      setWarn("Marque ao menos uma série para registrar o dia.");
      return;
    }
    const minutes = Math.max(1, Math.round((Date.now() - live.startedAt) / 60000));
    addLog({
      id: createId(),
      date: dateKey(),
      ref: live.ref,
      name: live.name,
      goal: live.goal,
      doneSets: totals.done,
      totalSets: totals.total,
      minutes,
      exercises: sessionLogExercises(live),
    });
    setSession(null);
    go({ name: "home" });
  }

  function finish() {
    const totals = sessionTotals(live);
    if (totals.done === 0) {
      setWarn("Marque ao menos uma série para registrar o dia.");
      return;
    }
    if (!live.cooldownHandled) {
      setSession(offerCooldown(live, state.profile));
      setSheet(null);
      return;
    }
    saveAndLeave();
  }

  function completeExercise() {
    if (exerciseFullyDone(live, live.index)) {
      setSheet("proximo");
      return;
    }
    const next = withCompleteExercise(live, live.index);
    setSession(next);
    setRest(null);
    setWarn("");
    const left = remainingExercises(next).filter(
      ({ index }) => !groupOf(next, live.index).includes(index),
    );
    if (left.length) setSheet("proximo");
  }

  function applyRevezarFromWorkout() {
    if (!pickPartners.length) return;
    setSession(withRevezar(live, live.index, pickPartners));
    setPickPartners([]);
    setSheet(null);
  }

  function passar() {
    const next = remaining.find((item) => item.index !== live.index);
    if (next) jump(next.index);
    else finish();
  }

  return (
    <div className="session-screen">
      <header className="session-top">
        <button type="button" className="btn ghost" onClick={() => setSheet("sair")}>
          Sair
        </button>
        <p>
          {live.index + 1}/{live.exerciseIds.length}
        </p>
        <button
          type="button"
          className="btn ghost"
          onClick={toggleSound}
          title="Beep quando o descanso zera"
        >
          {state.sound ? "Beep do descanso" : "Sem beep"}
        </button>
      </header>

      <div className="chip-row">
        {goalMeta.map((item) => (
          <button
            key={item.id}
            type="button"
            className={live.goal === item.id ? "chip on" : "chip"}
            onClick={() => {
              setSession(withGoal(live, item.id, state.profile));
              setRest(null);
            }}
          >
            {item.short}
          </button>
        ))}
      </div>

      {partners.length > 0 && (
        <div className="revezar-live">
          <p className="eyebrow">Revezando</p>
          <p>
            Série neste · série no parceiro · descanso. Agora:{" "}
            <strong>{exercise?.name ?? "exercício"}</strong>
          </p>
          <div className="chip-row">
            {group.map((index) => {
              const item = exerciseMap.get(live.exerciseIds[index]);
              if (!item) return null;
              return (
                <button
                  key={index}
                  type="button"
                  className={index === live.index ? "chip on" : "chip"}
                  onClick={() => jump(index)}
                >
                  {item.name} · {doneSets(live, index)}/
                  {(live.checks[index] ?? []).length}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {exercise && prescription ? (
        <div className="stack">
          <p className="eyebrow">
            {muscleLabel[exercise.muscles[0]]} · {patternLabel[exercise.pattern]}
          </p>
          <h1 className="display">{exercise.name}</h1>
          <ExerciseFigure key={exercise.id} exercise={exercise} size="md" className="session-figure" />
          <div className="rx-big">
            <div>
              <strong>{prescription.sets}</strong>
              <span>séries</span>
            </div>
            <div>
              <strong>{prescription.reps}</strong>
              <span>reps</span>
            </div>
            <div>
              <strong>{formatRest(prescription.restSec)}</strong>
              <span>descanso</span>
            </div>
          </div>
          <p>
            {partners.length
              ? "No revezar o descanso vem depois da rodada completa (você e o parceiro)."
              : prescription.effort}
          </p>
          {exercise.caution && <p className="caution">{exercise.caution}</p>}
          <div className="sets">
            {checks.map((on, index) => (
              <button
                key={index}
                type="button"
                className={on ? "set on" : "set"}
                onClick={() => toggle(index)}
                aria-pressed={on}
              >
                <span className="set-label">
                  {on && (
                    <span className="set-check" aria-hidden="true">
                      ✓
                    </span>
                  )}
                  Série {index + 1}
                </span>
                <small>{on ? "feita" : prescription.reps}</small>
              </button>
            ))}
          </div>
          {rest !== null && rest > 0 && (
            <div className="timer" role="timer" aria-label={`Descanso ${clock(rest)}`}>
              <span>{partners.length ? "Descanso do revezar" : "Descanso"}</span>
              <strong>{clock(rest)}</strong>
              <button type="button" className="btn dark" onClick={() => setRest(null)}>
                Pular
              </button>
            </div>
          )}
          {rest === 0 && <p className="note">Pode seguir.</p>}
          {groupDone && remaining.some((item) => !group.includes(item.index)) && (
            <p className="note">Grupo concluído. Escolha o próximo ou passe na ordem.</p>
          )}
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
            <button
              type="button"
              className={exerciseFullyDone(live, live.index) ? "btn ghost" : "btn"}
              onClick={completeExercise}
            >
              {exerciseFullyDone(live, live.index) ? "Exercício concluído" : "Concluir exercício"}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setPickPartners([]);
                setSheet("revezar-treino");
              }}
            >
              Revezar
            </button>
            <button type="button" className="btn ghost" onClick={() => setSheet("trocar")}>
              Trocar exercício
            </button>
            <button type="button" className="btn ghost" onClick={() => setSheet("proximo")}>
              Escolher próximo
            </button>
          </div>
        </div>
      ) : (
        <p>Esse exercício saiu da base.</p>
      )}

      {warn && <p className="caution">{warn}</p>}

      <footer className="session-foot">
        <button
          type="button"
          className="btn ghost"
          disabled={live.index === 0}
          onClick={() => jump(live.index - 1)}
        >
          Anterior
        </button>
        <p>
          {done}/{total} séries
        </p>
        {remaining.length > 1 || (remaining.length === 1 && remaining[0].index !== live.index) ? (
          <button
            type="button"
            className={groupDone ? "btn" : "btn ghost"}
            onClick={() => setSheet("proximo")}
          >
            Passar
          </button>
        ) : (
          <button type="button" className="btn" onClick={finish}>
            Encerrar
          </button>
        )}
      </footer>
      <p className="footer-note">
        Dor aguda, tontura ou articulação instável: pare. Isto não substitui um profissional.
      </p>

      {sheet === "sair" && (
        <Sheet title="Sair do treino?" onClose={() => setSheet(null)}>
          <p>O que você não encerrar fica sem registro na agenda.</p>
          <div className="row-actions">
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                setSession(null);
                go({ name: "home" });
              }}
            >
              Sair sem salvar
            </button>
            <button type="button" className="btn ghost" onClick={() => setSheet(null)}>
              Continuar
            </button>
          </div>
        </Sheet>
      )}

      {sheet === "proximo" && (
        <Sheet
          title="Próximo exercício"
          onClose={() => setSheet(null)}
          footer={
            <div className="row-actions">
              <button type="button" className="btn" onClick={passar}>
                Passar
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setPickPartners([]);
                  setSheet("revezar-treino");
                }}
              >
                Novo revezar
              </button>
              <button type="button" className="btn ghost" onClick={finish}>
                Encerrar
              </button>
            </div>
          }
        >
          <p>Escolha a ordem ou passe para o próximo incompleto.</p>
          <div className="stack tight">
            {live.exerciseIds.map((id, index) => {
              const item = exerciseMap.get(id);
              if (!item) return null;
              const done = exerciseFullyDone(live, index);
              return (
                <button
                  key={id}
                  type="button"
                  className={[
                    "line button-line has-figure",
                    index === live.index ? "is-picked" : "",
                    done ? "is-done" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => jump(index)}
                >
                  <ExerciseFigure exercise={item} size="sm" />
                  <span>
                    <strong>
                      {done && (
                        <span className="done-inline" aria-hidden="true">
                          ✓{" "}
                        </span>
                      )}
                      {item.name}
                    </strong>
                    <small>
                      {doneSets(live, index)}/{(live.checks[index] ?? []).length} séries ·{" "}
                      {muscleLabel[item.muscles[0]]}
                    </small>
                  </span>
                  {done ? <em>Feito</em> : index === live.index ? <em>Agora</em> : null}
                </button>
              );
            })}
          </div>
        </Sheet>
      )}

      {sheet === "revezar-treino" && (
        <Sheet
          title="Revezar neste treino"
          onClose={() => setSheet(null)}
          footer={
            <div className="row-actions">
              <button
                type="button"
                className="btn"
                disabled={!pickPartners.length}
                onClick={applyRevezarFromWorkout}
              >
                Confirmar revezar
              </button>
              <button type="button" className="btn ghost" onClick={() => setSheet("revezar-biblioteca")}>
                Buscar na biblioteca
              </button>
              <button type="button" className="btn ghost" onClick={() => setSheet(null)}>
                Cancelar
              </button>
            </div>
          }
        >
          <p>
            Marque outro(s) exercício(s) do treino. Você faz uma série em cada um e só então
            descansa.
          </p>
          <div className="stack tight">
            {live.exerciseIds.map((id, index) => {
              if (index === live.index) return null;
              const item = exerciseMap.get(id);
              if (!item) return null;
              const on = pickPartners.includes(index);
              const done = exerciseFullyDone(live, index);
              return (
                <button
                  key={id}
                  type="button"
                  className={[
                    "line button-line has-figure",
                    on ? "is-picked" : "",
                    done ? "is-done" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() =>
                    setPickPartners((list) =>
                      list.includes(index) ? list.filter((i) => i !== index) : [...list, index],
                    )
                  }
                >
                  <ExerciseFigure exercise={item} size="sm" />
                  <span>
                    <strong>
                      {done && (
                        <span className="done-inline" aria-hidden="true">
                          ✓{" "}
                        </span>
                      )}
                      {item.name}
                    </strong>
                    <small>{muscleLabel[item.muscles[0]]}</small>
                  </span>
                  <em>{on ? "Revezar" : done ? "Feito" : "Incluir"}</em>
                </button>
              );
            })}
          </div>
        </Sheet>
      )}

      {sheet === "revezar-biblioteca" && (
        <ExercisePicker
          title="Incluir e revezar"
          place={live.place}
          gear={state.profile?.gear}
          exclude={live.exerciseIds}
          kind="treino"
          multi
          onClose={() => setSheet(null)}
          onPickMany={(ids) => {
            setSession(withRevezarNew(live, live.index, ids));
            setSheet(null);
          }}
        />
      )}

      {sheet === "trocar" && exercise && (
        <ExercisePicker
          title="Trocar exercício"
          place={live.place}
          gear={state.profile?.gear}
          muscle={exercise.muscles[0]}
          exclude={[exercise.id]}
          kind="treino"
          onClose={() => setSheet(null)}
          onPick={(id) => {
            setSession(withSwap(live, live.index, id));
            setRest(null);
            setSheet(null);
          }}
        />
      )}
    </div>
  );
}
