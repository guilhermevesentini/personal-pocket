import type { Exercise } from "../../types";

export function ex(
  draft: Omit<Exercise, "aliases" | "priority"> & {
    aliases?: string[];
    priority?: number;
  },
): Exercise {
  return {
    ...draft,
    aliases: draft.aliases ?? [],
    priority: draft.priority ?? 50,
  };
}
