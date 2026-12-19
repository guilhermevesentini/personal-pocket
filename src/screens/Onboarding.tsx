import { useState } from "react";
import { BrandLogo } from "../components/BrandLogo";
import { Disclaimer } from "../components/Disclaimer";
import { Chip } from "../components/ui";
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
import {
  clampAge,
  clampHeight,
  clampWeight,
  defaultBody,
  parseBodyNumber,
  sexLabel,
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

export function Onboarding() {
  const { saveProfile } = useApp();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [goals, setGoals] = useState<GoalId[]>(["hipertrofia"]);
  const [place, setPlace] = useState<Env>("academia");
  const [gearKit, setGearKit] = useState<GearKitId>("academia_completa");
  const [gear, setGear] = useState<GearId[]>(() => gearForKit("academia_completa").gear);
  const [level, setLevel] = useState<Level>("iniciante");
  const [intensity, setIntensity] = useState<IntensityId>("moderado");
  const [fullBody, setFullBody] = useState(true);
  const [focuses, setFocuses] = useState<Muscle[]>([]);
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

  function toggleGear(id: GearId) {
    if (id === "corporal") return;
    setGearKit("personalizado");
    setGear((current) => {
      const has = current.includes(id);
      const next = has ? current.filter((item) => item !== id) : [...current, id];
      return next.includes("corporal") ? next : ["corporal", ...next];
    });
  }

  function buildProfile(overrides?: Partial<Profile>): Profile {
    const useFullBody = overrides?.fullBody ?? (fullBody || focuses.length === 0);
    const nextPlace = overrides?.place ?? place;
    const synced = withGoals(overrides?.goals ?? goals);
    return {
      name: (overrides?.name ?? name).trim(),
      ...synced,
      intensity: overrides?.intensity ?? intensity,
      place: nextPlace,
      gearKit: overrides?.gearKit ?? gearKit,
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
        <p className="onboarding-step">Passo {step} de 2</p>
      </header>

      {step === 1 ? (
        <section className="stack onboarding-body">
          <Disclaimer variant="compact" />
          <h2>O que você quer agora?</h2>
          <p className="muted">
            Pode marcar mais de um objetivo de musculação. Circulação e articulações fica sozinho:
            a semana usa só mobilidade, sem carga.
          </p>
          <div className="choice-grid">
            {goalMeta.map((item) => (
              <button
                type="button"
                key={item.id}
                className={goals.includes(item.id) ? "choice on" : "choice"}
                onClick={() => setGoals((current) => toggleGoal(current, item.id))}
              >
                <strong>{item.label}</strong>
                <span>{item.blurb}</span>
              </button>
            ))}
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
            Escolha um atalho ou personalize. O treino só usa o que você marcar.
          </p>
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
          )}
          <h2>Intensidade</h2>
          <p className="muted">Define volume de séries, descanso e quantos exercícios entram.</p>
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
          <label className="field field-callme">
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
