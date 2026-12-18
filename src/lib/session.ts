import { exerciseMap } from "../data/exercises";
import { prescribe } from "../data/prescriptions";
import type {
  ActiveSession,
  GoalId,
  LogExercise,
  Profile,
  ResolvedWorkout,
} from "../types";

type AgeProfile = Pick<Profile, "age" | "intensity" | "goals" | "goal"> | null | undefined;

function checksFor(id: string, goal: GoalId, previous?: boolean[], profile?: AgeProfile) {
  const exercise = exerciseMap.get(id);
  const sets = exercise ? prescribe(exercise, goal, profile).sets : 3;
  return Array.from({ length: sets }, (_, setIndex) => Boolean(previous?.[setIndex]));
}

function soloGroups(count: number): number[][] {
  return Array.from({ length: count }, (_, index) => [index]);
}

/** Garante groups válidos (sessões antigas sem o campo). */
export function normalizeSession(session: ActiveSession): ActiveSession {
  const n = session.exerciseIds.length;
  const raw = Array.isArray(session.groups) ? session.groups : [];
  const seen = new Set<number>();
  const groups: number[][] = [];
  for (const group of raw) {
    const clean = [...new Set(group.filter((i) => i >= 0 && i < n && !seen.has(i)))];
    if (!clean.length) continue;
    clean.forEach((i) => seen.add(i));
    groups.push(clean);
  }
  for (let i = 0; i < n; i++) {
    if (!seen.has(i)) groups.push([i]);
  }
  const index = Math.min(Math.max(session.index, 0), Math.max(n - 1, 0));
  return { ...session, groups, index };
}

export function createSession(
  workout: ResolvedWorkout,
  goal: GoalId,
  groups?: number[][],
  profile?: AgeProfile,
): ActiveSession {
  const exerciseIds = workout.exerciseIds.filter((id) => exerciseMap.has(id));
  const session: ActiveSession = {
    ref: workout.ref,
    name: workout.name,
    goal,
    place: workout.place,
    exerciseIds,
    index: 0,
    checks: exerciseIds.map((id) => checksFor(id, goal, undefined, profile)),
    groups: groups?.length ? groups : soloGroups(exerciseIds.length),
    startedAt: Date.now(),
  };
  return normalizeSession(session);
}

export function withGoal(
  session: ActiveSession,
  goal: GoalId,
  profile?: AgeProfile,
): ActiveSession {
  const live = normalizeSession(session);
  return {
    ...live,
    goal,
    checks: live.exerciseIds.map((id, index) =>
      checksFor(id, goal, live.checks[index], profile),
    ),
  };
}

export function withToggle(session: ActiveSession, exerciseIndex: number, setIndex: number) {
  const live = normalizeSession(session);
  return {
    ...live,
    checks: live.checks.map((row, index) => {
      if (index !== exerciseIndex) return row;
      return row.map((value, current) => (current === setIndex ? !value : value));
    }),
  };
}

/** Marca todas as séries do exercício como feitas. */
export function withCompleteExercise(session: ActiveSession, exerciseIndex: number) {
  const live = normalizeSession(session);
  return {
    ...live,
    checks: live.checks.map((row, index) =>
      index === exerciseIndex ? row.map(() => true) : row,
    ),
  };
}

export function exerciseFullyDone(session: ActiveSession, exerciseIndex: number) {
  const row = session.checks[exerciseIndex] ?? [];
  return row.length > 0 && row.every(Boolean);
}

/** Snapshot dos exercícios da sessão para o histórico (não muda se o treino for editado). */
export function sessionLogExercises(session: ActiveSession): LogExercise[] {
  const live = normalizeSession(session);
  return live.exerciseIds.map((id, index) => {
    const row = live.checks[index] ?? [];
    return {
      id,
      name: exerciseMap.get(id)?.name ?? id,
      doneSets: row.filter(Boolean).length,
      totalSets: row.length,
    };
  });
}

/** Snapshot a partir da ficha (marcar dia como feito sem sessão aberta). */
export function workoutLogExercises(
  exerciseIds: string[],
  goal: GoalId,
  profile?: AgeProfile,
): LogExercise[] {
  return exerciseIds
    .filter((id) => exerciseMap.has(id))
    .map((id) => {
      const exercise = exerciseMap.get(id)!;
      const sets = prescribe(exercise, goal, profile).sets;
      return {
        id,
        name: exercise.name,
        doneSets: sets,
        totalSets: sets,
      };
    });
}

export function groupOf(session: ActiveSession, exerciseIndex: number): number[] {
  const live = normalizeSession(session);
  return live.groups.find((group) => group.includes(exerciseIndex)) ?? [exerciseIndex];
}

export function doneSets(session: ActiveSession, exerciseIndex: number) {
  return (session.checks[exerciseIndex] ?? []).filter(Boolean).length;
}

