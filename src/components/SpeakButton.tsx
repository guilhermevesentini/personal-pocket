import { useEffect, useRef, useState } from "react";
import type { Exercise } from "../types";

type RateId = "lenta" | "normal" | "rapida";
type SpeakState = "idle" | "speaking" | "paused";

const RATE_KEY = "personal-pocket.speech-rate";

const rates: { id: RateId; label: string; value: number }[] = [
  { id: "lenta", label: "Lenta", value: 0.65 },
  { id: "normal", label: "Normal", value: 1 },
  { id: "rapida", label: "Rápida", value: 1.9 },
];

function loadRate(): RateId {
  try {
    const raw = localStorage.getItem(RATE_KEY);
    if (raw === "lenta" || raw === "normal" || raw === "rapida") return raw;
  } catch {
    /* ignore */
  }
  return "normal";
}

function pickVoice() {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((voice) => voice.lang.toLowerCase().startsWith("pt-br")) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("pt")) ??
    null
  );
}

function speak(text: string, rate: number) {
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "pt-BR";
  utter.rate = rate;
  const voice = pickVoice();
  if (voice) utter.voice = voice;
  window.speechSynthesis.speak(utter);
  return utter;
}

export function exerciseAudioText(exercise: Exercise) {
  return [
    `Como fazer ${exercise.name}.`,
    ...exercise.steps.map((step, index) => `Passo ${index + 1}. ${step}`),
    exercise.cues.length ? `Dicas. ${exercise.cues.join(". ")}` : "",
    exercise.caution ? `Atenção. ${exercise.caution}` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function AudioGuide({ exercise }: { exercise: Exercise }) {
  const [state, setState] = useState<SpeakState>("idle");
  const [rateId, setRateId] = useState<RateId>(() =>
    typeof window !== "undefined" ? loadRate() : "normal",
  );
  const tokenRef = useRef(0);
  const text = exerciseAudioText(exercise);
  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window && Boolean(text.trim());
  const rate = rates.find((item) => item.id === rateId)?.value ?? 1;
  const active = state !== "idle";

  useEffect(() => {
    if (!supported) return;
    const warm = () => window.speechSynthesis.getVoices();
    warm();
    window.speechSynthesis.addEventListener("voiceschanged", warm);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", warm);
      tokenRef.current += 1;
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  useEffect(() => {
    tokenRef.current += 1;
    window.speechSynthesis?.cancel();
    setState("idle");
  }, [exercise.id]);

  if (!supported) return null;

  function bindUtterance(utter: SpeechSynthesisUtterance, token: number) {
    utter.onend = () => {
      if (tokenRef.current !== token) return;
      setState("idle");
    };
    utter.onerror = () => {
      if (tokenRef.current !== token) return;
      setState("idle");
    };
  }

  function start(nextRate = rate) {
    const token = tokenRef.current + 1;
    tokenRef.current = token;
    const utter = speak(text, nextRate);
    setState("speaking");
    bindUtterance(utter, token);
  }

  function chooseRate(next: RateId) {
    setRateId(next);
    try {
      localStorage.setItem(RATE_KEY, next);
    } catch {
      /* ignore */
    }
    if (active) {
      start(rates.find((item) => item.id === next)?.value ?? 1);
    }
  }

  function playOrResume() {
    if (state === "paused") {
      window.speechSynthesis.resume();
      setState("speaking");
      return;
    }
    if (state === "idle") start();
  }

  function pause() {
    if (state !== "speaking") return;
    window.speechSynthesis.pause();
    setState("paused");
  }

  function stop() {
    tokenRef.current += 1;
    window.speechSynthesis.cancel();
    setState("idle");
  }

  const primaryLabel = state === "paused" ? "Continuar" : "Ouvir instruções";
  const statusLabel =
    state === "speaking" ? "Reproduzindo" : state === "paused" ? "Pausado" : "Pronto para ouvir";

  return (
    <section className="audio-guide" aria-label="Instruções por áudio">
      <header className="audio-guide-head">
        <div>
          <p className="eyebrow">Áudio</p>
          <h2>Instruções por áudio</h2>
        </div>
        <span className={active ? "audio-status is-live" : "audio-status"}>{statusLabel}</span>
      </header>
      <p className="audio-guide-copy">
        Ouça o passo a passo com as mãos livres. Ajuste a velocidade e pause quando quiser.
      </p>

      <div className="audio-actions">
        <button
          type="button"
          className={state === "speaking" ? "audio-play is-live" : "audio-play"}
          onClick={playOrResume}
          disabled={state === "speaking"}
          aria-label={primaryLabel}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5z" />
          </svg>
          <span>{primaryLabel}</span>
        </button>
        <div className="audio-secondary">
          <button
            type="button"
            className={state === "speaking" ? "audio-ctrl is-on" : "audio-ctrl"}
            onClick={pause}
            disabled={state !== "speaking"}
            aria-label="Pausar leitura"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="currentColor" d="M7 6h3.5v12H7V6zm6.5 0H17v12h-3.5V6z" />
            </svg>
            <span>Pausar</span>
          </button>
          <button
            type="button"
            className="audio-ctrl"
            onClick={stop}
            disabled={!active}
            aria-label="Parar leitura"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="currentColor" d="M7 7h10v10H7V7z" />
            </svg>
            <span>Parar</span>
          </button>
        </div>
      </div>

      <div className="audio-rates" role="group" aria-label="Velocidade da leitura">
        <span className="audio-rates-label">Velocidade</span>
        <div className="audio-rates-row">
          {rates.map((item) => (
            <button
              key={item.id}
              type="button"
              className={rateId === item.id ? "audio-rate on" : "audio-rate"}
              aria-pressed={rateId === item.id}
              onClick={() => chooseRate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
