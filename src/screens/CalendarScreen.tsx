import { useEffect, useMemo, useState } from "react";
import { ExerciseLine } from "../components/ui";
import { envLabel, goalById } from "../data/labels";
import { presets } from "../data/presets";
import { dateKey, formatLong, mondayIndex, monthGrid, parseKey, weekDayLabels } from "../lib/dates";
import { createId } from "../lib/id";
import { createSession, workoutLogExercises } from "../lib/session";
import { cap } from "../lib/text";
import { estimateMinutes, resolveWorkout, totalSets } from "../lib/workouts";
import { toHash } from "../router";
import { useApp } from "../state";
import type { Env } from "../types";

const placeOrder: Env[] = ["academia", "indoor", "outdoor"];

function DumbbellIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4 9h2v6H4V9zm14 0h2v6h-2V9zM7 10h2v4H7v-4zm8 0h2v4h-2v-4zm-5 1h4v2h-4v-2zM2 8h2v8H2V8zm18 0h2v8h-2V8z"
      />
    </svg>
  );
}

export function CalendarScreen({ date }: { date?: string }) {
  const { state, addLog, deleteLog, clearLogs, setSession, go } = useApp();
  const profile = state.profile;
  const selected = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : dateKey();
  const selectedDate = parseKey(selected);
  const [cursor, setCursor] = useState({
    year: selectedDate.getFullYear(),
    month: selectedDate.getMonth(),
  });
  const plannedRef = state.week[mondayIndex(selectedDate)];
  const [choice, setChoice] = useState(plannedRef ?? "");
  const [placeFilter, setPlaceFilter] = useState<Env | "todos">(profile?.place ?? "todos");
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const next = parseKey(selected);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
    setChoice(state.week[mondayIndex(next)] ?? "");
  }, [selected, state.week]);

  if (!profile) return null;
  const user = profile;
  const cells = monthGrid(cursor.year, cursor.month);
  const logs = state.logs.filter((log) => log.date === selected);
  const trained = new Set(state.logs.map((log) => log.date));
  const title = new Date(cursor.year, cursor.month, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  const planned = plannedRef ? resolveWorkout(plannedRef, state.customs, user.place) : null;
  const chosen = choice ? resolveWorkout(choice, state.customs, user.place) : null;

  const groupedOptions = useMemo(() => {
    const customs = state.customs
      .filter((workout) => placeFilter === "todos" || workout.place === placeFilter)
      .map((workout) => ({
        ref: `custom:${workout.id}`,
        name: workout.name,
        place: workout.place,
      }));
    const ready = presets
      .filter((preset) => placeFilter === "todos" || preset.place === placeFilter)
      .map((preset) => ({
        ref: `preset:${preset.id}`,
        name: preset.name,
        place: preset.place,
      }));
    return placeOrder
      .map((place) => ({
        place,
        items: [...customs, ...ready].filter((item) => item.place === place),
      }))
      .filter((group) => group.items.length > 0);
  }, [placeFilter, state.customs]);

  function shift(amount: number) {
    const next = new Date(cursor.year, cursor.month + amount, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  }

  function register() {
    if (!chosen) return;
    const sets = totalSets(chosen.exerciseIds, user.goal, user);
    addLog({
      id: createId(),
      date: selected,
      ref: chosen.ref,
      name: chosen.name,
      goal: user.goal,
      doneSets: sets,
      totalSets: sets,
      minutes: estimateMinutes(chosen.exerciseIds, user.goal, user),
      exercises: workoutLogExercises(chosen.exerciseIds, user.goal, user),
    });
  }

  function startChosen() {
    if (!chosen) return;
    setSession(createSession(chosen, user.goal, undefined, user));
    go({ name: "session" });
  }

  return (
    <div className="stack">
      <p className="eyebrow">O que você fez</p>
      <h1 className="display">Agenda</h1>
      <div className="cal-head">
        <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label="Mês anterior">
          ←
        </button>
        <strong>{cap(title)}</strong>
        <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label="Próximo mês">
          →
        </button>
      </div>
      <div className="cal-grid" aria-hidden="true">
        {weekDayLabels.map((label) => (
          <span key={label} className="cal-label">
            {label}
          </span>
        ))}
      </div>
      <div className="cal-grid">
        {cells.map((cell, index) => {
          if (!cell) return <span key={`empty-${index}`} />;
          const key = dateKey(cell);
          const hasPlan = Boolean(state.week[mondayIndex(cell)]);
          const hasWorkout = hasPlan || trained.has(key);
          const className = [
            "cal-cell",
            key === selected ? "is-selected" : "",
            key === dateKey() ? "is-today" : "",
            trained.has(key) ? "has-log" : "",
            hasPlan && !trained.has(key) ? "has-plan" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <a key={key} className={className} href={`#/agenda/${key}`}>
              <span>{cell.getDate()}</span>
              {hasWorkout && (
                <span className="cal-gear" aria-label="Treino no dia">
                  <DumbbellIcon />
                </span>
              )}
              {trained.has(key) && (
                <span className="cal-check" aria-label="Treino feito">
                  ✓
                </span>
              )}
            </a>
          );
        })}
      </div>

      <section className="stack tight">
        <h2>{cap(formatLong(selectedDate))}</h2>

        {planned && (
          <article className="poster quiet">
            <div>
              <p className="poster-kicker">Na semana</p>
              <h2>{planned.name}</h2>
              <p>
                {envLabel[planned.place]} · {planned.exerciseIds.length} exercícios · cerca de{" "}
                {estimateMinutes(planned.exerciseIds, user.goal, user)} min
              </p>
            </div>
            <div className="row-actions">
              <a className="btn dark" href={toHash({ name: "workout", ref: planned.ref })}>
                Ver exercícios
              </a>
              <button
                type="button"
                className="btn ink"
                onClick={() => {
                  setSession(createSession(planned, user.goal, undefined, user));
                  go({ name: "session" });
                }}
              >
                Começar
              </button>
            </div>
          </article>
        )}

        {logs.length === 0 && !planned && <p className="muted">Nenhum treino registrado neste dia.</p>}
        {logs.map((log) => (
          <article key={log.id} className="log-card">
            <div>
              <strong>
                <span className="done-inline" aria-hidden="true">
                  ✓
                </span>{" "}
                {log.name}
              </strong>
              <small>
                {goalById(log.goal).label} · {log.doneSets}/{log.totalSets} séries · {log.minutes}{" "}
                min
              </small>
              {log.exercises && log.exercises.length > 0 ? (
                <ul className="log-exercises">
                  {log.exercises.map((item) => (
                    <li key={`${log.id}-${item.id}`}>
                      {item.name}
                      <span>
                        {item.doneSets}/{item.totalSets}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <a href={toHash({ name: "workout", ref: log.ref })}>Ver exercícios deste treino</a>
              )}
            </div>
            <button type="button" className="text-danger" onClick={() => deleteLog(log.id)}>
              Apagar
            </button>
          </article>
        ))}

        <h2>Registrar ou consultar</h2>
        <p className="muted">Escolha o lugar primeiro: academia, casa ou parque.</p>
        <div className="chip-row">
          <button
            type="button"
            className={placeFilter === "todos" ? "chip on" : "chip"}
            onClick={() => setPlaceFilter("todos")}
          >
            Todos
          </button>
          {placeOrder.map((place) => (
            <button
              key={place}
              type="button"
              className={placeFilter === place ? "chip on" : "chip"}
              onClick={() => setPlaceFilter(place)}
            >
              {envLabel[place]}
            </button>
          ))}
        </div>

        <label className="field">
          Treino deste dia
          <select value={choice} onChange={(event) => setChoice(event.target.value)}>
            <option value="">Escolher</option>
            {groupedOptions.map((group) => (
              <optgroup key={group.place} label={envLabel[group.place]}>
                {group.items.map((option) => (
                  <option key={option.ref} value={option.ref}>
                    {option.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>

        {chosen && (
          <section className="stack tight day-workout">
            <div className="row-actions wrap">
              <strong>
                {chosen.name} · {envLabel[chosen.place]}
              </strong>
              <a href={toHash({ name: "workout", ref: chosen.ref })}>Abrir ficha</a>
            </div>
            <p className="muted">
              {chosen.exerciseIds.length} exercícios · cerca de{" "}
              {estimateMinutes(chosen.exerciseIds, user.goal, user)} min · {goalById(user.goal).short}
            </p>
            <div className="stack tight">
              {chosen.exerciseIds.map((id) => (
                <ExerciseLine key={id} id={id} goal={user.goal} />
              ))}
            </div>
            <div className="row-actions">
              <button type="button" className="btn" onClick={startChosen}>
                Começar treino
              </button>
              <button type="button" className="btn ghost" onClick={register}>
                Marcar como feito
              </button>
            </div>
          </section>
        )}

        {!chosen && (
          <button type="button" className="btn" disabled>
            Escolha um treino acima
          </button>
        )}

        {state.logs.length > 0 && (
          <section className="stack tight">
            {!confirmReset ? (
              <button type="button" className="text-danger" onClick={() => setConfirmReset(true)}>
                Resetar todo o histórico
              </button>
            ) : (
              <div className="row-actions">
                <button
                  type="button"
                  className="btn danger"
                  onClick={() => {
                    clearLogs();
                    setConfirmReset(false);
                  }}
                >
                  Resetar tudo
                </button>
                <button type="button" className="btn ghost" onClick={() => setConfirmReset(false)}>
                  Cancelar
                </button>
              </div>
            )}
          </section>
        )}
      </section>
    </div>
  );
}
