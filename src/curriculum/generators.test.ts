import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MISSION_LENGTH,
  generateBase10Challenge,
  generateBodegaChallenge,
  generateFractionMentalChallenge,
  generateMatificLabChallenge,
  generateMission,
  generatePaevChallenge,
  numberToWords,
  PLACEMENT_QUESTIONS,
  recommendGradeFromPlacement,
} from './generators';
import type { Grade, ZoneId } from '../types/curriculum';
import {
  getActiveElfVariant,
  getDaysUntilChristmasEve,
  getElfHidingZone,
  isElfSeasonActive,
} from '../utils/seasonal';

function seededRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('MINEDU Bilingual Curriculum Generators (10+ Randomized Matific Challenges)', () => {
  const grades: Grade[] = [1, 2, 3, 4, 5, 6];
  const zones: ZoneId[] = [
    'bodega',
    'metropolitano',
    'parque',
    'cocina',
    'arenales',
    'jockey',
    'larcomar',
    'pentagonito',
    'elpolo',
    'inverso',
    'funjungle',
    'eureka',
  ];

  it('converts numbers including zero placeholders accurately in ES and EN', () => {
    expect(numberToWords(305)).toEqual({ es: 'trescientos cinco', en: 'three hundred five' });
    expect(numberToWords(2005)).toEqual({ es: 'dos mil cinco', en: 'two thousand five' });
    expect(numberToWords(1040)).toEqual({ es: 'mil cuarenta', en: 'one thousand forty' });
    expect(numberToWords(47)).toEqual({ es: 'cuarenta y siete', en: 'forty-seven' });
  });

  it('generates mathematically valid Base10 challenges including decompose_cards across all grades', () => {
    const rng = seededRng(42);
    for (const grade of grades) {
      for (let i = 0; i < 32; i++) {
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
        } else if (c.mode === 'decompose_cards') {
          expect(c.cardPool!.length).toBeGreaterThanOrEqual(4);
          // Every place value component of targetNumber must exist in cardPool
          const u = c.targetNumber % 10;
          const d = Math.floor((c.targetNumber % 100) / 10) * 10;
          expect(c.cardPool).toContain(u);
          expect(c.cardPool).toContain(d);
          if (c.maxPlace === 'C' || c.maxPlace === 'UM') {
            expect(c.cardPool).toContain(Math.floor((c.targetNumber % 1000) / 100) * 100);
          }
          if (c.maxPlace === 'UM') {
            expect(c.cardPool).toContain(Math.floor(c.targetNumber / 1000) * 1000);
          }
        }
        if (grade === 1) {
          expect(c.targetNumber).toBeLessThanOrEqual(55);
        }
        if (grade === 2) {
          expect(c.targetNumber).toBeLessThanOrEqual(99);
        }
      }
    }
  });

  it('generates valid PAEV word problems with interactive bar_builder, equation_builder & keypad modes', () => {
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
        if (c.interactionMode === 'bar_builder') {
          expect(c.barSlots!.length).toBe(3);
          expect(c.barTokens!.length).toBe(3);
        }
        if (c.interactionMode === 'equation_builder') {
          const spec = c.equationSpec!;
          expect(spec.numberChoices).toContain(spec.left);
          expect(spec.numberChoices).toContain(spec.right);
          expect(spec.operatorChoices).toContain(spec.operator);
          const computed =
            spec.operator === '+'
              ? spec.left + spec.right
              : spec.operator === '−'
                ? spec.left - spec.right
                : spec.operator === '×'
                  ? spec.left * spec.right
                  : spec.left / spec.right;
          expect(computed).toBe(c.correctAnswer);
        }
      }
    }
  });

  it('generates Bodega Soles challenges including price_sort and cart_budget in exact integer cents', () => {
    const rng = seededRng(202);
    for (const grade of grades) {
      for (let i = 0; i < 24; i++) {
        const c = generateBodegaChallenge(grade, 2, i, rng);
        expect(c.priceCents).toBeGreaterThan(0);
        expect(c.targetCents).toBeGreaterThan(0);
        expect(c.targetCents % 10).toBe(0);
        if (c.mode === 'pay_exact') {
          expect(c.targetCents).toBe(c.priceCents);
        } else if (c.mode === 'give_change') {
          expect(c.paidCents!).toBeGreaterThan(c.priceCents);
          expect(c.paidCents! - c.priceCents).toBe(c.targetCents);
        } else if (c.mode === 'price_sort') {
          expect(c.catalogItems).toHaveLength(4);
          const sorted = [...c.catalogItems!].sort((a, b) => a.priceCents - b.priceCents);
          expect(sorted.map((it) => it.id)).toEqual(c.expectedOrderIds);
        } else if (c.mode === 'cart_budget') {
          expect(c.catalogItems).toHaveLength(4);
          // At least one pair in catalogItems sums exactly to targetCents
          const items = c.catalogItems!;
          let hasExactPair = false;
          for (let a = 0; a < items.length; a++) {
            for (let b = a + 1; b < items.length; b++) {
              if (items[a].priceCents + items[b].priceCents === c.targetCents) {
                hasExactPair = true;
              }
            }
          }
          expect(hasExactPair).toBe(true);
        }
        if (grade <= 3) {
          expect(c.allowCents).toBe(false);
          expect(c.targetCents % 100).toBe(0);
        }
      }
    }
  });

  it('generates valid Fraction, Array Builder, Equal Sharing and Mental Math challenges across all grades', () => {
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
        } else if (c.submode === 'array_builder') {
          expect(c.arrayRows! * c.arrayCols!).toBe(c.numericAnswer);
          expect(c.arrayRows!).toBeLessThanOrEqual(c.gridMaxRows!);
          expect(c.arrayCols!).toBeLessThanOrEqual(c.gridMaxCols!);
        } else if (c.submode === 'equal_sharing') {
          expect(c.sharingTotal! % c.sharingGroups!).toBe(0);
          expect(c.sharingTotal! / c.sharingGroups!).toBe(c.numericAnswer);
        } else {
          expect(c.numericOptions).toContain(c.numericAnswer);
          expect(new Set(c.numericOptions).size).toBe(4);
        }
      }
    }
  });

  it('generates valid Matific Lab challenges (number_line, balance_scale, bucket_sort) per MINEDU grade', () => {
    const rng = seededRng(505);
    const submodes = ['number_line', 'balance_scale', 'bucket_sort'] as const;
    for (const zone of zones) {
      for (const grade of grades) {
        for (const sub of submodes) {
          const c = generateMatificLabChallenge(zone, grade, 1, sub, rng);
          expect(c.engine).toBe('matific_lab');
          expect(c.grade).toBe(grade);
          expect(c.zoneId).toBe(zone);
          if (sub === 'number_line') {
            expect(c.lineTarget!).toBeGreaterThanOrEqual(c.lineMin!);
            expect(c.lineTarget!).toBeLessThanOrEqual(c.lineMax!);
            if (grade === 4) expect(c.lineFormat).toBe('fraction');
            if (grade >= 5) expect(c.lineFormat).toBe('decimal');
          } else if (sub === 'balance_scale') {
            expect(c.balanceTargetValue!).toBeGreaterThan(0);
            expect(c.balanceWeights!.length).toBeGreaterThanOrEqual(3);
          } else if (sub === 'bucket_sort') {
            expect(c.sortItems!.length).toBe(6);
            expect(c.sortItems!.some((it) => it.bucket === 'left')).toBe(true);
            expect(c.sortItems!.some((it) => it.bucket === 'right')).toBe(true);
          }
        }
      }
    }
  });

  it('generates at least 10 varied challenges in randomized order with interactive mechanics for every zone and grade', () => {
    expect(DEFAULT_MISSION_LENGTH).toBeGreaterThanOrEqual(10);
    const rngA = seededRng(777);
    const rngB = seededRng(99991);

    for (const zone of zones) {
      for (const grade of grades) {
        const missionA = generateMission(zone, grade, 1, DEFAULT_MISSION_LENGTH, rngA);
        const missionB = generateMission(zone, grade, 1, DEFAULT_MISSION_LENGTH, rngB);

        expect(missionA.length).toBeGreaterThanOrEqual(10);
        expect(missionB.length).toBeGreaterThanOrEqual(10);

        // Every challenge matches requested grade and zone
        for (const item of missionA) {
          expect(item.grade).toBe(grade);
          expect(item.zoneId).toBe(zone);
        }

        // At least 8 of 10 challenges must be hands-on interactive (not plain multiple-choice)
        const nonChoiceCount = missionA.filter((m) => m.interaction !== 'choice').length;
        expect(nonChoiceCount).toBeGreaterThanOrEqual(8);

        // At least 3 distinct interaction types per 10-challenge level
        const interactionKinds = new Set(missionA.map((m) => m.interaction));
        expect(interactionKinds.size).toBeGreaterThanOrEqual(3);

        // Order is genuinely randomized between seeds
        const seqA = missionA.map((m) => m.mineduCode).join('|');
        const seqB = missionB.map((m) => m.mineduCode).join('|');
        expect(seqA).not.toBe(seqB);
      }
    }
  });

  it('maps placement check scores to MINEDU grades 1-6', () => {
    expect(PLACEMENT_QUESTIONS).toHaveLength(6);
    expect(recommendGradeFromPlacement(0)).toBe(1);
    expect(recommendGradeFromPlacement(1)).toBe(1);
    expect(recommendGradeFromPlacement(2)).toBe(2);
    expect(recommendGradeFromPlacement(3)).toBe(3);
    expect(recommendGradeFromPlacement(4)).toBe(4);
    expect(recommendGradeFromPlacement(5)).toBe(5);
    expect(recommendGradeFromPlacement(6)).toBe(6);
  });

  it('activates Elf on the Shelf notes only from Dec 1 through Dec 24 and turns off on Dec 25', () => {
    const dec1 = new Date(2026, 11, 1, 8, 0, 0);
    const dec12 = new Date(2026, 11, 12, 12, 0, 0);
    const dec24Late = new Date(2026, 11, 24, 23, 59, 59);
    const dec25Early = new Date(2026, 11, 25, 0, 0, 0);
    const jan10 = new Date(2027, 0, 10, 10, 0, 0);

    expect(isElfSeasonActive(dec1)).toBe(true);
    expect(isElfSeasonActive(dec12)).toBe(true);
    expect(isElfSeasonActive(dec24Late)).toBe(true);
    expect(isElfSeasonActive(dec25Early)).toBe(false);
    expect(isElfSeasonActive(jan10)).toBe(false);

    expect(getDaysUntilChristmasEve(dec12)).toBe(12);
    expect(getDaysUntilChristmasEve(dec24Late)).toBe(0);
    expect(getDaysUntilChristmasEve(dec25Early)).toBeNull();

    const spot0 = getElfHidingZone(zones, dec12, 0);
    const spot1 = getElfHidingZone(zones, dec12, 1);
    expect(zones).toContain(spot0);
    expect(zones).toContain(spot1);
    expect(spot0).not.toBe(spot1);

    const elfCycle = [
      getActiveElfVariant(dec12, 0),
      getActiveElfVariant(dec12, 1),
      getActiveElfVariant(dec12, 2),
    ];
    expect(new Set(elfCycle)).toEqual(new Set(['left', 'center', 'right']));
    expect(getActiveElfVariant(dec12, 3)).toBe(elfCycle[0]);

    const missionDuringElf = generateMission('larcomar', 3, 1, DEFAULT_MISSION_LENGTH, seededRng(123), dec24Late);
    const missionAfterElf = generateMission('larcomar', 3, 1, DEFAULT_MISSION_LENGTH, seededRng(123), dec25Early);

    expect(missionDuringElf.filter((c) => Boolean(c.elfNote))).toHaveLength(3);
    expect(missionAfterElf.filter((c) => Boolean(c.elfNote))).toHaveLength(0);
  });
});
