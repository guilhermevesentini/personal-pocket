import { ExerciseFigure } from "../components/ExerciseFigure";
import { AudioGuide } from "../components/SpeakButton";
import { VoteButtons } from "../components/VoteButtons";
import { exerciseMap } from "../data/exercises";
import { envLabel, goalById, goalMeta, levelLabel, muscleLabel, patternLabel } from "../data/labels";
import { prescribe } from "../data/prescriptions";
import { createSession } from "../lib/session";
import { formatRest } from "../lib/text";
import { resolveWorkout } from "../lib/workouts";
import { toHash } from "../router";
import { useApp } from "../state";

export function ExerciseDetail({ id }: { id: string }) {
  const { state, go, setSession, setExerciseVote } = useApp();
  const exercise = exerciseMap.get(id);
  const profile = state.profile;
  if (!exercise || !profile) {
    return (
      <div className="stack">
        <h1>Exercício não encontrado</h1>
        <a className="btn" href={toHash({ name: "library", q: "" })}>
          Voltar à biblioteca
        </a>
      </div>
    );
  }
  const active = profile.goal;
  const move = exercise;
  const user = profile;

  function start(goal = active) {
    const workout = resolveWorkout(`solo:${move.id}`, state.customs, user.place);
    if (!workout) return;
    setSession(createSession(workout, goal, undefined, user));
    go({ name: "session" });
  }

  return (
    <article className="stack">
      <p className="eyebrow">
        {muscleLabel[exercise.muscles[0]]} · {patternLabel[exercise.pattern]} · {levelLabel[exercise.level]}
      </p>
      <h1 className="display">{exercise.name}</h1>
      <p className="lead">{exercise.summary}</p>
      <p className="meta-line">
        {exercise.env.map((item) => envLabel[item]).join(" · ")} · {exercise.equipment.join(" · ")}
      </p>
      <VoteButtons
        value={state.exerciseVotes[exercise.id] ?? null}
        onChange={(vote) => setExerciseVote(exercise.id, vote)}
        likeLabel="Gostei deste exercício"
        dislikeLabel="Prefiro evitar"
      />
      <ExerciseFigure key={exercise.id} exercise={exercise} size="lg" className="detail-figure" />
      {exercise.caution && <p className="caution">{exercise.caution}</p>}
      {exercise.muscles[0] === "abdomen" && (
        <p className="note">
          Abdominal fortalece o meio do corpo. A gordura da barriga cai com o treino inteiro e com a
          alimentação, não com esta série sozinha.
        </p>
      )}

      <AudioGuide exercise={exercise} />

      <section className="stack tight">
        <h2>Como fazer</h2>
        <ol className="steps">
          {exercise.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <ul className="cues">
          {exercise.cues.map((cue) => (
            <li key={cue}>{cue}</li>
          ))}
        </ul>
      </section>

      <section className="stack tight">
        <h2>Repetições por objetivo</h2>
        <p className="muted">
          A linha marcada é o seu objetivo atual: {goalById(active).label}. Na hora do treino dá para
          trocar.
        </p>
        <div className="rx-table">
          {goalMeta.map((goal) => {
            const prescription = prescribe(exercise, goal.id, user);
            return (
              <article key={goal.id} className={goal.id === active ? "rx-row is-active" : "rx-row"}>
                <header>
                  <strong>{goal.label}</strong>
                  <span>
                    {prescription.sets} × {prescription.reps}
                  </span>
                </header>
                <p>Descanso {formatRest(prescription.restSec)}</p>
                <p>{prescription.effort}</p>
              </article>
            );
          })}
        </div>
      </section>

      <div className="row-actions">
        <button type="button" className="btn" onClick={() => start()}>
          Fazer este exercício agora
        </button>
        <a className="btn ghost" href={toHash({ name: "builder", seedId: exercise.id })}>
          Colocar num treino
        </a>
      </div>
      <p className="footer-note">
        Referência de treino, não prescrição médica. Dor aguda é sinal para parar.
      </p>
    </article>
  );
}
