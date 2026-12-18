import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { suggestWeek } from "./lib/suggest";
import { emptyState, loadState, saveState } from "./lib/storage";
import { parseHash, toHash, type View } from "./router";
import type { ActiveSession, CustomWorkout, LogEntry, Persisted, Profile, Vote } from "./types";

type Api = {
  state: Persisted;
  view: View;
  go: (view: View) => void;
  saveProfile: (profile: Profile, regenerate: boolean) => void;
  resetAll: () => void;
  saveCustom: (workout: CustomWorkout) => void;
  deleteCustom: (id: string) => void;
  setDay: (index: number, ref: string | null) => void;
  generateWeek: () => void;
  setSession: (session: ActiveSession | null) => void;
  addLog: (log: LogEntry) => void;
  deleteLog: (id: string) => void;
  clearLogs: () => void;
  toggleSound: () => void;
  setExerciseVote: (id: string, vote: Vote | null) => void;
  setWorkoutVote: (ref: string, vote: Vote | null) => void;
};

const AppContext = createContext<Api | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(() => loadState());
  const [view, setView] = useState<View>(() => parseHash(window.location.hash));

  useLayoutEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const flush = () => saveState(state);
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
    };
  }, [state]);

  useEffect(() => {
    const onHash = () => setView(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const viewKey = toHash(view);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [viewKey]);

  function go(next: View) {
    const hash = toHash(next);
    if (window.location.hash !== hash) window.location.hash = hash;
    setView(next);
  }

  const api: Api = {
    state,
    view,
    go,
    saveProfile(profile, regenerate) {
      try {
        const plan = regenerate ? suggestWeek(profile) : null;
        setState((current) => {
          if (!plan) return { ...current, profile };
          return {
            ...current,
            profile,
            customs: [...current.customs.filter((item) => !item.autoWeek), ...plan.workouts],
            week: plan.week,
            weekNote: plan.note,
          };
        });
      } catch (error) {
        console.error("Falha ao salvar perfil / montar semana", error);
        setState((current) => ({ ...current, profile }));
      }
      go({ name: "home" });
    },
    resetAll() {
      setState(emptyState());
      go({ name: "home" });
    },
    saveCustom(workout) {
      setState((current) => {
        const exists = current.customs.some((item) => item.id === workout.id);
        return {
          ...current,
          customs: exists
            ? current.customs.map((item) => (item.id === workout.id ? workout : item))
            : [workout, ...current.customs],
        };
      });
      go({ name: "workout", ref: `custom:${workout.id}` });
    },
    deleteCustom(id) {
      const ref = `custom:${id}`;
      setState((current) => {
        const workoutVotes = { ...current.workoutVotes };
        delete workoutVotes[ref];
        return {
          ...current,
          customs: current.customs.filter((item) => item.id !== id),
          week: current.week.map((slot) => (slot === ref ? null : slot)),
          session: current.session?.ref === ref ? null : current.session,
          workoutVotes,
        };
      });
      go({ name: "workouts" });
    },
    setDay(index, ref) {
      setState((current) => ({
        ...current,
        week: current.week.map((slot, slotIndex) => (slotIndex === index ? ref : slot)),
      }));
    },
    generateWeek() {
      setState((current) => {
        if (!current.profile) return current;
        const plan = suggestWeek(current.profile);
        return {
          ...current,
          customs: [...current.customs.filter((item) => !item.autoWeek), ...plan.workouts],
          week: plan.week,
          weekNote: plan.note,
        };
      });
    },
    setSession(session) {
      setState((current) => ({ ...current, session }));
    },
    addLog(log) {
      setState((current) => ({ ...current, logs: [log, ...current.logs] }));
    },
    deleteLog(id) {
      setState((current) => ({
        ...current,
        logs: current.logs.filter((log) => log.id !== id),
      }));
    },
    clearLogs() {
      setState((current) => ({ ...current, logs: [] }));
    },
    toggleSound() {
      setState((current) => ({ ...current, sound: !current.sound }));
    },
    setExerciseVote(id, vote) {
      setState((current) => {
        const next = { ...current.exerciseVotes };
        if (!vote) delete next[id];
        else next[id] = vote;
        return { ...current, exerciseVotes: next };
      });
    },
    setWorkoutVote(ref, vote) {
      setState((current) => {
        const next = { ...current.workoutVotes };
        if (!vote) delete next[ref];
        else next[ref] = vote;
        return { ...current, workoutVotes: next };
      });
    },
  };

  return <AppContext.Provider value={api}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp fora do provider");
  return value;
}
