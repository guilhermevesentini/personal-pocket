import { useState } from "react";
import { BrandLogo } from "../components/BrandLogo";
import { Disclaimer } from "../components/Disclaimer";
import { Chip } from "../components/ui";
import { defaultGearForPlace, gearForPlace } from "../data/gear";
import { envBlurb, envLabel, goalMeta, levelLabel, muscleLabel, muscleOrder } from "../data/labels";
import {
  clampAge,
  clampHeight,
  clampWeight,
  defaultBody,
  parseBodyNumber,
  sexLabel,
} from "../lib/body";
import { useApp } from "../state";
import type { Env, GearId, GoalId, Level, Muscle, Profile, SexId } from "../types";

const defaultFocuses: Muscle[] = ["peito", "biceps", "triceps", "abdomen"];

export function Onboarding() {
  const { saveProfile } = useApp();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState<GoalId>("hipertrofia");
  const [place, setPlace] = useState<Env>("academia");
  const [gear, setGear] = useState<GearId[]>(() => defaultGearForPlace("academia"));
  const [level, setLevel] = useState<Level>("iniciante");
  const [fullBody, setFullBody] = useState(false);
  const [focuses, setFocuses] = useState<Muscle[]>(defaultFocuses);
  const [daysPerWeek, setDays] = useState<Profile["daysPerWeek"]>(4);
  const [sex, setSex] = useState<SexId>(defaultBody.sex);
  const [age, setAge] = useState(String(defaultBody.age));
  const [weightKg, setWeightKg] = useState(String(defaultBody.weightKg));
  const [heightCm, setHeightCm] = useState(String(defaultBody.heightCm));

  function toggle(muscle: Muscle) {
    setFullBody(false);
    setFocuses((current) =>
      current.includes(muscle) ? current.filter((item) => item !== muscle) : [...current, muscle],
    );
  }

  function choosePlace(next: Env) {
    setPlace(next);
    setGear(defaultGearForPlace(next));
  }

  function toggleGear(id: GearId) {
    if (id === "corporal") return;
    setGear((current) => {
      const has = current.includes(id);
      const next = has ? current.filter((item) => item !== id) : [...current, id];
      return next.includes("corporal") ? next : ["corporal", ...next];
    });
  }

  function buildProfile(overrides?: Partial<Profile>): Profile {
    const useFullBody = overrides?.fullBody ?? (fullBody || focuses.length === 0);
    const nextPlace = overrides?.place ?? place;
    return {
      name: (overrides?.name ?? name).trim(),
      goal: overrides?.goal ?? goal,
      place: nextPlace,
      gear: overrides?.gear ?? gear,
      level: overrides?.level ?? level,
      fullBody: useFullBody,
      focuses: useFullBody ? [] : (overrides?.focuses ?? focuses),
      daysPerWeek: overrides?.daysPerWeek ?? daysPerWeek,
      sex: overrides?.sex ?? sex,
      age: clampAge(overrides?.age ?? parseBodyNumber(age, defaultBody.age)),
      weightKg: clampWeight(
        overrides?.weightKg ?? parseBodyNumber(weightKg, defaultBody.weightKg),
      ),
      heightCm: clampHeight(
        overrides?.heightCm ?? parseBodyNumber(heightCm, defaultBody.heightCm),
      ),
    };
  }

  function finish(overrides?: Partial<Profile>) {
    saveProfile(buildProfile(overrides), true);
  }

  function goNext() {
    if (!fullBody && focuses.length === 0) {
      setFullBody(true);
      setFocuses([]);
    }
    setStep(2);
  }

  const placeGear = gearForPlace(place);

  return (
    <main className="onboarding">
      <header className="onboarding-intro">
        <p className="brand-lock">
          <BrandLogo withWordmark wordmark="full" />
        </p>
        <h1>Seu treino, da academia à praça.</h1>
        <p className="lead">
          Conta o objetivo, o lugar e o que você tem. A semana sai montada com o que dá para fazer
          de verdade.
        </p>
        <Disclaimer variant="compact" />
        <p className="onboarding-step">Passo {step} de 2</p>
      </header>

      {step === 1 ? (
        <section className="stack onboarding-body">
          <h2>O que você quer agora?</h2>
          <div className="choice-grid">
            {goalMeta.map((item) => (
              <button
                type="button"
                key={item.id}
                className={goal === item.id ? "choice on" : "choice"}
                onClick={() => setGoal(item.id)}
              >
                <strong>{item.label}</strong>
                <span>{item.blurb}</span>
              </button>
            ))}
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setGoal("hipertrofia");
                setFullBody(false);
                setFocuses(defaultFocuses);
              }}
            >
              Peito, braço e barriga
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setGoal("emagrecimento");
                setFullBody(true);
                setFocuses([]);
              }}
            >
              Perder gordura, corpo inteiro
            </button>
          </div>
          <h2>Onde o foco mora?</h2>
          <div className="chip-row">
            <Chip
              on={fullBody}
              onClick={() => {
                setFullBody(true);
                setFocuses([]);
              }}
            >
              Corpo inteiro
            </Chip>
            {muscleOrder.map((muscle) => (
              <Chip
                key={muscle}
                on={!fullBody && focuses.includes(muscle)}
                onClick={() => toggle(muscle)}
              >
                {muscleLabel[muscle]}
              </Chip>
            ))}
          </div>
        </section>
      ) : (
        <section className="stack onboarding-body">
          <h2>Onde você vai treinar?</h2>
          <div className="choice-grid">
            {(Object.keys(envLabel) as Env[]).map((item) => (
              <button
                type="button"
                key={item}
                className={place === item ? "choice on" : "choice"}
                onClick={() => choosePlace(item)}
              >
                <strong>{envLabel[item]}</strong>
                <span>{envBlurb[item]}</span>
              </button>
            ))}
          </div>
          <h2>O que você tem aí?</h2>
          <p className="muted">
            Marque só o que dá para usar. O treino usa isso e o peso do corpo. Em casa, dá para
            misturar halteres, barra e elásticos; na praça, barra e paralelas.
          </p>
          <div className="chip-row">
            {placeGear.map((item) => (
              <Chip
                key={item.id}
                on={gear.includes(item.id)}
                onClick={() => toggleGear(item.id)}
              >
                {item.label}
              </Chip>
            ))}
          </div>
          <h2>Seu momento</h2>
          <div className="chip-row">
            {(Object.keys(levelLabel) as Level[]).map((item) => (
              <Chip key={item} on={level === item} onClick={() => setLevel(item)}>
                {levelLabel[item]}
              </Chip>
            ))}
          </div>
          <h2>Dias por semana</h2>
          <div className="chip-row">
            {([3, 4, 5, 6] as const).map((item) => (
              <Chip key={item} on={daysPerWeek === item} onClick={() => setDays(item)}>
                {item} dias
              </Chip>
            ))}
          </div>
          <h2>Corpo</h2>
          <p className="muted">
            Idade, peso, altura e sexo entram no cálculo da alimentação e ajustam volume e
            descanso do treino.
          </p>
          <div className="chip-row">
            {(Object.keys(sexLabel) as SexId[]).map((item) => (
              <Chip key={item} on={sex === item} onClick={() => setSex(item)}>
                {sexLabel[item]}
              </Chip>
            ))}
          </div>
          <div className="body-fields">
            <label className="field">
              Idade
              <input
                inputMode="numeric"
                value={age}
                onChange={(event) => setAge(event.target.value)}
                placeholder="anos"
              />
            </label>
            <label className="field">
              Peso (kg)
              <input
                inputMode="decimal"
                value={weightKg}
                onChange={(event) => setWeightKg(event.target.value)}
                placeholder="kg"
              />
            </label>
            <label className="field">
              Altura (cm)
              <input
                inputMode="numeric"
                value={heightCm}
                onChange={(event) => setHeightCm(event.target.value)}
                placeholder="cm"
              />
            </label>
          </div>
          <label className="field">
            Como posso te chamar?
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Opcional"
              maxLength={40}
              enterKeyHint="done"
            />
          </label>
        </section>
      )}

      <div className="onboarding-actions">
        {step === 1 ? (
          <>
            <button type="button" className="btn ghost" onClick={() => finish()}>
              Pular
            </button>
            <button type="button" className="btn" onClick={goNext}>
              Continuar
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn ghost" onClick={() => setStep(1)}>
              Voltar
            </button>
            <button type="button" className="btn ghost" onClick={() => finish()}>
              Pular
            </button>
            <button type="button" className="btn" onClick={() => finish()}>
              Montar minha semana
            </button>
          </>
        )}
      </div>
    </main>
  );
}
