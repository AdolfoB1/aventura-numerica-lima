import { describe, expect, it } from 'vitest';
import {
  generateBase10Challenge,
  generateBodegaChallenge,
  generateFractionMentalChallenge,
  generateMission,
  generatePaevChallenge,
  numberToWords,
  PLACEMENT_QUESTIONS,
  recommendGradeFromPlacement,
} from './generators';
import type { Grade, ZoneId } from '../types/curriculum';

function seededRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('MINEDU Bilingual Curriculum Generators', () => {
  const grades: Grade[] = [2, 3, 4, 5];
  const zones: ZoneId[] = ['bodega', 'metropolitano', 'parque', 'cocina', 'arenales', 'jockey'];

  it('converts numbers including zero placeholders accurately in ES and EN', () => {
    expect(numberToWords(305)).toEqual({ es: 'trescientos cinco', en: 'three hundred five' });
    expect(numberToWords(2005)).toEqual({ es: 'dos mil cinco', en: 'two thousand five' });
    expect(numberToWords(1040)).toEqual({ es: 'mil cuarenta', en: 'one thousand forty' });
    expect(numberToWords(47)).toEqual({ es: 'cuarenta y siete', en: 'forty-seven' });
  });

  it('generates mathematically valid Base10 challenges across all grades', () => {
    const rng = seededRng(42);
    for (const grade of grades) {
      for (let i = 0; i < 30; i++) {
        const c = generateBase10Challenge(grade, ((i % 3) + 1) as 1 | 2 | 3, i, rng);
        expect(c.targetNumber).toBeGreaterThan(0);
        expect(Number.isInteger(c.targetNumber)).toBe(true);
        expect(c.prompt.es.length).toBeGreaterThan(10);
        expect(c.prompt.en.length).toBeGreaterThan(10);
        if (c.mode === 'regroup_add') {
          expect(c.operandA! + c.operandB!).toBe(c.targetNumber);
        } else if (c.mode === 'regroup_sub') {
          expect(c.operandA! - c.operandB!).toBe(c.targetNumber);
          expect(c.operandA!).toBeGreaterThan(c.operandB!);
        }
        if (grade === 2) {
          expect(c.targetNumber).toBeLessThanOrEqual(99);
        }
      }
    }
  });

  it('generates valid PAEV word problems with 4 unique options containing the answer', () => {
    const rng = seededRng(101);
    for (const grade of grades) {
      for (let i = 0; i < 24; i++) {
        const c = generatePaevChallenge(grade, 1, i, rng);
        expect(c.correctAnswer).toBeGreaterThan(0);
        expect(c.options).toHaveLength(4);
        expect(new Set(c.options).size).toBe(4);
        expect(c.options).toContain(c.correctAnswer);
        expect(c.story.es.length).toBeGreaterThan(15);
        expect(c.story.en.length).toBeGreaterThan(15);
        expect(c.barModel.parts.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('generates Bodega Soles challenges using exact integer cents representable by Peruvian coins', () => {
    const rng = seededRng(202);
    for (const grade of grades) {
      for (let i = 0; i < 24; i++) {
        const c = generateBodegaChallenge(grade, 2, i, rng);
        expect(c.priceCents).toBeGreaterThan(0);
        expect(c.targetCents).toBeGreaterThan(0);
        // Must be multiple of 10 cents (smallest Peruvian coin in circulation)
        expect(c.targetCents % 10).toBe(0);
        if (c.mode === 'pay_exact') {
          expect(c.targetCents).toBe(c.priceCents);
        } else {
          expect(c.paidCents!).toBeGreaterThan(c.priceCents);
          expect(c.paidCents! - c.priceCents).toBe(c.targetCents);
        }
        if (grade <= 3) {
          expect(c.allowCents).toBe(false);
          expect(c.targetCents % 100).toBe(0);
        }
      }
    }
  });

  it('generates valid Fraction and Mental Math challenges across all grades', () => {
    const rng = seededRng(303);
    for (const grade of grades) {
      for (let i = 0; i < 24; i++) {
        const c = generateFractionMentalChallenge(grade, 1, i, rng);
        expect(c.prompt.es.length).toBeGreaterThan(10);
        expect(c.prompt.en.length).toBeGreaterThan(10);
        if (c.submode === 'fraction_build') {
          expect(c.targetFraction!.numerator).toBeGreaterThan(0);
          expect(c.targetFraction!.numerator).toBeLessThan(c.targetFraction!.denominator);
        } else if (c.submode === 'fraction_compare') {
          const lVal = c.compareLeft!.numerator / c.compareLeft!.denominator;
          const rVal = c.compareRight!.numerator / c.compareRight!.denominator;
          if (c.compareAnswer === 'left') expect(lVal).toBeGreaterThan(rVal);
          if (c.compareAnswer === 'right') expect(rVal).toBeGreaterThan(lVal);
          if (c.compareAnswer === 'equal') expect(Math.abs(lVal - rVal)).toBeLessThan(1e-9);
        } else {
          expect(c.numericOptions).toContain(c.numericAnswer);
          expect(new Set(c.numericOptions).size).toBe(4);
        }
      }
    }
  });

  it('generates full 5-challenge missions for every zone and grade', () => {
    const rng = seededRng(777);
    for (const zone of zones) {
      for (const grade of grades) {
        const mission = generateMission(zone, grade, 1, 5, rng);
        expect(mission).toHaveLength(5);
        for (const item of mission) {
          expect(item.grade).toBe(grade);
          expect(item.zoneId).toBe(zone);
        }
      }
    }
  });

  it('maps placement check scores to MINEDU grades 2-5', () => {
    expect(PLACEMENT_QUESTIONS).toHaveLength(4);
    expect(recommendGradeFromPlacement(0)).toBe(2);
    expect(recommendGradeFromPlacement(1)).toBe(2);
    expect(recommendGradeFromPlacement(2)).toBe(3);
    expect(recommendGradeFromPlacement(3)).toBe(4);
    expect(recommendGradeFromPlacement(4)).toBe(5);
  });
});
