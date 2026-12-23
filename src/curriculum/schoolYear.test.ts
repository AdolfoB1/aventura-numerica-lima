import { describe, expect, it } from 'vitest';
import { createStudentProfile, evaluateBadges } from '../storage/store';
import type { MissionCompletion, StudentProfile } from '../types/curriculum';
import { generateMission } from './generators';
import {
  computeLongTermConsistency,
  computeZoneMastery,
  getCurrentSchoolBimester,
  getWeeklyFeaturedChallenge,
  SCHOOL_BIMESTERS,
} from './schoolYear';

function makeCompletion(
  zoneId: MissionCompletion['zoneId'],
  completedAt: string,
  stars: 1 | 2 | 3 = 3
): MissionCompletion {
  return {
    zoneId,
    grade: 4,
    stars,
    completedAt,
    language: 'es',
  };
}

function makeProfile(completions: MissionCompletion[], weeklyMissionGoal?: number): StudentProfile {
  return {
    ...createStudentProfile({
      nickname: 'Camila',
      grade: 4,
      companion: 'llama',
      language: 'es',
    }),
    completions,
    weeklyMissionGoal,
  };
}

describe('school-year progression, bimesters, mastery & 8/10 competency generators', () => {
  it('maps months to Peruvian school-year bimesters and covers all 4 competencies per bimester', () => {
    expect(getCurrentSchoolBimester(new Date(2026, 2, 15))).toBe(1); // Mar
    expect(getCurrentSchoolBimester(new Date(2026, 5, 10))).toBe(2); // Jun
    expect(getCurrentSchoolBimester(new Date(2026, 7, 20))).toBe(3); // Aug
    expect(getCurrentSchoolBimester(new Date(2026, 10, 5))).toBe(4); // Nov
    expect(SCHOOL_BIMESTERS).toHaveLength(4);
  });

  it('rotates weekly featured challenge deterministically across weeks', () => {
    const w1 = getWeeklyFeaturedChallenge(new Date(2026, 2, 2)); // Mon Mar 2
    const w2 = getWeeklyFeaturedChallenge(new Date(2026, 2, 9)); // Mon Mar 9
    expect(w1.weekNumber).not.toBe(w2.weekNumber);
    expect(w1.zoneId).not.toBe(w2.zoneId);
  });

  it('computes Bronze -> Silver -> Gold -> Platinum zone mastery tiers', () => {
    const empty = makeProfile([]);
    expect(computeZoneMastery(empty, 'pentagonito').tier).toBe('none');

    const bronze = makeProfile([makeCompletion('pentagonito', '2026-04-01T15:00:00Z', 2)]);
    expect(computeZoneMastery(bronze, 'pentagonito').tier).toBe('bronze');

    const silver = makeProfile([
      makeCompletion('pentagonito', '2026-04-01T15:00:00Z', 2),
      makeCompletion('pentagonito', '2026-04-02T15:00:00Z', 3),
    ]);
    expect(computeZoneMastery(silver, 'pentagonito').tier).toBe('silver');

    const gold = makeProfile(
      Array.from({ length: 6 }, (_, i) =>
        makeCompletion('pentagonito', `2026-04-0${i + 1}T15:00:00Z`, i < 2 ? 3 : 2)
      )
    );
    expect(computeZoneMastery(gold, 'pentagonito').tier).toBe('gold');

    const platinum = makeProfile(
      Array.from({ length: 10 }, (_, i) =>
        makeCompletion('pentagonito', `2026-04-${String(i + 1).padStart(2, '0')}T15:00:00Z`, i < 5 ? 3 : 2)
      )
    );
    expect(computeZoneMastery(platinum, 'pentagonito').tier).toBe('platinum');
  });

  it('tracks multi-week goal consistency and unlocks long-term badges', () => {
    // 4 consecutive weeks meeting weeklyGoal=4, including one week covering all 4 CNEB competencies
    const completions: MissionCompletion[] = [
      // Week 1 (Mon Apr 6) - all 4 competencies
      makeCompletion('bodega', '2026-04-06T16:00:00Z', 3),
      makeCompletion('inverso', '2026-04-07T16:00:00Z', 3),
      makeCompletion('pentagonito', '2026-04-08T16:00:00Z', 3),
      makeCompletion('arenales', '2026-04-09T16:00:00Z', 3),
      // Week 2 (Mon Apr 13)
      makeCompletion('bodega', '2026-04-13T16:00:00Z', 3),
      makeCompletion('bodega', '2026-04-14T16:00:00Z', 3),
      makeCompletion('bodega', '2026-04-15T16:00:00Z', 3),
      makeCompletion('bodega', '2026-04-16T16:00:00Z', 3),
      // Week 3 (Mon Apr 20)
      makeCompletion('bodega', '2026-04-20T16:00:00Z', 3),
      makeCompletion('inverso', '2026-04-21T16:00:00Z', 3),
      makeCompletion('pentagonito', '2026-04-22T16:00:00Z', 3),
      makeCompletion('arenales', '2026-04-23T16:00:00Z', 3),
      // Week 4 (Mon Apr 27)
      makeCompletion('bodega', '2026-04-27T16:00:00Z', 3),
      makeCompletion('inverso', '2026-04-28T16:00:00Z', 3),
      makeCompletion('pentagonito', '2026-04-29T16:00:00Z', 3),
      makeCompletion('arenales', '2026-04-30T16:00:00Z', 3),
    ];
    const profile = makeProfile(completions, 4);
    const stats = computeLongTermConsistency(profile);

    expect(stats.weeksGoalMet).toBe(4);
    expect(stats.hasFullBalancedWeek).toBe(true);
    expect(stats.goldOrHigherZonesCount).toBeGreaterThanOrEqual(1); // bodega has 7 completions

    const badges = evaluateBadges(profile);
    expect(badges).toContain('weekly_streak_1');
    expect(badges).toContain('weekly_streak_4');
    expect(badges).toContain('zone_master_gold');
    expect(badges).toContain('competency_balanced');
  });

  it('generates at least 8/10 competency-native items in Forma, Datos, and Regularidad missions', () => {
    const formaMission = generateMission('pentagonito', 5, 2, 10);
    const datosMission = generateMission('arenales', 5, 2, 10);
    const regMission = generateMission('inverso', 5, 2, 10);

    expect(formaMission.filter((c) => c.engine === 'geometry_lab').length).toBeGreaterThanOrEqual(8);
    expect(datosMission.filter((c) => c.engine === 'data_lab').length).toBeGreaterThanOrEqual(8);
    expect(
      regMission.filter((c) => c.id.startsWith('reg-')).length
    ).toBeGreaterThanOrEqual(8);
  });
});
