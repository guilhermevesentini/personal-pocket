import { useState } from "react";
import { Disclaimer } from "../components/Disclaimer";
import { defaultGearForPlace, gearForKit, gearForPlace } from "../data/gear";
import {
  envBlurb,
  envLabel,
  gearKitMeta,
  goalMeta,
  intensityMeta,
  levelLabel,
  muscleLabel,
  muscleOrder,
} from "../data/labels";
import { exercises } from "../data/exercises";
import {
  bmi,
  bmrKcal,
  clampAge,
  clampHeight,
  clampWeight,
  defaultBody,
  parseBodyNumber,
  sexLabel,
  tdeeKcal,
} from "../lib/body";
import { toggleGoal, withGoals } from "../lib/goals";
import { useApp } from "../state";
import type {
  Env,
  GearId,
  GearKitId,
  GoalId,
  IntensityId,
  Level,
  Muscle,
  Profile,
  SexId,
} from "../types";

export function Profile() {
  const { state, saveProfile, resetAll } = useApp();
  const current = state.profile;
  const [name, setName] = useState(current?.name ?? "");
  const [goals, setGoals] = useState<GoalId[]>(
    current?.goals?.length ? current.goals : [current?.goal ?? "hipertrofia"],
  );
  const [intensity, setIntensity] = useState<IntensityId>(current?.intensity ?? "moderado");
  const [place, setPlace] = useState<Env>(current?.place ?? "academia");
  const [gearKit, setGearKit] = useState<GearKitId>(current?.gearKit ?? "personalizado");
  const [gear, setGear] = useState<GearId[]>(
    current?.gear ?? defaultGearForPlace(current?.place ?? "academia"),
  );
  const [level, setLevel] = useState<Level>(current?.level ?? "iniciante");
  const [fullBody, setFullBody] = useState(current?.fullBody ?? false);
  const [focuses, setFocuses] = useState<Muscle[]>(current?.focuses ?? []);
  const [daysPerWeek, setDays] = useState<Profile["daysPerWeek"]>(current?.daysPerWeek ?? 4);
  const [sex, setSex] = useState<SexId>(current?.sex ?? defaultBody.sex);
  const [age, setAge] = useState(String(current?.age ?? defaultBody.age));
  const [weightKg, setWeightKg] = useState(String(current?.weightKg ?? defaultBody.weightKg));
  const [heightCm, setHeightCm] = useState(String(current?.heightCm ?? defaultBody.heightCm));
  const [confirm, setConfirm] = useState(false);
  if (!current) return null;

  function toggle(muscle: Muscle) {
    setFullBody(false);
    setFocuses((items) =>
      items.includes(muscle) ? items.filter((item) => item !== muscle) : [...items, muscle],
    );
  }

  function choosePlace(next: Env) {
    setPlace(next);
    if (gearKit !== "personalizado") {
      setGearKit("personalizado");
      setGear(defaultGearForPlace(next));
      return;
    }
    setGear(defaultGearForPlace(next));
  }

  function chooseKit(kit: GearKitId) {
    setGearKit(kit);
    if (kit === "personalizado") {
      setGear(defaultGearForPlace(place));
      return;
    }
    const next = gearForKit(kit);
    setPlace(next.place);
    setGear(next.gear);
  }

  function toggleGearItem(id: GearId) {
    if (id === "corporal") return;
    setGearKit("personalizado");
    setGear((currentGear) => {
      const has = currentGear.includes(id);
      const next = has ? currentGear.filter((item) => item !== id) : [...currentGear, id];
      return next.includes("corporal") ? next : ["corporal", ...next];
    });
  }

  function profile(): Profile {
    const synced = withGoals(goals);
    const useFullBody = fullBody || focuses.length === 0;
    return {
      name: name.trim(),
      ...synced,
      intensity,
      place,
      gearKit,
      gear,
      level,
      fullBody: useFullBody,
      focuses: useFullBody ? [] : focuses,
      daysPerWeek,
      sex,
      age: clampAge(parseBodyNumber(age, defaultBody.age)),
      weightKg: clampWeight(parseBodyNumber(weightKg, defaultBody.weightKg)),
      heightCm: clampHeight(parseBodyNumber(heightCm, defaultBody.heightCm)),
    };
  }

  const placeGear = gearForPlace(place);
  const draft = profile();
  const draftBmr = bmrKcal(draft);
  const draftTdee = tdeeKcal(draft);
  const draftBmi = bmi(draft);

  return (
    <div className="stack">
      <p className="eyebrow">Seu plano</p>
      <h1 className="display">Perfil</h1>
      <p className="lead">
        A base tem {exercises.length} exercícios. Objetivos, intensidade, corpo, lugar e
        equipamentos mudam a semana e a alimentação. Gerar de novo só mexe nos dias sugeridos.
      </p>
      <Disclaimer />
      <label className="field field-callme">
        Nome
        <input value={name} maxLength={40} onChange={(event) => setName(event.target.value)} />
      </label>
      <h2>Corpo</h2>
      <p className="muted">
        Usamos Mifflin–St Jeor para metabolismo e o peso no gasto do treino. IMC aproximado:{" "}
        {draftBmi} · BMR {draftBmr} kcal · TDEE ~{draftTdee} kcal.
      </p>
      <div className="chip-row">
        {(Object.keys(sexLabel) as SexId[]).map((item) => (
          <button
            key={item}
            type="button"
            className={sex === item ? "chip on" : "chip"}
            onClick={() => setSex(item)}
          >
            {sexLabel[item]}
          </button>
        ))}
      </div>
      <div className="body-fields">
        <label className="field">
          Idade
          <input inputMode="numeric" value={age} onChange={(event) => setAge(event.target.value)} />
        </label>
        <label className="field">
          Peso (kg)
          <input
            inputMode="decimal"
            value={weightKg}
            onChange={(event) => setWeightKg(event.target.value)}
          />
        </label>
        <label className="field">
          Altura (cm)
          <input
            inputMode="numeric"
            value={heightCm}
            onChange={(event) => setHeightCm(event.target.value)}
          />
        </label>
      </div>
      <h2>Objetivos</h2>
      <p className="muted">
        Marque um ou mais objetivos de musculação. Circulação e articulações fica sozinho e monta
        só sessões de mobilidade.
      </p>
      <div className="choice-grid">
        {goalMeta.map((item) => (
          <button
            type="button"
            key={item.id}
            className={goals.includes(item.id) ? "choice on" : "choice"}
            onClick={() => setGoals((currentGoals) => toggleGoal(currentGoals, item.id))}
          >
            <strong>{item.label}</strong>
            <span>{item.blurb}</span>
          </button>
        ))}
      </div>
      <h2>Intensidade</h2>
      <div className="choice-grid">
        {intensityMeta.map((item) => (
          <button
            type="button"
            key={item.id}
            className={intensity === item.id ? "choice on" : "choice"}
            onClick={() => setIntensity(item.id)}
          >
            <strong>{item.label}</strong>
            <span>{item.blurb}</span>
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
      <h2>Lugar</h2>
      <div className="choice-grid">
        {(Object.keys(envLabel) as Env[]).map((item) => (
          <button
            key={item}
            type="button"
            className={place === item ? "choice on" : "choice"}
            onClick={() => choosePlace(item)}
          >
            <strong>{envLabel[item]}</strong>
            <span>{envBlurb[item]}</span>
          </button>
        ))}
      </div>
      <h2>O que você tem aí?</h2>
      <div className="choice-grid">
        {gearKitMeta.map((item) => (
          <button
            type="button"
            key={item.id}
            className={gearKit === item.id ? "choice on" : "choice"}
            onClick={() => chooseKit(item.id)}
          >
            <strong>{item.label}</strong>
            <span>{item.blurb}</span>
          </button>
        ))}
      </div>
      {gearKit === "personalizado" && (
        <>
          <p className="muted">Só entram exercícios que você consegue fazer com o que marcou.</p>
          <div className="chip-row">
            {placeGear.map((item) => (
              <button
                key={item.id}
                type="button"
                className={gear.includes(item.id) ? "chip on" : "chip"}
                onClick={() => toggleGearItem(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
      <h2>Nível</h2>
      <div className="chip-row">
        {(Object.keys(levelLabel) as Level[]).map((item) => (
          <button
            key={item}
            type="button"
            className={level === item ? "chip on" : "chip"}
            onClick={() => setLevel(item)}
          >
            {levelLabel[item]}
          </button>
        ))}
      </div>
      <h2>Dias por semana</h2>
      <div className="chip-row">
        {([3, 4, 5, 6] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={daysPerWeek === item ? "chip on" : "chip"}
            onClick={() => setDays(item)}
          >
            {item} dias
          </button>
        ))}
      </div>
      <div className="row-actions">
        <button type="button" className="btn" onClick={() => saveProfile(profile(), false)}>
          Salvar perfil
        </button>
        <button type="button" className="btn ghost" onClick={() => saveProfile(profile(), true)}>
          Salvar e refazer a semana
        </button>
      </div>
      <section className="sources">
        <h2>De onde vêm os números</h2>
        <p>
          Força fica em 3 a 6 repetições, hipertrofia prática em torno de 6 a 12 nos compostos e 10
          a 15 nos isolados, resistência local a partir de 15. Esse contínuo foi revisto por
          Schoenfeld e colaboradores em 2021: cargas moderadas são um caminho eficiente para
          hipertrofia, e a força responde melhor à carga alta. O app não prescreve série de 1
          repetição máxima, porque o treino é feito sozinho.
        </p>
        <p>
          O descanso segue a mesma lógica: cerca de 2 minutos nos compostos de hipertrofia, 90
          segundos nos isolados, e 30 a 60 segundos quando o objetivo é resistência ou queima.
          Schoenfeld aponta que cerca de 90 segundos já sustentam hipertrofia, com um pouco mais
          nos levantamentos complexos.
        </p>
        <p>
          A calistenia cobre as progressões públicas de barra, flexão, pistol, paralelas, prancha,
          L-sit, alavancas e parada de mão, além dos dez movimentos de parque e praia mais
          repetidos: búlgaro, salto no banco, flexões, paralelas, tríceps no banco e remada
          australiana. A academia usa a divisão brasileira por grupo: peito, costas, ombro, bíceps,
          tríceps, pernas e abdômen.
        </p>
        <p>
          Perder barriga não é um exercício. O abdominal fortalece a região. A gordura cai com o
          conjunto do treino e com a alimentação.
        </p>
      </section>
      <p className="muted credit-line">
        Exercise data by{" "}
        <a href="https://repdb.co" target="_blank" rel="nofollow noreferrer">
          RepDB (repdb.co)
        </a>
      </p>
      {!confirm ? (
        <button type="button" className="text-danger" onClick={() => setConfirm(true)}>
          Resetar tudo (apagar dados deste navegador)
        </button>
      ) : (
        <div className="row-actions">
          <button type="button" className="btn danger" onClick={resetAll}>
            Resetar tudo
          </button>
          <button type="button" className="btn ghost" onClick={() => setConfirm(false)}>
            Cancelar
          </button>
        </div>
      )}
    </div>
  );
}
