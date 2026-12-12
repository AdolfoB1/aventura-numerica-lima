import { describe, expect, it } from 'vitest';
import {
  applyMissionResult,
  awardCompanionPoints,
  calculateAttemptPoints,
  changeProfileCompanion,
  computePilotMetrics,
  createStudentProfile,
  exportProfileProgress,
  exportProfilesToCsv,
  getCompanionLevel,
  getCompanionPoints,
  parseImportedProfileProgress,
  PROFILES_KEY,
  purchaseOrEquipAccessory,
  recordElfFound,
  STORAGE_PREFIX,
  upsertImportedProfile,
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
    expect(getCompanionPoints(stu, 'nikki')).toBe(0);
    const equipped = purchaseOrEquipAccessory({ ...stu, intis: 200 }, 'crown');
    expect(equipped.accessory).toBe('crown');
  });

  it('tracks companion points independently when switching companions mid-adventure', () => {
    const base = createStudentProfile({
      nickname: 'Valeria',
      grade: 3,
      companion: 'nikki',
      language: 'es',
    });

    // First-try correct awards 15 pts; retry/hinted correct awards 10 pts
    expect(calculateAttemptPoints({ correctOnFirstTry: true })).toBe(15);
    expect(calculateAttemptPoints({ correctOnFirstTry: false })).toBe(10);

    let stu = awardCompanionPoints(base, 15);
    stu = awardCompanionPoints(stu, 40);
    expect(getCompanionPoints(stu, 'nikki')).toBe(55);
    expect(getCompanionLevel(getCompanionPoints(stu, 'nikki'))).toBe(2);

    // Switch companion to mini, then llama, without losing each companion's points
    stu = changeProfileCompanion(stu, 'mini');
    expect(stu.companion).toBe('mini');
    stu = awardCompanionPoints(stu, 25);
    expect(getCompanionPoints(stu, 'mini')).toBe(25);
    expect(getCompanionPoints(stu, 'nikki')).toBe(55);

    stu = changeProfileCompanion(stu, 'llama');
    expect(stu.companion).toBe('llama');
    stu = awardCompanionPoints(stu, 10);
    expect(getCompanionPoints(stu, 'llama')).toBe(10);
    expect(getCompanionPoints(stu, 'mini')).toBe(25);
    expect(getCompanionPoints(stu, 'nikki')).toBe(55);
  });

  it('exports and imports explorer and companion progress safely and awards Arenales/Jockey badges', () => {
    let stu = createStudentProfile({
      nickname: 'Diego',
      grade: 4,
      companion: 'nikki',
      language: 'es',
    });
    stu = awardCompanionPoints(stu, 45, 'nikki');
    stu = changeProfileCompanion(stu, 'fox');
    stu = awardCompanionPoints(stu, 30, 'fox');

    const attempts = Array.from({ length: 5 }, () => mockAttempt({ zoneId: 'arenales' }));
    const resArenales = applyMissionResult(stu, 'arenales', attempts, 'es');
    expect(resArenales.updated.badges).toContain('arenales_pro');

    const attemptsJockey = Array.from({ length: 5 }, () => mockAttempt({ zoneId: 'jockey' }));
    const resJockey = applyMissionResult(resArenales.updated, 'jockey', attemptsJockey, 'es');
    expect(resJockey.updated.badges).toContain('jockey_star');

    const exportedJson = exportProfileProgress(resJockey.updated);
    const parsed = parseImportedProfileProgress(exportedJson);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.profile.nickname).toBe('Diego');
      expect(parsed.profile.companion).toBe('fox');
      expect(getCompanionPoints(parsed.profile, 'nikki')).toBe(45);
      expect(getCompanionPoints(parsed.profile, 'fox')).toBe(30);
      expect(parsed.profile.badges).toContain('arenales_pro');
      expect(parsed.profile.badges).toContain('jockey_star');

      const merged = upsertImportedProfile([stu], parsed.profile);
      expect(merged).toHaveLength(1);
      expect(merged[0].intis).toBe(resJockey.updated.intis);
    }

    expect(parseImportedProfileProgress('not json')).toEqual({ ok: false, error: 'invalid_json' });
    expect(parseImportedProfileProgress('{"hello":"world"}')).toEqual({
      ok: false,
      error: 'invalid_format',
    });
  });

  it('scales stars and adaptive difficulty proportionally for 10-challenge missions', () => {
    const stu = createStudentProfile({
      nickname: 'Renata',
      grade: 4,
      companion: 'nikki',
      language: 'es',
    });

    // 8/10 first-try with 2 hints => 3 stars & level up
    const tenGreat = Array.from({ length: 10 }, (_, idx) =>
      mockAttempt({
        engine: idx % 2 === 0 ? 'matific_lab' : 'base10',
        correctOnFirstTry: idx < 8,
        hintsUsed: idx >= 8 ? 1 : 0,
      })
    );
    const res3 = applyMissionResult(stu, 'metropolitano', tenGreat, 'es');
    expect(res3.stars).toBe(3);
    expect(res3.updated.adaptiveLevel.metropolitano).toBe(2);

    // 6/10 first-try => 2 stars, stays at level 2
    const tenMid = Array.from({ length: 10 }, (_, idx) =>
      mockAttempt({ correctOnFirstTry: idx < 6, hintsUsed: idx >= 6 ? 1 : 0 })
    );
    const res2 = applyMissionResult(res3.updated, 'metropolitano', tenMid, 'es');
    expect(res2.stars).toBe(2);
    expect(res2.updated.adaptiveLevel.metropolitano).toBe(2);

    // 2/10 first-try => 1 star, steps back down to level 1
    const tenLow = Array.from({ length: 10 }, (_, idx) =>
      mockAttempt({ correctOnFirstTry: idx < 2, hintsUsed: 1 })
    );
    const res1 = applyMissionResult(res2.updated, 'metropolitano', tenLow, 'es');
    expect(res1.stars).toBe(1);
    expect(res1.updated.adaptiveLevel.metropolitano).toBe(1);
  });

  it('awards badges for the 6 new Lima zones and handles Elf on the Shelf finds & elf_hat', () => {
    let stu = createStudentProfile({
      nickname: 'Mateo',
      grade: 3,
      companion: 'mini',
      language: 'es',
    });

    const newZoneBadges: Array<[Parameters<typeof applyMissionResult>[1], string]> = [
      ['larcomar', 'larcomar_wave'],
      ['pentagonito', 'pentagonito_runner'],
      ['elpolo', 'elpolo_shopper'],
      ['inverso', 'inverso_champ'],
      ['funjungle', 'funjungle_jumper'],
      ['eureka', 'eureka_genius'],
    ];

    for (const [zoneId, expectedBadge] of newZoneBadges) {
      const perfectAttempts = Array.from({ length: 10 }, () => mockAttempt({ zoneId }));
      const res = applyMissionResult(stu, zoneId, perfectAttempts, 'es');
      expect(res.stars).toBe(3);
      expect(res.updated.badges).toContain(expectedBadge);
      stu = res.updated;
    }

    // Spot the Mischievous Elf up to 4 times on Dec 12: first 3 award Intis/pts, 4th caps daily bonus
    const dec12 = new Date(2026, 11, 12, 14, 0, 0);
    const find1 = recordElfFound(stu, dec12);
    expect(find1.earnedIntis).toBe(10);
    expect(find1.earnedCompanionPts).toBe(10);
    expect(find1.unlockedBadge).toBe(true);
    expect(find1.updated.badges).toContain('elf_scout');

    const find2 = recordElfFound(find1.updated, dec12);
    const find3 = recordElfFound(find2.updated, dec12);
    const find4 = recordElfFound(find3.updated, dec12);
    expect(find3.earnedIntis).toBe(10);
    expect(find4.earnedIntis).toBe(0);
    expect(find4.updated.elfFindsTotal).toBe(4);

    // Purchase & equip seasonal elf_hat
    const withElfHat = purchaseOrEquipAccessory(find4.updated, 'elf_hat');
    expect(withElfHat.accessory).toBe('elf_hat');
    expect(withElfHat.unlockedAccessories).toContain('elf_hat');
  });
});
