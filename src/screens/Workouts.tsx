import { useMemo, useState } from "react";
import { workoutName } from "../components/pickers";
import { envLabel, goalById, levelLabel, muscleLabel } from "../data/labels";
import { presets } from "../data/presets";
import { norm } from "../lib/text";
import { estimateMinutes, unfitWorkoutMoves } from "../lib/workouts";
import { toHash } from "../router";
import { useApp } from "../state";
import type { CustomWorkout, Env, Muscle } from "../types";

function likedWorkoutTitle(ref: string, customs: CustomWorkout[]) {
  if (ref.startsWith("preset:")) {
    const preset = presets.find((item) => `preset:${item.id}` === ref);
    return preset?.name ?? null;
  }
  const name = workoutName(ref, customs);
  return name === "Descanso" ? null : name;
}

export function Workouts() {
  const { state } = useApp();
  const profile = state.profile;
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<Env | "todos">(profile?.place ?? "todos");
  const [fitsGear, setFitsGear] = useState(true);
  const [muscle, setMuscle] = useState<Muscle | "todos">("todos");
  const goal = profile?.goal ?? "hipertrofia";
  const needle = norm(query);

  const ready = useMemo(
    () =>
      presets.filter((preset) => {
        if (place !== "todos" && preset.place !== place) return false;
        if (muscle !== "todos" && !preset.focuses.includes(muscle)) return false;
        if (
          fitsGear &&
          profile &&
          unfitWorkoutMoves(preset.exerciseIds, profile.place, profile.gear).length
        ) {
          return false;
        }
        if (!needle) return true;
        return norm(`${preset.name} ${preset.blurb}`).includes(needle);
      }),
    [fitsGear, muscle, needle, place, profile],
  );

  const mine = state.customs.filter((workout) => !needle || norm(workout.name).includes(needle));

  return (
    <div className="stack">
      <p className="eyebrow">Modelos e os seus</p>
      <h1 className="display">Treinos</h1>
      <p className="lead">
        Peito, costas, ombro, bíceps, tríceps, pernas, calistenia e sessões só de mobilidade. As
        repetições seguem o objetivo de {goalById(goal).label.toLowerCase()} quando você começa.
      </p>
      <a className="btn" href={toHash({ name: "builder" })}>
        Montar um treino
      </a>
      <input
        type="search"
        value={query}
        placeholder="Buscar treino"
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="chip-row">
        <button
          type="button"
          className={fitsGear ? "chip on" : "chip"}
          onClick={() => setFitsGear((value) => !value)}
        >
          Cabe no que eu tenho
        </button>
        <button type="button" className={place === "todos" ? "chip on" : "chip"} onClick={() => setPlace("todos")}>
          Todos
        </button>
        {(Object.keys(envLabel) as Env[]).map((item) => (
          <button
            key={item}
            type="button"
            className={place === item ? "chip on" : "chip"}
            onClick={() => setPlace(item)}
          >
            {envLabel[item]}
          </button>
        ))}
      </div>
      <div className="chip-row">
        <button type="button" className={muscle === "todos" ? "chip on" : "chip"} onClick={() => setMuscle("todos")}>
          Qualquer foco
        </button>
        {(["peito", "costas", "ombro", "biceps", "triceps", "abdomen", "pernas"] as Muscle[]).map((item) => (
          <button
            key={item}
            type="button"
            className={muscle === item ? "chip on" : "chip"}
            onClick={() => setMuscle(item)}
          >
            {muscleLabel[item]}
          </button>
        ))}
      </div>

      {Object.entries(state.workoutVotes).some(([, vote]) => vote === "like") && (
        <section className="stack tight">
          <h2>Treinos que você curtiu</h2>
          {Object.entries(state.workoutVotes)
            .filter(([, vote]) => vote === "like")
            .map(([ref]) => {
              const name = likedWorkoutTitle(ref, state.customs);
              if (!name) return null;
              return (
                <a key={ref} className="card-row" href={toHash({ name: "workout", ref })}>
                  <span>
                    <strong>
                      <span className="vote-mark" aria-hidden="true">
                        ♥
                      </span>{" "}
                      {name}
                    </strong>
                    <small>Marcado como gostei</small>
                  </span>
                </a>
              );
            })}
        </section>
      )}

      <section className="stack tight">
        <h2>Prontos</h2>
        {ready.map((preset) => {
          const ref = `preset:${preset.id}`;
          const vote = state.workoutVotes[ref];
          return (
            <a key={preset.id} className="card-row" href={toHash({ name: "workout", ref })}>
              <span>
                <strong>
                  {vote === "like" && (
                    <span className="vote-mark" aria-hidden="true">
                      ♥{" "}
                    </span>
                  )}
                  {preset.name}
                </strong>
                <small>{preset.blurb}</small>
                <em>
                  {envLabel[preset.place]} · {levelLabel[preset.level]} · {preset.exerciseIds.length}{" "}
                  exercícios · cerca de {estimateMinutes(preset.exerciseIds, goal, profile)} min
                  {vote === "dislike" ? " · preferiu evitar" : ""}
                </em>
              </span>
            </a>
          );
        })}
        {ready.length === 0 && <p className="muted">Nenhum modelo com esse filtro.</p>}
      </section>

      <section className="stack tight">
        <h2>Seus treinos</h2>
        {mine.length === 0 && <p className="muted">Quando você montar ou gerar a semana, eles aparecem aqui.</p>}
        {mine.map((workout) => {
          const ref = `custom:${workout.id}`;
          const vote = state.workoutVotes[ref];
          return (
            <a key={workout.id} className="card-row" href={toHash({ name: "workout", ref })}>
              <span>
                <strong>
                  {vote === "like" && (
                    <span className="vote-mark" aria-hidden="true">
                      ♥{" "}
                    </span>
                  )}
                  {workout.name}
                </strong>
                <small>{workout.note || "Treino montado por você."}</small>
                <em>
                  {envLabel[workout.place]} · {workout.exerciseIds.length} exercícios
                  {workout.autoWeek ? " · da semana" : ""}
                  {vote === "dislike" ? " · preferiu evitar" : ""}
                </em>
              </span>
            </a>
          );
        })}
      </section>
    </div>
  );
}
