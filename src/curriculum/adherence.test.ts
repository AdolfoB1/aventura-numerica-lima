import { describe, expect, it } from 'vitest';
import { createStudentProfile, normalizeProfile, updateProfileWeeklyGoal } from '../storage/store';
import type { AttemptRecord, MissionCompletion, StudentProfile } from '../types/curriculum';
import {
  computeGroupAdherenceSummary,
  computeStudentAdherence,
  getDefaultWeeklyMissionGoal,
  getEffectiveWeeklyGoal,
} from './adherence';

function makeProfile(overrides: Partial<StudentProfile> = {}): StudentProfile {
  const base = createStudentProfile({
    nickname: 'Mateo',
    grade: 3,
    companion: 'nikki',
    language: 'es',
  });
  return { ...base, ...overrides };
}

function makeCompletion(
  zoneId: MissionCompletion['zoneId'],
  completedAt: string,
  grade: MissionCompletion['grade'] = 3
): MissionCompletion {
  return {
    zoneId,
    grade,
    stars: 3,
    completedAt,
    language: 'es',
  };
}

function makeAttempt(
  zoneId: AttemptRecord['zoneId'],
  timestamp: string,
  durationMs: number,
  competency: AttemptRecord['competency'] = 'cantidad'
): AttemptRecord {
  return {
    id: `att-${Math.random()}`,
    timestamp,
    grade: 3,
    zoneId,
    engine: 'bodega',
    language: 'es',
    competency,
    capacity: 'traduce',
    umcFocus: 'valor_posicional',
    mineduCode: 'C4-3G-VP',
    difficulty: 1,
    correctOnFirstTry: true,
    attempts: 1,
    hintsUsed: 0,
    durationMs,
  };
}

