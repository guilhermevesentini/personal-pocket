import { useState } from "react";
import { ExerciseFigure } from "../components/ExerciseFigure";
import { ExerciseLine } from "../components/ui";
import { VoteButtons } from "../components/VoteButtons";
import { exerciseMap } from "../data/exercises";
import { isMobilityWorkout } from "../lib/mobility";
import { envLabel, goalById, goalMeta, levelLabel, muscleLabel } from "../data/labels";
import { prescribe } from "../data/prescriptions";
import { weekDayLabels } from "../lib/dates";
import { createSession, groupsFromSelection } from "../lib/session";
import { stretchesForWorkout } from "../lib/stretch";
import { formatRest } from "../lib/text";
import { estimateMinutes, resolveWorkout, unfitWorkoutMoves } from "../lib/workouts";
import { toHash } from "../router";
import { useApp } from "../state";
import type { GoalId } from "../types";

export function WorkoutDetail({ workoutRef }: { workoutRef: string }) {
  const { state, go, setSession, setDay, deleteCustom, setWorkoutVote } = useApp();
  const profile = state.profile;
  const workout = resolveWorkout(workoutRef, state.customs);
  const [goal, setGoal] = useState<GoalId>(profile?.goal ?? "hipertrofia");
  const [scheduling, setScheduling] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [revezando, setRevezando] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  if (!profile || !workout) {
    return (
      <div className="stack">
        <h1>Treino não encontrado</h1>
        <a className="btn" href={toHash({ name: "workouts" })}>
          Voltar
        </a>
      </div>
    );
  }

  const current = workout;
  const unfit = unfitWorkoutMoves(workout.exerciseIds, profile.place, profile.gear);
  const mobilityOnly = isMobilityWorkout(workout.exerciseIds, exerciseMap);
  const warmup = mobilityOnly
    ? []
    : stretchesForWorkout(
        workout.exerciseIds,
        workout.place,
        profile.gear,
        "pre",
        profile.level,
      );
  const cooldown = mobilityOnly
    ? []
    : stretchesForWorkout(
        workout.exerciseIds,
        workout.place,
        profile.gear,
        "pos",
        profile.level,
      );

  function togglePick(id: string) {
    setPicked((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));
  }

  function start(withRevezar: boolean) {
    const groups =
      withRevezar && picked.length >= 2
        ? groupsFromSelection(current.exerciseIds, picked)
        : undefined;
    setSession(createSession(current, goal, groups, profile));
    go({ name: "session" });
  }

  return (
    <article className="stack">
      <p className="eyebrow">
        {envLabel[workout.place]}
        {workout.level ? ` · ${levelLabel[workout.level]}` : ""} · {goalById(goal).short}
      </p>
      <h1 className="display">{workout.name}</h1>
      {workout.blurb && <p className="lead">{workout.blurb}</p>}
      {workout.note && <p className="note">{workout.note}</p>}
      {unfit.length > 0 && (
        <p className="caution">
          Há exercício neste treino que pede um equipamento ou lugar diferente do seu perfil.
          Troque o movimento ou refaça a semana com o que você tem agora.
        </p>
      )}
      <VoteButtons
        value={state.workoutVotes[workout.ref] ?? null}
        onChange={(vote) => setWorkoutVote(workout.ref, vote)}
        likeLabel="Gostei deste treino"
        dislikeLabel="Prefiro outro"
      />
      <p className="muted">
        {workout.exerciseIds.length} exercícios · cerca de{" "}
        {estimateMinutes(workout.exerciseIds, goal, profile)} min. As séries abaixo seguem o
        objetivo escolhido, não um número fixo.
      </p>
      <div className="chip-row" aria-label="Objetivo desta sessão">
        {goalMeta.map((item) => (
          <button
            key={item.id}
            type="button"
            className={goal === item.id ? "chip on" : "chip"}
            onClick={() => setGoal(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {revezando && (
        <div className="revezar-box">
          <strong>Revezar antes de começar</strong>
          <p>
            Marque 2 ou mais exercícios. No treino você faz uma série de um, uma série do outro, e
            só então descansa.
          </p>
          {picked.length >= 2 ? (
            <p className="note">
              {picked.length} selecionados para revezar juntos. Os outros seguem na ordem normal.
            </p>
          ) : (
            <p className="muted">Selecione pelo menos dois.</p>
          )}
        </div>
      )}

      <div className="stack tight">
        {workout.exerciseIds.map((id) => {
          if (!revezando) return <ExerciseLine key={id} id={id} goal={goal} />;
          const exercise = exerciseMap.get(id);
          if (!exercise) return null;
          const rx = prescribe(exercise, goal, profile);
          const on = picked.includes(id);
          return (
            <button
              key={id}
              type="button"
              className={on ? "line button-line has-figure is-picked" : "line button-line has-figure"}
              onClick={() => togglePick(id)}
            >
              <ExerciseFigure exercise={exercise} size="sm" />
              <span>
                <strong>{exercise.name}</strong>
                <small>
                  {muscleLabel[exercise.muscles[0]]} · {rx.sets} × {rx.reps} · {formatRest(rx.restSec)}
                </small>
              </span>
              <em>{on ? "No revezar" : "Incluir"}</em>
            </button>
          );
        })}
      </div>
      {(warmup.length > 0 || cooldown.length > 0) && (
        <section className="stack tight">
          <h2>Alongamento, se quiser</h2>
          <p className="muted">
            Antes e depois do treino o app oferece uma sessão curta com estes movimentos, escolhidos
            para os músculos desta ficha. Dá para pular.
          </p>
          {warmup.length > 0 && (
            <p>
              <strong>Antes: </strong>
              {warmup.map((id) => exerciseMap.get(id)?.name ?? id).join(" · ")}
            </p>
          )}
          {cooldown.length > 0 && (
            <p>
              <strong>Depois: </strong>
              {cooldown.map((id) => exerciseMap.get(id)?.name ?? id).join(" · ")}
            </p>
          )}
        </section>
      )}
      {workout.source && <p className="footer-note">{workout.source}</p>}

      <div className="row-actions">
        {!revezando ? (
          <>
            <button type="button" className="btn" onClick={() => start(false)}>
              Começar
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setRevezando(true);
                setPicked([]);
              }}
            >
              Revezar
            </button>
            <button type="button" className="btn ghost" onClick={() => setScheduling((value) => !value)}>
              Colocar na semana
            </button>
            <a className="btn ghost" href={toHash({ name: "builder", from: workout.ref })}>
              {workout.customId ? "Editar" : "Editar uma cópia"}
            </a>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn"
              disabled={picked.length < 2}
              onClick={() => start(true)}
            >
              Começar revezado
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setRevezando(false);
                setPicked([]);
              }}
            >
              Cancelar
            </button>
          </>
        )}
      </div>

      {scheduling && (
        <div className="chip-row">
          {weekDayLabels.map((label, index) => (
            <button
              key={label}
              type="button"
              className={state.week[index] === workout.ref ? "chip on" : "chip"}
              onClick={() => {
                setDay(index, workout.ref);
                setScheduling(false);
                go({ name: "week" });
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {workout.customId && !confirmDelete && (
        <button type="button" className="text-danger" onClick={() => setConfirmDelete(true)}>
          Excluir este treino
        </button>
      )}
      {workout.customId && confirmDelete && (
        <div className="row-actions">
          <button type="button" className="btn danger" onClick={() => deleteCustom(workout.customId!)}>
            Excluir agora
          </button>
          <button type="button" className="btn ghost" onClick={() => setConfirmDelete(false)}>
            Cancelar
          </button>
        </div>
      )}
    </article>
  );
}
