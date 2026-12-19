import { useState } from "react";
import { WorkoutAssign, workoutName } from "../components/pickers";
import { Sheet } from "../components/ui";
import { exerciseMap, exercises } from "../data/exercises";
import { formatGoalsLabel, intensityById } from "../data/labels";
import { dateKey, formatLong, mondayIndex, streak, weekDates, weekDayLabels } from "../lib/dates";
import { createSession } from "../lib/session";
import { nutritionDayPlan } from "../lib/nutrition";
import { cap } from "../lib/text";
import { estimateMinutes, resolveWorkout, unfitWorkoutMoves } from "../lib/workouts";
import { toHash } from "../router";
import { useApp } from "../state";

export function Home() {
  const { state, go, setSession, setDay } = useApp();
  const profile = state.profile;
  const [query, setQuery] = useState("");
  const [swapOpen, setSwapOpen] = useState(false);
  const [pickAny, setPickAny] = useState(false);
  if (!profile) return null;
  const user = profile;

  const today = new Date();
  const todayId = dateKey(today);
  const todayIndex = mondayIndex(today);
  const plannedRef = state.week[todayIndex];
  const planned = plannedRef ? resolveWorkout(plannedRef, state.customs) : null;
  const dates = weekDates(today);
  const weekOptions = state.week
    .map((ref, index) => ({ ref, index, label: weekDayLabels[index] }))
    .filter((item): item is { ref: string; index: number; label: string } =>
      Boolean(item.ref) && item.index !== todayIndex,
    );
  const trained = new Set(state.logs.map((log) => log.date));
  const doneToday = trained.has(todayId);
  const todayLogs = state.logs.filter((log) => log.date === todayId);
  const monthKey = todayId.slice(0, 7);
  const monthCount = state.logs.filter((log) => log.date.startsWith(monthKey)).length;
  const hour = today.getHours();
  const hello = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const goalsLabel = formatGoalsLabel(user.goals?.length ? user.goals : [user.goal]);
  const food = nutritionDayPlan(user, state.week, state.customs, today, state.logs);
  const likedWorkouts = Object.entries(state.workoutVotes)
    .filter(([, vote]) => vote === "like")
    .map(([ref]) => ({ ref, workout: resolveWorkout(ref, state.customs) }))
    .filter((item) => item.workout)
    .slice(0, 6);
  const unfit = planned ? unfitWorkoutMoves(planned.exerciseIds, user.place, user.gear) : [];
  const likedExercises = Object.entries(state.exerciseVotes)
    .filter(([, vote]) => vote === "like")
    .map(([id]) => exerciseMap.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 6);
  const mobilityRef =
    user.place === "academia"
      ? "preset:mobilidade-academia"
      : user.place === "outdoor"
        ? "preset:mobilidade-parque"
        : "preset:mobilidade-casa";

  function start() {
    if (!planned) return;
    setSession(createSession(planned, user.goal, undefined, user));
    go({ name: "session" });
  }

  return (
    <div className="stack">
      <p className="eyebrow">{cap(formatLong(today))}</p>
      <h1 className="display">
        {hello}
        {user.name ? `, ${user.name}` : ""}.
      </h1>
      <p className="lead">
        Foco em {goalsLabel.toLowerCase()} · intensidade{" "}
        {intensityById(user.intensity ?? "moderado").label.toLowerCase()}.
      </p>

      {state.session && (
        <a className="resume" href={toHash({ name: "session" })}>
          <span>Treino em andamento</span>
          <strong>{state.session.name}</strong>
        </a>
      )}

      <section className={planned ? "poster" : "poster quiet"}>
        <div>
          <p className="poster-kicker">
            {doneToday ? "Hoje já treinou" : planned ? "Hoje na semana" : "Hoje está livre"}
          </p>
          <h2>{planned ? planned.name : "Dia sem treino marcado"}</h2>
          {doneToday && (
            <p className="done-badge" aria-label="Treino concluído">
              <span aria-hidden="true">✓</span>
              {todayLogs.length === 1
                ? `${todayLogs[0].name} · ${todayLogs[0].doneSets}/${todayLogs[0].totalSets} séries`
                : `${todayLogs.length} treinos registrados hoje`}
            </p>
          )}
          <p>
            {planned
              ? `${planned.exerciseIds.length} exercícios · cerca de ${estimateMinutes(planned.exerciseIds, user.goal, user)} min`
              : "Se quiser treinar mesmo assim, pega um modelo pronto ou monta o seu."}
          </p>
          {unfit.length > 0 && (
            <p className="caution">
              Este treino tem exercício que não combina com o lugar e o equipamento do seu perfil.
              Refaça a semana para montar de novo só com o que você tem.
            </p>
          )}
          {planned && (
            <ul className="today-moves">
              {planned.exerciseIds.slice(0, 6).map((id) => {
                const exercise = exercises.find((item) => item.id === id);
                return exercise ? <li key={id}>{exercise.name}</li> : null;
              })}
              {planned.exerciseIds.length > 6 && (
                <li>+{planned.exerciseIds.length - 6} mais</li>
              )}
            </ul>
          )}
        </div>
        <div className="row-actions">
          {planned ? (
            <>
              <button type="button" className="btn dark" onClick={start}>
                {doneToday ? "Treinar de novo" : "Começar treino"}
              </button>
              <a className="btn ink" href={toHash({ name: "workout", ref: planned.ref })}>
                Ver ficha
              </a>
              {unfit.length > 0 && (
                <a className="btn ink" href={toHash({ name: "week" })}>
                  Refazer a semana
                </a>
              )}
            </>
          ) : (
            <a className="btn dark" href={toHash({ name: "workouts" })}>
              Ver treinos
            </a>
          )}
          <button
            type="button"
            className="btn ink"
            onClick={() => {
              setPickAny(false);
              setSwapOpen(true);
            }}
          >
            Trocar treino
          </button>
          <a className="btn ink" href={toHash({ name: "week" })}>
            Ver a semana
          </a>
        </div>
      </section>

      {swapOpen && !pickAny && (
        <Sheet title="Trocar treino de hoje" onClose={() => setSwapOpen(false)}>
          <p className="muted">
            Escolha outro treino que já está na sua semana, ou abra a lista completa.
          </p>
          <div className="stack tight">
            {weekOptions.map((item) => (
              <button
                key={`${item.index}-${item.ref}`}
                type="button"
                className="card-row"
                onClick={() => {
                  setDay(todayIndex, item.ref);
                  setSwapOpen(false);
                }}
              >
                <span>
                  <strong>{workoutName(item.ref, state.customs)}</strong>
                  <small>
                    {item.label} · {dates[item.index]?.getDate()}
                    {item.ref === plannedRef ? " · já é o de hoje" : ""}
                  </small>
                </span>
              </button>
            ))}
            {weekOptions.length === 0 && (
              <p className="muted">Ainda não há outros treinos marcados nesta semana.</p>
            )}
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="btn"
              onClick={() => setPickAny(true)}
            >
              Escolher outro treino
            </button>
            {plannedRef && (
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setDay(todayIndex, null);
                  setSwapOpen(false);
                }}
              >
                Deixar hoje livre
              </button>
            )}
            <button type="button" className="btn ghost" onClick={() => setSwapOpen(false)}>
              Cancelar
            </button>
          </div>
        </Sheet>
      )}
      {swapOpen && pickAny && (
        <WorkoutAssign
          onClose={() => {
            setPickAny(false);
            setSwapOpen(false);
          }}
          onPick={(ref) => {
            setDay(todayIndex, ref);
            setPickAny(false);
            setSwapOpen(false);
          }}
        />
      )}

      <a className="resume nutrition-teaser" href={toHash({ name: "nutrition" })}>
        <span>O que comer hoje</span>
        <strong>
          {food.remainingKcal} kcal{" "}
          {food.trainedToday
            ? `ainda disponíveis · treino feito (+${food.workoutBurnKcal} kcal)`
            : `para ingerir · ${food.meals[0]?.title ?? "sugestões do dia"}`}
        </strong>
      </a>

      <div className="week-strip" aria-label="Semana atual">
        {dates.map((date, index) => {
          const key = dateKey(date);
          const ref = state.week[index];
          return (
            <a
              key={key}
              className={["day-cell", key === todayId ? "is-today" : ""].filter(Boolean).join(" ")}
              href={toHash({ name: "calendar", date: key })}
            >
              <span>{weekDayLabels[index]}</span>
              <strong>{date.getDate()}</strong>
              <small>{ref ? "treino" : "livre"}</small>
              <em>{workoutName(ref, state.customs)}</em>
            </a>
          );
        })}
      </div>

      <section className="stats">
        <article>
          <strong>{streak(state.logs.map((log) => log.date))}</strong>
          <span>dias seguidos</span>
        </article>
        <article>
          <strong>{monthCount}</strong>
          <span>treinos no mês</span>
        </article>
        <article>
          <strong>{exercises.length}</strong>
          <span>exercícios na base</span>
        </article>
      </section>

      {(likedWorkouts.length > 0 || likedExercises.length > 0) && (
        <section className="stack tight">
          <h2>Você curtiu</h2>
          <p className="muted">Treinos e exercícios marcados com gostei.</p>
          {likedWorkouts.map(({ ref, workout }) =>
            workout ? (
              <a key={ref} className="card-row" href={toHash({ name: "workout", ref })}>
                <span>
                  <strong>
                    <span className="vote-mark" aria-hidden="true">
                      ♥
                    </span>{" "}
                    {workout.name}
                  </strong>
                  <small>Treino · {workout.exerciseIds.length} exercícios</small>
                </span>
              </a>
            ) : null,
          )}
          {likedExercises.map((exercise) => (
            <a
              key={exercise.id}
              className="card-row"
              href={toHash({ name: "exercise", id: exercise.id })}
            >
              <span>
                <strong>
                  <span className="vote-mark" aria-hidden="true">
                    ♥
                  </span>{" "}
                  {exercise.name}
                </strong>
                <small>Exercício</small>
              </span>
            </a>
          ))}
        </section>
      )}

      <form
        className="search-form"
        onSubmit={(event) => {
          event.preventDefault();
          go({ name: "library", q: query.trim() });
        }}
      >
        <label htmlFor="home-search">Consultar um exercício</label>
        <div className="search-row">
          <input
            id="home-search"
            type="search"
            value={query}
            placeholder="Supino, barra fixa, agachamento..."
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit" className="btn">
            Buscar
          </button>
        </div>
      </form>
      <a className="btn ghost" href={toHash({ name: "library", q: "", kind: "mobilidade" })}>
        Ver só mobilidade
      </a>
      <a className="btn ghost" href={toHash({ name: "workout", ref: mobilityRef })}>
        Sessão de circulação e articulações
      </a>
      <a className="btn ghost" href={toHash({ name: "library", q: "", kind: "alongamento" })}>
        Ver só alongamentos
      </a>
    </div>
  );
}