describe('weekly adherence & competency balance', () => {
  it('assigns default weekly mission goals by CNEB cycle and respects custom goal', () => {
    expect(getDefaultWeeklyMissionGoal(1)).toBe(3);
    expect(getDefaultWeeklyMissionGoal(2)).toBe(3);
    expect(getDefaultWeeklyMissionGoal(3)).toBe(4);
    expect(getDefaultWeeklyMissionGoal(4)).toBe(4);
    expect(getDefaultWeeklyMissionGoal(5)).toBe(5);
    expect(getDefaultWeeklyMissionGoal(6)).toBe(5);

    const p = makeProfile({ grade: 3 });
    expect(getEffectiveWeeklyGoal(p)).toBe(4);

    const updated = updateProfileWeeklyGoal(p, 6);
    expect(getEffectiveWeeklyGoal(updated)).toBe(6);

    const normalized = normalizeProfile(updated);
    expect(normalized.weeklyMissionGoal).toBe(6);

    const clamped = updateProfileWeeklyGoal(p, 99);
    expect(clamped.weeklyMissionGoal).toBe(14);
  });

  it('marks a brand-new student with no activity as inactive', () => {
    // Wednesday 2026-12-23 16:00 local time
    const now = new Date(2026, 11, 23, 16, 0, 0);
    const p = makeProfile();
    const rep = computeStudentAdherence(p, now);

    expect(rep.status).toBe('inactive');
    expect(rep.daysSinceLastActivity).toBeNull();
    expect(rep.missionsThisWeek).toBe(0);
    expect(rep.activeDaysThisWeek).toBe(0);
    expect(rep.effectiveMinutesThisWeek).toBe(0);
    expect(rep.isBalanced).toBe(false);
    expect(rep.missingCompetencies).toHaveLength(4);
  });

  it('computes on_track when weekly goal is met and checks competency balance', () => {
    // Friday 2026-12-25 17:00 local time (week starts Mon 2026-12-21)
    const now = new Date(2026, 11, 25, 17, 0, 0);
    const mon = new Date(2026, 11, 21, 15, 0, 0).toISOString();
    const tue = new Date(2026, 11, 22, 15, 0, 0).toISOString();
    const thu = new Date(2026, 11, 24, 15, 0, 0).toISOString();
    const fri = new Date(2026, 11, 25, 10, 0, 0).toISOString();

    const p = makeProfile({
      grade: 3, // default goal 4, target competencies 3
      completions: [
        makeCompletion('bodega', mon), // cantidad
        makeCompletion('inverso', tue), // regularidad
        makeCompletion('pentagonito', thu), // forma
        makeCompletion('bodega', fri), // cantidad
      ],
      attempts: [
        makeAttempt('bodega', mon, 180_000, 'cantidad'), // 3 min
        makeAttempt('inverso', tue, 240_000, 'regularidad'), // 4 min
        makeAttempt('pentagonito', thu, 600_000, 'forma'), // capped at 5 min (300_000)
      ],
    });

    const rep = computeStudentAdherence(p, now);
    expect(rep.status).toBe('on_track');
    expect(rep.goalMet).toBe(true);
    expect(rep.missionsThisWeek).toBe(4);
    expect(rep.goalProgressPct).toBe(100);
    expect(rep.activeDaysThisWeek).toBe(4);
    expect(rep.effectiveMinutesThisWeek).toBe(12); // 3 + 4 + 5 (capped)
    expect(rep.daysSinceLastActivity).toBe(0);
    expect(rep.coveredCompetenciesCount).toBe(3);
    expect(rep.isBalanced).toBe(true);
    expect(rep.missingCompetencies).toEqual(['datos']);
  });

  it('marks student as at_risk after 3 days of inactivity or behind pace late in the week', () => {
    // Friday 2026-12-25 18:00 local time
    const now = new Date(2026, 11, 25, 18, 0, 0);
    // Last played Tuesday (3 days ago), only 1/4 mission
    const tue = new Date(2026, 11, 22, 16, 0, 0).toISOString();
    const p = makeProfile({
      grade: 4,
      completions: [makeCompletion('bodega', tue, 4)],
    });

    const rep = computeStudentAdherence(p, now);
    expect(rep.status).toBe('at_risk');
    expect(rep.daysSinceLastActivity).toBe(3);
    expect(rep.goalProgressPct).toBe(25);
  });

  it('marks student as inactive after 5+ days without practice', () => {
    const now = new Date(2026, 11, 25, 18, 0, 0);
    const sixDaysAgo = new Date(2026, 11, 19, 12, 0, 0).toISOString();
    const p = makeProfile({
      grade: 2,
      completions: [makeCompletion('bodega', sixDaysAgo, 2)],
    });

    const rep = computeStudentAdherence(p, now);
    expect(rep.status).toBe('inactive');
    expect(rep.daysSinceLastActivity).toBe(6);
    expect(rep.missionsThisWeek).toBe(0);
  });

  it('aggregates group adherence summary across multiple students', () => {
    const now = new Date(2026, 11, 25, 18, 0, 0);
    const fri = new Date(2026, 11, 25, 11, 0, 0).toISOString();
    const tue = new Date(2026, 11, 22, 11, 0, 0).toISOString();

    const pOnTrack = makeProfile({
      id: 's1',
      grade: 2, // goal 3
      completions: [
        makeCompletion('bodega', fri, 2),
        makeCompletion('arenales', fri, 2),
        makeCompletion('inverso', fri, 2),
      ],
    });
    const pAtRisk = makeProfile({
      id: 's2',
      grade: 4, // goal 4
      completions: [makeCompletion('bodega', tue, 4)],
    });
    const pInactive = makeProfile({
      id: 's3',
      grade: 5, // goal 5
    });

    const summary = computeGroupAdherenceSummary([pOnTrack, pAtRisk, pInactive], now);
    expect(summary.totalStudents).toBe(3);
    expect(summary.onTrackCount).toBe(1);
    expect(summary.atRiskCount).toBe(1);
    expect(summary.inactiveCount).toBe(1);
    expect(summary.totalMissionsThisWeek).toBe(4);
    expect(summary.totalWeeklyGoal).toBe(12);
    expect(summary.coveredCompetenciesCount).toBe(3);
  });
});
