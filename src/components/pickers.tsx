import { useMemo, useState } from "react";
import { exerciseMap, exercises, isStretch } from "../data/exercises";
import { exerciseFitsContext, exerciseFitsGear, exerciseFitsPlace } from "../data/gear";
import { envLabel, muscleLabel } from "../data/labels";
import { presets } from "../data/presets";
import { norm } from "../lib/text";
import type { CustomWorkout, Env, GearId, Muscle } from "../types";
import { useApp } from "../state";
import { ExerciseFigure } from "./ExerciseFigure";
import { Sheet } from "./ui";

export function ExercisePicker({
  title,
  place,
  gear,
  muscle,
  exclude = [],
  multi = false,
  kind = "treino",
  onClose,
  onPick,
  onPickMany,
}: {
  title: string;
  place?: Env;
  gear?: GearId[];
  muscle?: Muscle;
  exclude?: string[];
  multi?: boolean;
  kind?: "treino" | "alongamento" | "todos";
  onClose: () => void;
  onPick?: (id: string) => void;
  onPickMany?: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const list = useMemo(() => {
    const needle = norm(query);
    return exercises.filter((exercise) => {
      if (exclude.includes(exercise.id)) return false;
      if (kind === "treino" && isStretch(exercise)) return false;
      if (kind === "alongamento" && !isStretch(exercise)) return false;
      if (place && gear?.length && !exerciseFitsContext(exercise, place, gear)) return false;
      if (place && !gear?.length && !exerciseFitsPlace(exercise, place)) return false;
      if (gear?.length && !exerciseFitsGear(exercise.equipment, gear)) return false;
      if (muscle && exercise.muscles[0] !== muscle && !exercise.muscles.includes(muscle)) return false;
      if (!needle) return true;
      const blob = norm(
        [exercise.name, exercise.summary, ...exercise.aliases, ...exercise.equipment].join(" "),
      );
      return blob.includes(needle);
    });
  }, [exclude, gear, kind, muscle, place, query]);

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function confirm() {
    if (!selected.length) return;
    if (multi && onPickMany) onPickMany(selected);
    else if (onPick) onPick(selected[0]);
  }

  return (
    <Sheet title={title} onClose={onClose}>
      {multi && (
        <p className="muted picker-hint">
          Marque um ou mais para revezar com o exercício atual: uma série em cada, depois o
          descanso.
        </p>
      )}
      <input
        type="search"
        value={query}
        placeholder="Buscar exercício"
        onChange={(event) => setQuery(event.target.value)}
        autoFocus
      />
      {multi && selected.length > 0 && (
        <div className="chip-row">
          {selected.map((id, index) => (
            <button key={id} type="button" className="chip on" onClick={() => toggle(id)}>
              {index + 1}. {exerciseMap.get(id)?.name ?? id}
            </button>
          ))}
        </div>
      )}
      <div className="picker-list">
        {list.slice(0, 40).map((exercise) => {
          const on = selected.includes(exercise.id);
          return (
            <button
              type="button"
              key={exercise.id}
              className={on ? "line button-line has-figure is-picked" : "line button-line has-figure"}
              onClick={() => {
                if (multi) toggle(exercise.id);
                else onPick?.(exercise.id);
              }}
            >
              <ExerciseFigure exercise={exercise} size="sm" />
              <span>
                <strong>{exercise.name}</strong>
                <small>
                  {muscleLabel[exercise.muscles[0]]} ·{" "}
                  {exercise.env.map((item) => envLabel[item]).join(", ")}
                  {on ? " · selecionado" : ""}
                </small>
              </span>
            </button>
          );
        })}
        {list.length === 0 && <p className="muted">Nada com esse filtro.</p>}
      </div>
      {multi && (
        <div className="row-actions picker-confirm">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="btn" disabled={!selected.length} onClick={confirm}>
            {selected.length <= 1 ? "Incluir e revezar" : `Revezar com ${selected.length}`}
          </button>
        </div>
      )}
    </Sheet>
  );
}

export function WorkoutAssign({
  onClose,
  onPick,
}: {
  onClose: () => void;
  onPick: (ref: string | null) => void;
}) {
  const { state, go } = useApp();
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<Env | "todos">(state.profile?.place ?? "todos");
  const needle = norm(query);
  const places: Env[] = ["academia", "indoor", "outdoor"];
  const items = [
    ...state.customs.map((workout) => ({
      ref: `custom:${workout.id}`,
      name: workout.name,
      place: workout.place,
      detail: workout.autoWeek ? "Da sua semana" : "Montado por você",
    })),
    ...presets.map((preset) => ({
      ref: `preset:${preset.id}`,
      name: preset.name,
      place: preset.place,
      detail: envLabel[preset.place],
    })),
  ].filter((item) => {
    if (place !== "todos" && item.place !== place) return false;
    return !needle || norm(item.name).includes(needle);
  });

  return (
    <Sheet title="Escolher treino" onClose={onClose}>
      <div className="row-actions">
        <button type="button" className="btn ghost" onClick={() => onPick(null)}>
          Deixar em descanso
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            onClose();
            go({ name: "builder" });
          }}
        >
          Montar um novo
        </button>
      </div>
      <div className="chip-row">
        <button type="button" className={place === "todos" ? "chip on" : "chip"} onClick={() => setPlace("todos")}>
          Todos
        </button>
        {places.map((item) => (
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
      <input
        type="search"
        value={query}
        placeholder="Buscar treino"
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="picker-list">
        {items.map((item) => (
          <button type="button" key={item.ref} className="line button-line" onClick={() => onPick(item.ref)}>
            <span>
              <strong>{item.name}</strong>
              <small>
                {envLabel[item.place]} · {item.detail}
              </small>
            </span>
          </button>
        ))}
        {items.length === 0 && <p className="muted">Nenhum treino nesse lugar.</p>}
      </div>
    </Sheet>
  );
}

export function workoutName(ref: string | null, customs: CustomWorkout[]) {
  if (!ref) return "Descanso";
  if (ref.startsWith("custom:")) {
    return customs.find((item) => item.id === ref.slice(7))?.name ?? "Treino removido";
  }
  if (ref.startsWith("preset:")) {
    return presets.find((item) => item.id === ref.slice(7))?.name ?? "Treino removido";
  }
  return exerciseMap.get(ref.slice(5))?.name ?? "Treino";
}
