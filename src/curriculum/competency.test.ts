import { describe, expect, it } from 'vitest';
import type { AttemptRecord, StudentProfile } from '../types/curriculum';
import { createStudentProfile } from '../storage/store';
import {
  buildProgressTrend,
  computeCompetencyReport,
  computeDifficultyBreakdown,
  computeMasteryStats,
  computePersonalizedPath,
} from './competency';

function makeAttempt(overrides: Partial<AttemptRecord> = {}): AttemptRecord {
  return {
    id: `att-${Math.random().toString(36).slice(2)}`,
    timestamp: '2026-12-23T12:00:00.000Z',
    grade: 3,
    zoneId: 'bodega',
    engine: 'bodega',
    language: 'es',
    capacity: 'traduce',
    umcFocus: 'canje',
    mineduCode: 'C4-3G-CANJE',
    difficulty: 1,
    correctOnFirstTry: true,
    attempts: 1,
    hintsUsed: 0,
    durationMs: 4000,
    ...overrides,
  };
}

describe('Competency Rubric & Analytics Engine (MINEDU CNEB)', () => {
  it('returns NONE when fewer than minimum evidence items exist', () => {
    const stats = computeMasteryStats([makeAttempt(), makeAttempt()], 3);
    expect(stats.level).toBe('NONE');
    expect(stats.totalQuestions).toBe(2);
  });

  it('classifies C (En Inicio) for frequent errors and hints', () => {
    const attempts = [
      makeAttempt({ correctOnFirstTry: false, attempts: 4, hintsUsed: 2 }),
      makeAttempt({ correctOnFirstTry: false, attempts: 3, hintsUsed: 2 }),
      makeAttempt({ correctOnFirstTry: false, attempts: 4, hintsUsed: 2 }),
      makeAttempt({ correctOnFirstTry: false, attempts: 3, hintsUsed: 1 }),
    ];
    const stats = computeMasteryStats(attempts);
    expect(stats.level).toBe('C');
    expect(stats.incorrectResponses).toBe(10);
    expect(stats.correctFirstTry).toBe(0);
    expect(stats.assistedCorrect).toBe(4);
  });

  it('classifies B (En Proceso) for partial autonomy with hints/retries', () => {
    const attempts = [
      makeAttempt({ correctOnFirstTry: true, attempts: 1, hintsUsed: 0 }),
      makeAttempt({ correctOnFirstTry: false, attempts: 2, hintsUsed: 1 }),
      makeAttempt({ correctOnFirstTry: false, attempts: 3, hintsUsed: 2 }),
      makeAttempt({ correctOnFirstTry: false, attempts: 2, hintsUsed: 1 }),
    ];
    const stats = computeMasteryStats(attempts);
    expect(stats.level).toBe('B');
    expect(stats.masteryScore).toBeGreaterThanOrEqual(48);
    expect(stats.masteryScore).toBeLessThan(72);
  });

  it('classifies A (Logro Esperado) when mastering level 1 items cleanly without level 2/3 evidence', () => {
    const attempts = [
      makeAttempt({ difficulty: 1, correctOnFirstTry: true, attempts: 1, hintsUsed: 0 }),
      makeAttempt({ difficulty: 1, correctOnFirstTry: true, attempts: 1, hintsUsed: 0 }),
      makeAttempt({ difficulty: 1, correctOnFirstTry: true, attempts: 1, hintsUsed: 0 }),
    ];
    const stats = computeMasteryStats(attempts);
    expect(stats.masteryScore).toBe(100);
    // Without level 2/3 challenges solved, caps at A (Esperado) rather than AD (Destacado)
    expect(stats.level).toBe('A');
  });

  it('classifies AD (Logro Destacado) when mastering level 3 challenges cleanly', () => {
    const attempts = [
      makeAttempt({ difficulty: 2, correctOnFirstTry: true, attempts: 1, hintsUsed: 0 }),
      makeAttempt({ difficulty: 3, correctOnFirstTry: true, attempts: 1, hintsUsed: 0 }),
      makeAttempt({ difficulty: 3, correctOnFirstTry: true, attempts: 1, hintsUsed: 0 }),
    ];
    const stats = computeMasteryStats(attempts);
    expect(stats.level).toBe('AD');
    expect(stats.masteryScore).toBe(100);
  });

  it('computes exact correct vs incorrect frequencies by difficulty bucket', () => {
    const attempts = [
      makeAttempt({ difficulty: 1, correctOnFirstTry: true, attempts: 1, hintsUsed: 0 }),
      makeAttempt({ difficulty: 2, correctOnFirstTry: false, attempts: 3, hintsUsed: 1 }),
      makeAttempt({ difficulty: 3, correctOnFirstTry: false, attempts: 4, hintsUsed: 2 }),
    ];
    const buckets = computeDifficultyBreakdown(attempts);
    expect(buckets).toHaveLength(3);
    expect(buckets[0].correctFirstTry).toBe(1);
    expect(buckets[0].incorrectResponses).toBe(0);
    expect(buckets[1].assistedCorrect).toBe(1);
    expect(buckets[1].incorrectResponses).toBe(2);
    expect(buckets[2].incorrectResponses).toBe(3);
  });

  it('prioritizes C-level weak areas first in the personalized learning path', () => {
    const attempts = [
      // Strong in fracciones_decimales (AD)
      makeAttempt({ umcFocus: 'fracciones_decimales', difficulty: 3, correctOnFirstTry: true }),
      makeAttempt({ umcFocus: 'fracciones_decimales', difficulty: 3, correctOnFirstTry: true }),
      makeAttempt({ umcFocus: 'fracciones_decimales', difficulty: 3, correctOnFirstTry: true }),
      // Weak in paev (C)
      makeAttempt({ umcFocus: 'paev', difficulty: 1, correctOnFirstTry: false, attempts: 4, hintsUsed: 2 }),
      makeAttempt({ umcFocus: 'paev', difficulty: 1, correctOnFirstTry: false, attempts: 3, hintsUsed: 2 }),
      makeAttempt({ umcFocus: 'paev', difficulty: 1, correctOnFirstTry: false, attempts: 4, hintsUsed: 2 }),
    ];
    const path = computePersonalizedPath(attempts);
    expect(path[0].umcFocus).toBe('paev');
    expect(path[0].priority).toBe('reinforce');
    expect(path[0].recommendedDifficulty).toBe(1);
    expect(path[path.length - 1].umcFocus).toBe('fracciones_decimales');
    expect(path[path.length - 1].recommendedDifficulty).toBe(3);
  });

  it('builds a full competency report and progress trend for a student profile', () => {
    const profile: StudentProfile = createStudentProfile({
      nickname: 'Sofía',
      grade: 4,
      companion: 'nikki',
      language: 'es',
    });
    profile.attempts = [
      makeAttempt({ timestamp: '2026-12-23T10:00:00.000Z', capacity: 'traduce', difficulty: 1 }),
      makeAttempt({ timestamp: '2026-12-23T10:01:00.000Z', capacity: 'comunica', difficulty: 2 }),
      makeAttempt({ timestamp: '2026-12-23T10:02:00.000Z', capacity: 'estrategias', difficulty: 2 }),
      makeAttempt({ timestamp: '2026-12-23T10:03:00.000Z', capacity: 'argumenta', difficulty: 3 }),
    ];

    const report = computeCompetencyReport([profile]);
    expect(report.overall.level).toBe('AD');
    expect(report.byCapacity.traduce.totalQuestions).toBe(1);
    expect(report.trend.length).toBeGreaterThan(0);

    const trend = buildProgressTrend(profile.attempts);
    expect(trend[0].accuracyRate).toBe(100);
  });
});
