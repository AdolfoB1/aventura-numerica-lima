import { describe, expect, it } from 'vitest';
import {
  applyMissionResult,
  computePilotMetrics,
  createStudentProfile,
  exportProfilesToCsv,
  PROFILES_KEY,
  purchaseOrEquipAccessory,
  STORAGE_PREFIX,
} from './store';
import type { AttemptRecord } from '../types/curriculum';

function mockAttempt(overrides: Partial<AttemptRecord> = {}): AttemptRecord {
  return {
    id: `att-${Math.random()}`,
    timestamp: '2026-12-08T15:00:00.000Z',
    grade: 4,
    zoneId: 'parque',
    engine: 'paev',
    language: 'es',
    capacity: 'traduce',
    umcFocus: 'paev',
    mineduCode: 'C4-4G-PAEV-COMP6',
    difficulty: 1,
    correctOnFirstTry: true,
    attempts: 1,
    hintsUsed: 0,
    durationMs: 12000,
    ...overrides,
  };
}

describe('Local-First Multi-Profile Store & Pilot Analytics', () => {
  it('uses isolated namespace prefix for GitHub Pages localStorage safety', () => {
    expect(STORAGE_PREFIX).toBe('lima_math_pilot_v1');
    expect(PROFILES_KEY.startsWith('lima_math_pilot_v1:')).toBe(true);
  });

  it('awards stars, Intis, adaptive difficulty and bilingual badge properly', () => {
    const stu = createStudentProfile({
      nickname: 'Sofía',
      grade: 4,
      companion: 'penguin',
      language: 'es',
    });

    const attemptsEs = Array.from({ length: 5 }, () => mockAttempt({ language: 'es' }));
    const res1 = applyMissionResult(stu, 'parque', attemptsEs, 'es');
    expect(res1.stars).toBe(3);
    expect(res1.updated.intis).toBeGreaterThan(stu.intis);
    expect(res1.updated.adaptiveLevel.parque).toBe(2);
    expect(res1.updated.badges).toContain('first_mission');
    expect(res1.updated.badges).toContain('paev_detective');

    const attemptsEn = Array.from({ length: 5 }, () => mockAttempt({ language: 'en' }));
    const res2 = applyMissionResult(res1.updated, 'bodega', attemptsEn, 'en');
    expect(res2.updated.badges).toContain('bilingual_hero');
  });

  it('handles accessory purchase and equipping without negative Intis', () => {
    const stu = createStudentProfile({
      nickname: 'Mateo',
      grade: 3,
      companion: 'llama',
      language: 'en',
    });
    // Starts with 20 Intis; chullo costs 40 -> cannot buy yet
    const failedBuy = purchaseOrEquipAccessory(stu, 'chullo');
    expect(failedBuy.accessory).toBe('none');
    expect(failedBuy.intis).toBe(20);

    const richStu = { ...stu, intis: 100 };
    const bought = purchaseOrEquipAccessory(richStu, 'chullo');
    expect(bought.accessory).toBe('chullo');
    expect(bought.intis).toBe(60);
    expect(bought.unlockedAccessories).toContain('chullo');
  });

  it('detects UMC attention alerts and exports valid Excel-compatible CSV', () => {
    const stu = createStudentProfile({
      nickname: 'Lucas',
      grade: 4,
      companion: 'fox',
      language: 'es',
    });
    const attempts = [
      mockAttempt({ umcFocus: 'canje', correctOnFirstTry: false, attempts: 3, hintsUsed: 2 }),
      mockAttempt({ umcFocus: 'canje', correctOnFirstTry: false, attempts: 2, hintsUsed: 1 }),
      mockAttempt({ umcFocus: 'paev', correctOnFirstTry: true, language: 'en' }),
    ];
    const { updated } = applyMissionResult(stu, 'metropolitano', attempts, 'es');
    const summary = computePilotMetrics([updated]);

    expect(summary.totalAttempts).toBe(3);
    expect(summary.byUmcFocus.canje.needsAttention).toBe(true);
    expect(summary.byUmcFocus.paev.needsAttention).toBe(false);
    expect(summary.languageCounts).toEqual({ es: 2, en: 1 });

    const csv = exportProfilesToCsv([updated]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('minedu_code');
    expect(csv).toContain('Lucas');
    expect(csv.split('\n')).toHaveLength(4); // header + 3 rows
  });

  it('supports Nikki as a selectable companion with accessories', () => {
    const stu = createStudentProfile({
      nickname: 'Camila',
      grade: 2,
      companion: 'nikki',
      language: 'es',
    });
    expect(stu.companion).toBe('nikki');
    const equipped = purchaseOrEquipAccessory({ ...stu, intis: 200 }, 'crown');
    expect(equipped.accessory).toBe('crown');
  });
});
