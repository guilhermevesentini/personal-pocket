import { useMemo, useState } from "react";
import { ExerciseFigure } from "../components/ExerciseFigure";
import { exercises } from "../data/exercises";
import { envLabel, levelLabel, muscleLabel, muscleOrder } from "../data/labels";
import { prescribe } from "../data/prescriptions";
import { norm } from "../lib/text";
import { toHash } from "../router";
import { useApp } from "../state";
import type { Env, Level, Muscle } from "../types";

const PAGE_SIZE = 36;

export function Library({ initialQuery }: { initialQuery: string }) {
  const { state } = useApp();
  const profile = state.profile;
  const [query, setQuery] = useState(initialQuery);
  const [env, setEnv] = useState<Env | "todos">("todos");
  const [muscle, setMuscle] = useState<Muscle | "todos">("todos");
  const [level, setLevel] = useState<Level | "todos">("todos");
  const [openMuscle, setOpenMuscle] = useState<Muscle | null>(muscleOrder[0] ?? null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const goal = profile?.goal ?? "hipertrofia";

  const filtered = useMemo(() => {
    const needle = norm(query);
    return exercises
      .filter((exercise) => {
        if (env !== "todos" && !exercise.env.includes(env)) return false;
        if (muscle !== "todos" && exercise.muscles[0] !== muscle) return false;
        if (level !== "todos" && exercise.level !== level) return false;
        if (!needle) return true;
        const blob = norm(
          [
            exercise.name,
            exercise.summary,
            ...exercise.aliases,
            ...exercise.equipment,
            muscleLabel[exercise.muscles[0]],
          ].join(" "),
        );
        return blob.includes(needle);
      })
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }, [env, level, muscle, query]);

  const grouped = muscleOrder
    .map((item) => ({
      muscle: item,
      items: filtered.filter((exercise) => exercise.muscles[0] === item),
    }))
    .filter((group) => group.items.length > 0);

  const searching = Boolean(query.trim()) || muscle !== "todos" || level !== "todos" || env !== "todos";
  const pageItems = searching ? filtered.slice(0, visibleCount) : [];

  function resetFilters(next: () => void) {
    setVisibleCount(PAGE_SIZE);
    next();
  }

  return (
    <div className="stack">
      <p className="eyebrow">Biblioteca</p>
      <h1 className="display">Exercícios</h1>
      <p className="lead">
        {filtered.length} de {exercises.length}. Abra um movimento para ver o passo a passo e as
        repetições de cada objetivo.
      </p>
      <input
        type="search"
        value={query}
        placeholder="Nome, equipamento ou apelido"
        onChange={(event) => {
          setQuery(event.target.value);
          setVisibleCount(PAGE_SIZE);
        }}
      />
      <div className="chip-row">
        <Filter on={env === "todos"} onClick={() => resetFilters(() => setEnv("todos"))}>
          Todos os lugares
        </Filter>
        {(Object.keys(envLabel) as Env[]).map((item) => (
          <Filter key={item} on={env === item} onClick={() => resetFilters(() => setEnv(item))}>
            {envLabel[item]}
          </Filter>
        ))}
      </div>
      <div className="chip-row">
        <Filter
          on={muscle === "todos"}
          onClick={() => resetFilters(() => setMuscle("todos"))}
        >
          Todos os músculos
        </Filter>
        {muscleOrder.map((item) => (
          <Filter
            key={item}
            on={muscle === item}
            onClick={() =>
              resetFilters(() => {
                setMuscle(item);
                setOpenMuscle(item);
              })
            }
          >
            {muscleLabel[item]}
          </Filter>
        ))}
      </div>
      <div className="chip-row">
        <Filter
          on={level === "todos"}
          onClick={() => resetFilters(() => setLevel("todos"))}
        >
          Qualquer nível
        </Filter>
        {(Object.keys(levelLabel) as Level[]).map((item) => (
          <Filter key={item} on={level === item} onClick={() => resetFilters(() => setLevel(item))}>
            {levelLabel[item]}
          </Filter>
        ))}
      </div>

      {searching ? (
        <div className="stack tight">
          {pageItems.map((exercise) => (
            <ExerciseCard key={exercise.id} id={exercise.id} goal={goal} />
          ))}
          {visibleCount < filtered.length && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            >
              Mostrar mais ({filtered.length - visibleCount} restantes)
            </button>
          )}
        </div>
      ) : (
        grouped.map((group) => {
          const open = openMuscle === group.muscle;
          return (
            <section key={group.muscle} className="stack tight library-group">
              <button
                type="button"
                className="library-group-toggle"
                aria-expanded={open}
                onClick={() => setOpenMuscle(open ? null : group.muscle)}
              >
                <h2>{muscleLabel[group.muscle]}</h2>
                <span>
                  {group.items.length} · {open ? "ocultar" : "ver"}
                </span>
              </button>
              {open &&
                group.items.map((exercise) => (
                  <ExerciseCard key={exercise.id} id={exercise.id} goal={goal} />
                ))}
            </section>
          );
        })
      )}
      {filtered.length === 0 && <p className="muted">Nenhum exercício com esses filtros.</p>}
      <p className="muted credit-line">
        Exercise data by{" "}
        <a href="https://repdb.co" target="_blank" rel="nofollow noreferrer">
          RepDB (repdb.co)
        </a>
      </p>
    </div>
  );
}

function Filter({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button type="button" className={on ? "chip on" : "chip"} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

function ExerciseCard({ id, goal }: { id: string; goal: "hipertrofia" | "forca" | "definicao" | "emagrecimento" | "resistencia" }) {
  const { state } = useApp();
  const exercise = exercises.find((item) => item.id === id);
  if (!exercise) return null;
  const prescription = prescribe(exercise, goal, state.profile);
  return (
    <a className="card-row has-figure" href={toHash({ name: "exercise", id })}>
      <ExerciseFigure exercise={exercise} size="sm" />
      <span>
        <strong>
          {state.exerciseVotes[exercise.id] === "like" && (
            <span className="vote-mark" aria-hidden="true">
              ♥{" "}
            </span>
          )}
          {exercise.name}
        </strong>
        <small>{exercise.summary}</small>
        <em>
          {exercise.env.map((item) => envLabel[item]).join(" · ")} · {levelLabel[exercise.level]} ·{" "}
          {prescription.sets} × {prescription.reps}
          {state.exerciseVotes[exercise.id] === "dislike" ? " · preferiu evitar" : ""}
        </em>
      </span>
    </a>
  );
}
