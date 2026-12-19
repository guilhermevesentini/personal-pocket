import { useState } from "react";
import { ExercisePicker } from "../components/pickers";
import { presets } from "../data/presets";
import { envLabel, goalMeta, levelLabel, muscleLabel, muscleOrder } from "../data/labels";
import { exerciseMap } from "../data/exercises";
import { createId } from "../lib/id";
import { suggestSession } from "../lib/suggest";
import { dayName } from "../lib/text";
import { useApp } from "../state";
import { defaultGearForPlace } from "../data/gear";
import type { CustomWorkout, Env, GearId, GoalId, Level, Muscle } from "../types";

export function Builder({ from, seedId }: { from?: string; seedId?: string }) {
  const { state, saveCustom } = useApp();
  const profile = state.profile;
  const editing = from?.startsWith("custom:")
    ? state.customs.find((item) => item.id === from.slice(7))
    : undefined;
  const preset = from?.startsWith("preset:") ? presets.find((item) => item.id === from.slice(7)) : undefined;
  const base = editing ?? preset;
  const [name, setName] = useState(base?.name ?? "");
  const [goal, setGoal] = useState<GoalId>(base?.goal ?? profile?.goal ?? "hipertrofia");
  const [place, setPlace] = useState<Env>(base?.place ?? profile?.place ?? "academia");
  const [gear, setGear] = useState<GearId[]>(
    profile?.gear ?? defaultGearForPlace(base?.place ?? profile?.place ?? "academia"),
  );
  const [level, setLevel] = useState<Level>(preset?.level ?? profile?.level ?? "iniciante");
  const [fullBody, setFullBody] = useState(false);
  const [focuses, setFocuses] = useState<Muscle[]>(base?.focuses ?? profile?.focuses ?? []);
  const [ids, setIds] = useState<string[]>(base?.exerciseIds ?? (seedId ? [seedId] : []));
  const [note, setNote] = useState(editing?.note ?? "");
  const [picking, setPicking] = useState(false);

  if (!profile) return null;
  const user = profile;

  function toggle(muscle: Muscle) {
    setFullBody(false);
    setFocuses((current) =>
      current.includes(muscle) ? current.filter((item) => item !== muscle) : [...current, muscle],
    );
  }

  function choosePlace(next: Env) {
    setPlace(next);
    if (next === user.place) setGear(user.gear);
    else setGear(defaultGearForPlace(next));
  }

  function suggest() {
    const result = suggestSession({
      place,
      level,
      goal,
      focuses: fullBody ? [] : focuses,
      fullBody,
      gear,
    });
    setIds(result.exercises.map((exercise) => exercise.id));
    setNote(result.note);
    if (!name.trim()) {
      setName(
        goal === "mobilidade"
          ? "Mobilidade"
          : fullBody || focuses.length === 0
            ? "Corpo inteiro"
            : dayName(focuses),
      );
    }
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...ids];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setIds(next);
  }

  function save() {
    const workout: CustomWorkout = {
      id: editing?.id ?? createId(),
      name: name.trim() || "Meu treino",
      goal,
      place,
      focuses: fullBody ? ["peito", "costas", "pernas", "abdomen"] : focuses,
      exerciseIds: ids,
      note,
      autoWeek: false,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };
    saveCustom(workout);
  }

  return (
    <div className="stack">
      <p className="eyebrow">{editing ? "Editar treino" : preset ? "Cópia de um modelo" : "Novo treino"}</p>
      <h1 className="display">{editing ? "Ajustar" : "Montar"}</h1>
      <label className="field">
        Nome
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Peito e braço" />
      </label>
      <h2>Objetivo das repetições</h2>
      <div className="chip-row">
        {goalMeta.map((item) => (
          <button key={item.id} type="button" className={goal === item.id ? "chip on" : "chip"} onClick={() => setGoal(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <h2>Lugar</h2>
      <div className="chip-row">
        {(Object.keys(envLabel) as Env[]).map((item) => (
          <button
            key={item}
            type="button"
            className={place === item ? "chip on" : "chip"}
            onClick={() => choosePlace(item)}
          >
            {envLabel[item]}
          </button>
        ))}
      </div>
      <p className="muted">
        A sugestão usa os equipamentos do seu perfil
        {place === user.place ? " neste lugar" : " padrão deste lugar"}.
      </p>
      <h2>Nível da sugestão</h2>
      <div className="chip-row">
        {(Object.keys(levelLabel) as Level[]).map((item) => (
          <button key={item} type="button" className={level === item ? "chip on" : "chip"} onClick={() => setLevel(item)}>
            {levelLabel[item]}
          </button>
        ))}
      </div>
      <h2>Foco</h2>
      <div className="chip-row">
        <button
          type="button"
          className={fullBody ? "chip on" : "chip"}
          onClick={() => {
            setFullBody(true);
            setFocuses([]);
          }}
        >
          Corpo inteiro
        </button>
        {muscleOrder.map((muscle) => (
          <button
            key={muscle}
            type="button"
            className={!fullBody && focuses.includes(muscle) ? "chip on" : "chip"}
            onClick={() => toggle(muscle)}
          >
            {muscleLabel[muscle]}
          </button>
        ))}
      </div>
      <button type="button" className="btn ghost" onClick={suggest}>
        Sugerir exercícios
      </button>
      {note && <p className="note">{note}</p>}
      <div className="stack tight">
        {ids.map((id, index) => {
          const exercise = exerciseMap.get(id);
          if (!exercise) return null;
          return (
            <div key={`${id}-${index}`} className="builder-item">
              <div>
                <strong>{exercise.name}</strong>
                <small>{muscleLabel[exercise.muscles[0]]}</small>
              </div>
              <div className="row-actions">
                <button type="button" className="icon-btn" onClick={() => move(index, -1)} aria-label="Subir">
                  ↑
                </button>
                <button type="button" className="icon-btn" onClick={() => move(index, 1)} aria-label="Descer">
                  ↓
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setIds(ids.filter((_, item) => item !== index))}
                  aria-label="Remover"
                >
                  ×
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" className="btn ghost" onClick={() => setPicking(true)}>
        Adicionar exercício
      </button>
      <button type="button" className="btn" disabled={ids.length === 0} onClick={save}>
        Salvar treino
      </button>
      {picking && (
        <ExercisePicker
          title="Adicionar exercício"
          place={place}
          gear={gear}
          exclude={ids}
          kind="todos"
          onClose={() => setPicking(false)}
          onPick={(id) => {
            setIds((current) => [...current, id]);
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}
