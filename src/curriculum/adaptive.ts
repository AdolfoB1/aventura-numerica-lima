import type {
  AttemptRecord,
  BilingualText,
  Grade,
  MathChallenge,
  ZoneId,
} from '../types/curriculum';
import { ELF_CHALLENGE_NOTES, isElfSeasonActive } from '../utils/seasonal';
import {
  DEFAULT_MISSION_LENGTH,
  generateZoneSlotChallenge,
  type Rng,
} from './generators';

export type AdaptiveTransition = 'up' | 'down' | 'same';

export interface AdaptiveMissionState {
  currentDifficulty: 1 | 2 | 3;
  consecutiveCleanCorrect: number;
  consecutiveStruggle: number;
  lastTransition: AdaptiveTransition;
  difficultyHistory: Array<1 | 2 | 3>;
}

export const COMPLEXITY_META: Record<
  1 | 2 | 3,
  {
    badge: BilingualText;
    short: BilingualText;
    bgClass: string;
    textClass: string;
    borderClass: string;
  }
> = {
  1: {
    badge: { es: 'Nivel 1 · Básico', en: 'Level 1 · Basic' },
    short: { es: 'Básico', en: 'Basic' },
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-800',
    borderClass: 'border-emerald-300',
  },
  2: {
    badge: { es: 'Nivel 2 · Intermedio', en: 'Level 2 · Intermediate' },
    short: { es: 'Intermedio', en: 'Intermediate' },
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-800',
    borderClass: 'border-sky-300',
  },
  3: {
    badge: { es: 'Nivel 3 · Avanzado', en: 'Level 3 · Advanced' },
    short: { es: 'Avanzado', en: 'Advanced' },
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-800',
    borderClass: 'border-violet-300',
  },
};

export function createAdaptiveState(initialDifficulty: 1 | 2 | 3 = 1): AdaptiveMissionState {
  return {
    currentDifficulty: initialDifficulty,
    consecutiveCleanCorrect: 0,
    consecutiveStruggle: 0,
    lastTransition: 'same',
    difficultyHistory: [initialDifficulty],
  };
}

/**
 * Evalúa el resultado del reto recién resuelto y ajusta la complejidad del SIGUIENTE reto:
 * - Subida (+1): 2 aciertos consecutivos al 1.er intento sin pistas -> mayor complejidad.
 * - Bajada (-1): 2 retos seguidos con error o pista, o un reto con ≥ 3 intentos -> apoyo guiado.
 */
export function advanceAdaptiveState(
  state: AdaptiveMissionState,
  record: Pick<AttemptRecord, 'correctOnFirstTry' | 'attempts' | 'hintsUsed'>
): AdaptiveMissionState {
  const isCleanCorrect = record.correctOnFirstTry && record.hintsUsed === 0;
  const isHeavyStruggle = record.attempts >= 3;
  const isStruggle = !isCleanCorrect;

  let nextDiff: 1 | 2 | 3 = state.currentDifficulty;
  let nextClean = isCleanCorrect ? state.consecutiveCleanCorrect + 1 : 0;
  let nextStruggle = isStruggle ? state.consecutiveStruggle + 1 : 0;
  let transition: AdaptiveTransition = 'same';

  if (nextClean >= 2 && state.currentDifficulty < 3) {
    nextDiff = (state.currentDifficulty + 1) as 1 | 2 | 3;
    nextClean = 0;
    nextStruggle = 0;
    transition = 'up';
  } else if ((isHeavyStruggle || nextStruggle >= 2) && state.currentDifficulty > 1) {
    nextDiff = (state.currentDifficulty - 1) as 1 | 2 | 3;
    nextClean = 0;
    nextStruggle = 0;
    transition = 'down';
  }

  return {
    currentDifficulty: nextDiff,
    consecutiveCleanCorrect: nextClean,
    consecutiveStruggle: nextStruggle,
    lastTransition: transition,
    difficultyHistory: [...state.difficultyHistory, nextDiff],
  };
}

export function createShuffledSlotPlan(
  length = DEFAULT_MISSION_LENGTH,
  rng: Rng = Math.random
): number[] {
  const slots = Array.from({ length }, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return slots;
}

export function generateNextAdaptiveChallenge(params: {
  zoneId: ZoneId;
  grade: Grade;
  difficulty: 1 | 2 | 3;
  slotIndex: number;
  seenSignatures: Set<string>;
  questionIndex: number;
  elfQuestionIndices?: Set<number>;
  rng?: Rng;
  now?: Date;
}): MathChallenge {
  const {
    zoneId,
    grade,
    difficulty,
    slotIndex,
    seenSignatures,
    questionIndex,
    elfQuestionIndices,
    rng = Math.random,
    now = new Date(),
  } = params;

  let candidate = generateZoneSlotChallenge(zoneId, grade, difficulty, slotIndex, rng);
  for (let attempt = 0; attempt < 6; attempt++) {
    const sig = `${candidate.engine}:${candidate.mineduCode}:${candidate.prompt.es}`;
    if (!seenSignatures.has(sig)) {
      seenSignatures.add(sig);
      break;
    }
    candidate = generateZoneSlotChallenge(zoneId, grade, difficulty, slotIndex, rng);
  }

  if (isElfSeasonActive(now) && elfQuestionIndices?.has(questionIndex)) {
    const note = ELF_CHALLENGE_NOTES[questionIndex % ELF_CHALLENGE_NOTES.length];
    candidate = {
      ...candidate,
      elfNote: note,
    };
  }

  return candidate;
}

export function getAdaptiveTransitionBanner(
  transition: AdaptiveTransition,
  newDifficulty: 1 | 2 | 3
): BilingualText | null {
  if (transition === 'up') {
    const label = COMPLEXITY_META[newDifficulty].badge;
    return {
      es: `¡Racha genial! Tu ruta subió a ${label.es}.`,
      en: `Great streak! Your path leveled up to ${label.en}.`,
    };
  }
  if (transition === 'down') {
    const label = COMPLEXITY_META[newDifficulty].badge;
    return {
      es: `Ajustamos tu ruta a ${label.es} para practicar con calma.`,
      en: `Adjusted your path to ${label.en} for steady practice.`,
    };
  }
  return null;
}
