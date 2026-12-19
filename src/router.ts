export type View =
  | { name: "home" }
  | { name: "library"; q: string; kind?: "treino" | "alongamento" | "mobilidade" }
  | { name: "exercise"; id: string }
  | { name: "workouts" }
  | { name: "workout"; ref: string }
  | { name: "builder"; from?: string; seedId?: string }
  | { name: "week" }
  | { name: "calendar"; date?: string }
  | { name: "nutrition" }
  | { name: "session" }
  | { name: "profile" };

export function parseHash(hash: string): View {
  const raw = (hash || "#/").replace(/^#/, "");
  const [pathPart, queryPart] = raw.split("?");
  const parts = pathPart.split("/").filter(Boolean);
  const params = new URLSearchParams(queryPart ?? "");
  const head = parts[0] ?? "";
  if (head === "exercicios") {
    const kind = params.get("tipo");
    return {
      name: "library",
      q: params.get("q") ?? "",
      kind:
        kind === "alongamento" || kind === "treino" || kind === "mobilidade" ? kind : undefined,
    };
  }
  if (head === "exercicio" && parts[1]) return { name: "exercise", id: decodeURIComponent(parts[1]) };
  if (head === "treinos") return { name: "workouts" };
  if (head === "treino" && parts[1]) return { name: "workout", ref: decodeURIComponent(parts[1]) };
  if (head === "montar") {
    if (parts[1] === "novo" && parts[2]) {
      return { name: "builder", seedId: decodeURIComponent(parts[2]) };
    }
    if (parts[1]) return { name: "builder", from: decodeURIComponent(parts[1]) };
    return { name: "builder" };
  }
  if (head === "semana") return { name: "week" };
  if (head === "agenda") return { name: "calendar", date: parts[1] };
  if (head === "alimentacao") return { name: "nutrition" };
  if (head === "sessao") return { name: "session" };
  if (head === "perfil") return { name: "profile" };
  return { name: "home" };
}

export function toHash(view: View) {
  switch (view.name) {
    case "home":
      return "#/";
    case "library": {
      const params = new URLSearchParams();
      if (view.q) params.set("q", view.q);
      if (view.kind) params.set("tipo", view.kind);
      const query = params.toString();
      return query ? `#/exercicios?${query}` : "#/exercicios";
    }
    case "exercise":
      return `#/exercicio/${encodeURIComponent(view.id)}`;
    case "workouts":
      return "#/treinos";
    case "workout":
      return `#/treino/${encodeURIComponent(view.ref)}`;
    case "builder":
      if (view.seedId) return `#/montar/novo/${encodeURIComponent(view.seedId)}`;
      if (view.from) return `#/montar/${encodeURIComponent(view.from)}`;
      return "#/montar";
    case "week":
      return "#/semana";
    case "calendar":
      return view.date ? `#/agenda/${view.date}` : "#/agenda";
    case "nutrition":
      return "#/alimentacao";
    case "session":
      return "#/sessao";
    case "profile":
      return "#/perfil";
  }
}
