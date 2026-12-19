import { useState } from "react";
import { WorkoutAssign, workoutName } from "../components/pickers";
import { dateKey, weekDates, weekDayLabels } from "../lib/dates";
import { resolveWorkout } from "../lib/workouts";
import { toHash } from "../router";
import { useApp } from "../state";

export function Week() {
  const { state, generateWeek, setDay } = useApp();
  const [dayIndex, setDayIndex] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const dates = weekDates();
  const today = dateKey();
  const filled = state.week.some(Boolean);

  function apply() {
    generateWeek();
    setConfirm(false);
  }

  return (
    <div className="stack">
      <p className="eyebrow">Segunda a domingo</p>
      <h1 className="display">Semana</h1>
      <p className="lead">
        Marque o que cai em cada dia. A sugestão usa seu objetivo, o lugar, o que você tem e os
        músculos do perfil. No objetivo de circulação e articulações, a semana fica só com
        mobilidade.
      </p>
      {state.weekNote && <p className="note">{state.weekNote}</p>}
      <div className="stack tight">
        {weekDayLabels.map((label, index) => {
          const ref = state.week[index];
          const workout = ref ? resolveWorkout(ref, state.customs) : null;
          const key = dateKey(dates[index]);
          return (
            <article
              key={label}
              className={["week-row", key === today ? "is-today" : ""].filter(Boolean).join(" ")}
            >
              <div>
                <p className="eyebrow">
                  {label} · {dates[index].getDate()}
                </p>
                <h2>{workoutName(ref, state.customs)}</h2>
                {workout && (
                  <a href={toHash({ name: "workout", ref: workout.ref })}>
                    {workout.exerciseIds.length} exercícios
                  </a>
                )}
              </div>
              <button type="button" className="btn ghost" onClick={() => setDayIndex(index)}>
                Trocar
              </button>
            </article>
          );
        })}
      </div>
      {!confirm && (
        <button type="button" className="btn" onClick={() => (filled ? setConfirm(true) : apply())}>
          Sugerir semana
        </button>
      )}
      {confirm && (
        <div className="stack tight">
          <p className="note">Isso substitui os dias atuais. Treinos que você editou à mão continuam salvos.</p>
          <div className="row-actions">
            <button type="button" className="btn" onClick={apply}>
              Substituir a semana
            </button>
            <button type="button" className="btn ghost" onClick={() => setConfirm(false)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
      {dayIndex !== null && (
        <WorkoutAssign
          onClose={() => setDayIndex(null)}
          onPick={(ref) => {
            setDay(dayIndex, ref);
            setDayIndex(null);
          }}
        />
      )}
    </div>
  );
}