export function groupRoundComplete(session: ActiveSession, exerciseIndex: number) {
  const group = groupOf(session, exerciseIndex);
  if (group.length <= 1) return true;
  const counts = group.map((i) => doneSets(session, i));
  const min = Math.min(...counts);
  const max = Math.max(...counts);
  return min === max;
}

/** Próximo do revezamento nesta rodada (ainda não fez a série correspondente). */
export function nextInRevezamento(session: ActiveSession, fromIndex: number): number | null {
  const live = normalizeSession(session);
  const group = groupOf(live, fromIndex);
  if (group.length <= 1) return null;
  const mine = doneSets(live, fromIndex);
  const start = group.indexOf(fromIndex);
  for (let step = 1; step < group.length; step++) {
    const idx = group[(start + step) % group.length];
    if (doneSets(live, idx) < mine) return idx;
  }
  return null;
}

export function groupFullyDone(session: ActiveSession, exerciseIndex: number) {
  const group = groupOf(session, exerciseIndex);
  return group.every((i) => {
    const row = session.checks[i] ?? [];
    return row.length > 0 && row.every(Boolean);
  });
}

export function remainingExercises(session: ActiveSession) {
  const live = normalizeSession(session);
  return live.exerciseIds
    .map((id, index) => ({ id, index }))
    .filter(({ index }) => {
      const row = live.checks[index] ?? [];
      return row.some((on) => !on);
    });
}

/** Junta exercícios do treino ao grupo atual (revezar). */
export function withRevezar(session: ActiveSession, currentIndex: number, partnerIndexes: number[]) {
  const live = normalizeSession(session);
  const partners = [...new Set(partnerIndexes)].filter(
    (i) => i >= 0 && i < live.exerciseIds.length && i !== currentIndex,
  );
  if (!partners.length) return live;

  const merge = new Set<number>([currentIndex, ...partners]);
  const groups: number[][] = [];
  for (const group of live.groups) {
    if (group.some((i) => merge.has(i))) {
      group.forEach((i) => merge.add(i));
    } else {
      groups.push(group);
    }
  }
  const ordered = live.exerciseIds
    .map((_, index) => index)
    .filter((i) => merge.has(i));
  groups.push(ordered);
  return { ...live, groups };
}

/** Insere exercícios novos na sessão e reveza com o atual. */
export function withRevezarNew(session: ActiveSession, currentIndex: number, newIds: string[]) {
  const live = normalizeSession(session);
  const ids = newIds.filter((id) => exerciseMap.has(id) && !live.exerciseIds.includes(id));
  if (!ids.length) return live;

  const insertAt = currentIndex + 1;
  const exerciseIds = [
    ...live.exerciseIds.slice(0, insertAt),
    ...ids,
    ...live.exerciseIds.slice(insertAt),
  ];
  const checks = [
    ...live.checks.slice(0, insertAt),
    ...ids.map((id) => checksFor(id, live.goal)),
    ...live.checks.slice(insertAt),
  ];
  const shift = (i: number) => (i >= insertAt ? i + ids.length : i);
  const groups = live.groups.map((group) => group.map(shift));
  const newIndexes = ids.map((_, offset) => insertAt + offset);
  const current = shift(currentIndex);
  const merged = withRevezar(
    { ...live, exerciseIds, checks, groups, index: current },
    current,
    newIndexes,
  );
  return merged;
}

/** Troca o exercício atual por outro (substitui, sem revezar). */
export function withSwap(session: ActiveSession, exerciseIndex: number, exerciseId: string) {
  const live = normalizeSession(session);
  if (!exerciseMap.has(exerciseId)) return live;
  return {
    ...live,
    exerciseIds: live.exerciseIds.map((id, index) => (index === exerciseIndex ? exerciseId : id)),
    checks: live.checks.map((row, index) =>
      index === exerciseIndex ? checksFor(exerciseId, live.goal) : row,
    ),
  };
}

export function sessionTotals(session: ActiveSession) {
  const live = normalizeSession(session);
  const total = live.checks.reduce((sum, row) => sum + row.length, 0);
  const done = live.checks.reduce((sum, row) => sum + row.filter(Boolean).length, 0);
  return { total, done };
}

/** Monta groups a partir de ids selecionados na ficha (pares/trios de revezar). */
export function groupsFromSelection(exerciseIds: string[], selectedIds: string[]): number[][] {
  const selected = new Set(selectedIds);
  const pair = exerciseIds
    .map((id, index) => ({ id, index }))
    .filter((item) => selected.has(item.id))
    .map((item) => item.index);
  const groups: number[][] = [];
  if (pair.length >= 2) groups.push(pair);
  exerciseIds.forEach((_, index) => {
    if (!pair.includes(index)) groups.push([index]);
  });
  return groups;
}
