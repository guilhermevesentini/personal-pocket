import { formatGoalsLabel } from "../data/labels";
import { mealSlotLabel } from "../data/meals";
import { formatLong } from "../lib/dates";
import { nutritionDayPlan } from "../lib/nutrition";
import { cap } from "../lib/text";
import { toHash } from "../router";
import { useApp } from "../state";

export function Nutrition() {
  const { state } = useApp();
  const profile = state.profile;
  if (!profile) return null;

  const plan = nutritionDayPlan(profile, state.week, state.customs, new Date(), state.logs);
  const goalsLabel = formatGoalsLabel(profile.goals?.length ? profile.goals : [profile.goal]);
  const today = new Date();

  return (
    <div className="stack">
      <p className="eyebrow">{cap(formatLong(today))}</p>
      <h1 className="display">Alimentação</h1>
      <p className="lead">
        Sugestões do dia para {goalsLabel.toLowerCase()}, com base no seu corpo (
        {profile.weightKg} kg · {profile.heightCm} cm · {profile.age} anos) e no treino da
        semana.
      </p>

      <section className="poster quiet nutrition-summary">
        <div>
          <p className="poster-kicker">
            {plan.trainedToday ? "Ainda pode ingerir" : "Pode ingerir hoje"}
          </p>
          <h2>{plan.remainingKcal} kcal</h2>
          <p>
            Proteína {plan.proteinG} g · Carbo {plan.carbsG} g · Gordura {plan.fatG} g
          </p>
          <p>
            BMR {plan.bmrKcal} kcal · TDEE ~{plan.tdeeKcal} kcal · IMC {plan.bmi}
          </p>
          {plan.trainedToday ? (
            <p>
              Treino feito{plan.workoutName ? `: ${plan.workoutName}` : ""} · ~
              {plan.workoutMinutes} min · gasto estimado {plan.workoutBurnKcal} kcal
              {plan.refuelWorkout
                ? " — já somado na meta de hoje."
                : " — ajuda no déficit; a meta de comida permanece."}
            </p>
          ) : plan.workoutName ? (
            <p>
              Treino planejado: {plan.workoutName} · ~{plan.workoutMinutes} min · gasto estimado{" "}
              {plan.workoutBurnKcal} kcal
              {plan.refuelWorkout
                ? " — entra na meta se você treinar."
                : " — ajuda no déficit; a meta de comida permanece."}
            </p>
          ) : (
            <p>Nenhum treino marcado para hoje. Meta pelo metabolismo, objetivos e dias/semana.</p>
          )}
        </div>
        <div className="row-actions">
          <a className="btn ink" href={toHash({ name: "week" })}>
            Ver a semana
          </a>
          <a className="btn ghost" href={toHash({ name: "profile" })}>
            Objetivo no perfil
          </a>
        </div>
      </section>

      <p className="note">{plan.tip}</p>

      <div className="stack tight">
        {plan.meals.map((meal) => (
          <article key={meal.slot} className="meal-card">
            <header className="meal-card-head">
              <div>
                <p className="eyebrow">{mealSlotLabel[meal.slot]}</p>
                <h2>{meal.title}</h2>
              </div>
              <strong>{meal.kcal} kcal</strong>
            </header>
            <ul className="meal-items">
              {meal.items.map((item) => (
                <li key={`${meal.slot}-${item.name}`}>
                  <span>{item.name}</span>
                  <em>{item.portion}</em>
                </li>
              ))}
            </ul>
            {meal.tip && <p className="muted">{meal.tip}</p>}
          </article>
        ))}
      </div>

      <p className="muted credit-line">
        Troque os objetivos ou a intensidade no perfil para ver outro padrão de pratos e
        macros. As porções acompanham a meta do dia.
      </p>
    </div>
  );
}
