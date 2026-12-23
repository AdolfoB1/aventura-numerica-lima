import { describe, expect, it } from 'vitest';
import type { AttemptRecord, Grade, MineduCompetency, StudentProfile } from '../types/curriculum';
import { createStudentProfile } from '../storage/store';
import { generateRegularidadChallenge } from './generatorsRegularidad';
import { generateFormaChallenge } from './generatorsForma';
import { generateDatosChallenge } from './generatorsDatos';
import { computePisaReadinessReport, getPisaStageForGrade } from './pisaReadiness';

function seededRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeAttempt(
  grade: Grade,
  competency: MineduCompetency | undefined,
  overrides: Partial<AttemptRecord> = {}
): AttemptRecord {
  return {
    id: `att-${Math.random()}`,
    timestamp: new Date().toISOString(),
    grade,
    zoneId: 'bodega',
    engine: 'bodega',
    language: 'es',
    competency,
    capacity: 'traduce',
    umcFocus: 'paev',
    mineduCode: 'C4-4G-TEST',
    difficulty: 2,
    correctOnFirstTry: true,
    attempts: 1,
    hintsUsed: 0,
    durationMs: 4000,
    ...overrides,
  };
}

describe('4 CNEB Primary Competencies Generators (Grades 1–6)', () => {
  const grades: Grade[] = [1, 2, 3, 4, 5, 6];

  it('generates valid age-appropriate Regularidad challenges across grades 1–6', () => {
    const rng = seededRng(77);
    for (const grade of grades) {
      for (let diff = 1 as 1 | 2 | 3; diff <= 3; diff = (diff + 1) as 1 | 2 | 3) {
        for (let slot = 0; slot < 6; slot++) {
          const ch = generateRegularidadChallenge('inverso', grade, diff, slot, rng);
          expect(ch.competency).toBe('regularidad');
          expect(ch.grade).toBe(grade);
          expect(ch.prompt.es.length).toBeGreaterThan(10);
          expect(ch.prompt.en.length).toBeGreaterThan(10);
          if (ch.submode === 'pattern_sequence') {
            expect(ch.patternOptions).toContain(ch.patternAnswer);
            expect(new Set(ch.patternOptions).size).toBe(4);
          } else if (ch.submode === 'balance_scale') {
            expect(ch.balanceTargetValue).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('generates valid age-appropriate Forma (Geometry) challenges across grades 1–6 without secondary trig', () => {
    const rng = seededRng(88);
    for (const grade of grades) {
      for (let diff = 1 as 1 | 2 | 3; diff <= 3; diff = (diff + 1) as 1 | 2 | 3) {
        for (let slot = 0; slot < 6; slot++) {
          const ch = generateFormaChallenge('pentagonito', grade, diff, slot, rng);
          expect(ch.competency).toBe('forma');
          expect(ch.engine).toBe('geometry_lab');
          // Strictly no trigonometry in Primary
          expect(ch.prompt.es.toLowerCase()).not.toMatch(/seno|coseno|tangente|trigonometr/);
          if (ch.numericOptions) {
            expect(ch.numericOptions).toContain(ch.numericAnswer);
            expect(new Set(ch.numericOptions).size).toBe(4);
          }
          if (ch.options) {
            expect(ch.correctOptionIndex).toBeGreaterThanOrEqual(0);
            expect(ch.correctOptionIndex!).toBeLessThan(ch.options.length);
          }
          if (ch.submode === 'coordinate_point') {
            expect(ch.coordTarget!.x).toBeGreaterThan(0);
            expect(ch.coordTarget!.y).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('generates valid age-appropriate Datos (Statistics & Probability) challenges across grades 1–6', () => {
    const rng = seededRng(99);
    for (const grade of grades) {
      for (let diff = 1 as 1 | 2 | 3; diff <= 3; diff = (diff + 1) as 1 | 2 | 3) {
        for (let slot = 0; slot < 6; slot++) {
          const ch = generateDatosChallenge('arenales', grade, diff, slot, rng);
          expect(ch.competency).toBe('datos');
          expect(ch.engine).toBe('data_lab');
          if (ch.numericOptions) {
            expect(ch.numericOptions).toContain(ch.numericAnswer);
            expect(new Set(ch.numericOptions).size).toBe(4);
          }
          if (ch.options) {
            expect(ch.correctOptionIndex).toBeGreaterThanOrEqual(0);
            expect(ch.correctOptionIndex!).toBeLessThan(ch.options.length);
          }
        }
      }
    }
  });
});

describe('PISA Readiness Report (Age/Grade Care & 4-Domain Coverage)', () => {
  it('separates Grades 1–3 as foundations and Grades 4–6 as pre_pisa', () => {
    expect(getPisaStageForGrade(1)).toBe('foundations');
    expect(getPisaStageForGrade(3)).toBe('foundations');
    expect(getPisaStageForGrade(4)).toBe('pre_pisa');
    expect(getPisaStageForGrade(6)).toBe('pre_pisa');
  });

  it('returns insufficient_data when fewer than 12 attempts exist and handles legacy records without competency', () => {
    const p: StudentProfile = createStudentProfile({
      nickname: 'Leo',
      grade: 5,
      companion: 'nikki',
      language: 'es',
    });
    // Legacy attempts have competency === undefined -> must map to 'cantidad'
    p.attempts = [
      makeAttempt(5, undefined),
      makeAttempt(5, undefined),
      makeAttempt(5, undefined),
    ];
    const res = computePisaReadinessReport([p]);
    expect(res.stage).toBe('pre_pisa');
    expect(res.tier).toBe('insufficient_data');
    expect(res.domains.cantidad.stats.totalQuestions).toBe(3);
    expect(res.coveredDomainsCount).toBe(1);
    expect(res.domainCoveragePct).toBe(25);
  });

  it('computes high readiness (advanced) when student masters all 4 domains autonomously at high complexity', () => {
    const p: StudentProfile = createStudentProfile({
      nickname: 'Sofia',
      grade: 6,
      companion: 'fox',
      language: 'es',
    });
    const comps: MineduCompetency[] = ['cantidad', 'regularidad', 'forma', 'datos'];
    const caps = ['traduce', 'comunica', 'estrategias', 'argumenta'] as const;
    p.attempts = [];
    for (let i = 0; i < 16; i++) {
      p.attempts.push(
        makeAttempt(6, comps[i % 4], {
          capacity: caps[i % 4],
          difficulty: i % 2 === 0 ? 3 : 2,
          correctOnFirstTry: true,
          attempts: 1,
          hintsUsed: 0,
        })
      );
    }
    const res = computePisaReadinessReport([p]);
    expect(res.stage).toBe('pre_pisa');
    expect(res.coveredDomainsCount).toBe(4);
    expect(res.domainCoveragePct).toBe(100);
    expect(res.tier).toBe('advanced');
    expect(res.readinessScore).toBeGreaterThanOrEqual(83);
  });

  it('computes at_risk when student struggles with hints and multiple retries', () => {
    const p: StudentProfile = createStudentProfile({
      nickname: 'Mateo',
      grade: 4,
      companion: 'llama',
      language: 'es',
    });
    p.attempts = Array.from({ length: 12 }, () =>
      makeAttempt(4, 'cantidad', {
        difficulty: 1,
        correctOnFirstTry: false,
        attempts: 4,
        hintsUsed: 2,
      })
    );
    const res = computePisaReadinessReport([p]);
    expect(res.tier).toBe('at_risk');
    expect(res.readinessScore).toBeLessThan(45);
  });
});
