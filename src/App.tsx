import { formatGoalsShort } from "./data/labels";
import { toHash, type View } from "./router";
import { CalendarScreen } from "./screens/CalendarScreen";
import { Builder } from "./screens/Builder";
import { ExerciseDetail } from "./screens/ExerciseDetail";
import { Home } from "./screens/Home";
import { Library } from "./screens/Library";
import { Onboarding } from "./screens/Onboarding";
import { Profile } from "./screens/Profile";
import { Session } from "./screens/Session";
import { Week } from "./screens/Week";
import { WorkoutDetail } from "./screens/WorkoutDetail";
import { Nutrition } from "./screens/Nutrition";
import { Workouts } from "./screens/Workouts";
import { BrandLogo } from "./components/BrandLogo";
import { useApp } from "./state";

type NavIcon = "home" | "list" | "layers" | "week" | "grid" | "food";

const links: { view: View; label: string; icon: NavIcon }[] = [
  { view: { name: "home" }, label: "Hoje", icon: "home" },
  { view: { name: "library", q: "" }, label: "Exercícios", icon: "list" },
  { view: { name: "workouts" }, label: "Treinos", icon: "layers" },
  { view: { name: "nutrition" }, label: "Comer", icon: "food" },
  { view: { name: "week" }, label: "Semana", icon: "week" },
  { view: { name: "calendar" }, label: "Agenda", icon: "grid" },
];

export function App() {
  const { state, view } = useApp();
  if (!state.profile) return <Onboarding />;
  if (view.name === "session") return <Session />;
  const goalsShort = formatGoalsShort(
    state.profile.goals?.length ? state.profile.goals : [state.profile.goal],
  );

  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="#/">
          <BrandLogo withWordmark wordmark="short" />
        </a>
        <nav className="side-links">
          {links.map((link) => (
            <a
              key={link.label}
              href={toHash(link.view)}
              className={view.name === link.view.name ? "side-link on" : "side-link"}
              aria-current={view.name === link.view.name ? "page" : undefined}
            >
              <Icon name={link.icon} />
              {link.label}
            </a>
          ))}
        </nav>
        <a className="side-profile" href="#/perfil">
          <strong>{state.profile.name || "Seu perfil"}</strong>
          <small>{goalsShort}</small>
        </a>
      </aside>
      <div className="main">
        <header className="topbar">
          <a className="mobile-brand" href="#/">
            <BrandLogo withWordmark wordmark="short" />
          </a>
          <a className="goal-pill" href="#/perfil">
            {goalsShort}
          </a>
        </header>
        <div className="content">{render(view)}</div>
      </div>
      <nav className="bottom-nav" aria-label="Seções">
        {links.map((link) => (
          <a
            key={link.label}
            href={toHash(link.view)}
            className={view.name === link.view.name ? "bottom-link on" : "bottom-link"}
            aria-current={view.name === link.view.name ? "page" : undefined}
          >
            <Icon name={link.icon} />
            {link.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

function render(view: View) {
  switch (view.name) {
    case "home":
      return <Home />;
    case "library":
      return <Library initialQuery={view.q} initialKind={view.kind} />;
    case "exercise":
      return <ExerciseDetail id={view.id} />;
    case "workouts":
      return <Workouts />;
    case "workout":
      return <WorkoutDetail workoutRef={view.ref} />;
    case "builder":
      return <Builder from={view.from} seedId={view.seedId} />;
    case "week":
      return <Week />;
    case "calendar":
      return <CalendarScreen date={view.date} />;
    case "nutrition":
      return <Nutrition />;
    case "profile":
      return <Profile />;
    case "session":
      return <Session />;
  }
}

function Icon({ name }: { name: NavIcon }) {
  const paths: Record<NavIcon, string> = {
    home: "M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm0 4.2a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6Z",
    list: "M5 7h14M5 12h14M5 17h9",
    layers: "M12 4 4 8l8 4 8-4-8-4Zm-8 8 8 4 8-4M4 16l8 4 8-4",
    week: "M5 6h14v13H5V6Zm0 4h14M8 4v4M16 4v4",
    grid: "M5 5h6v6H5V5Zm8 0h6v6h-6V5ZM5 13h6v6H5v-6Zm8 0h6v6h-6v-6Z",
    food: "M4 10h16v2H4v-2Zm2-4h2v12H6V6Zm5 2h2v10h-2V8Zm5-2h2v12h-2V6Z",
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={paths[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
