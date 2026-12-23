import type {
  BilingualText,
  Grade,
  MineduCompetency,
  StudentProfile,
  ZoneId,
} from '../types/curriculum';
import { ZONES } from './taxonomy';
import { ALL_COMPETENCIES, getAttemptCompetency } from './competency';

export type AdherenceStatus = 'on_track' | 'at_risk' | 'inactive';

export interface WeekDaySlot {
  dayIndex: number; // 0 = Mon .. 6 = Sun
  dateKey: string; // YYYY-MM-DD (local)
  label: BilingualText;
  missionsCount: number;
  active: boolean;
  isToday: boolean;
}

export interface StudentAdherenceReport {
  profileId: string;
  weeklyGoal: number;
  defaultWeeklyGoal: number;
  isCustomGoal: boolean;
  missionsThisWeek: number;
  goalProgressPct: number; // 0..100
  goalMet: boolean;
  activeDaysThisWeek: number;
  weekDays: WeekDaySlot[];
  effectiveMinutesThisWeek: number;
  daysSinceLastActivity: number | null;
  status: AdherenceStatus;
  statusLabel: BilingualText;
  statusReason: BilingualText;
  competenciesThisWeek: Record<MineduCompetency, number>; // missions/sessions touching each competency this week
  coveredCompetenciesCount: number;
  targetCompetenciesCount: number; // 2 for Ciclo III / small goal, 3 for Ciclo IV–V
  isBalanced: boolean;
  missingCompetencies: MineduCompetency[];
}

export interface GroupAdherenceSummary {
  totalStudents: number;
  onTrackCount: number;
  atRiskCount: number;
  inactiveCount: number;
  totalMissionsThisWeek: number;
  totalWeeklyGoal: number;
  groupProgressPct: number;
  totalEffectiveMinutes: number;
  avgActiveDays: number;
  competenciesThisWeek: Record<MineduCompetency, number>;
  coveredCompetenciesCount: number;
  byProfileId: Record<string, StudentAdherenceReport>;
}

export const RECOMMENDED_ZONE_BY_COMPETENCY: Record<MineduCompetency, ZoneId> = {
  cantidad: 'bodega',
  regularidad: 'inverso',
  forma: 'pentagonito',
  datos: 'arenales',
};

const ZONE_COMPETENCY_MAP: Record<ZoneId, MineduCompetency> = ZONES.reduce(
  (acc, z) => {
    acc[z.id] = z.competency;
    return acc;
  },
  {} as Record<ZoneId, MineduCompetency>
);

const WEEKDAY_LABELS: BilingualText[] = [
  { es: 'L', en: 'M' },
  { es: 'M', en: 'T' },
  { es: 'X', en: 'W' },
  { es: 'J', en: 'T' },
  { es: 'V', en: 'F' },
  { es: 'S', en: 'S' },
  { es: 'D', en: 'S' },
];

// Cap a single attempt at 5 minutes so an idle open tab doesn't inflate active practice time
const MAX_SINGLE_ATTEMPT_MS = 5 * 60 * 1000;

/**
 * Meta semanal sugerida según el ciclo CNEB (MINEDU Primaria):
 * - Ciclo III (1.°–2.°): 3 misiones/semana (~25–30 min)
 * - Ciclo IV  (3.°–4.°): 4 misiones/semana (~40–50 min)
 * - Ciclo V   (5.°–6.°): 5 misiones/semana (~60–75 min)
 */
export function getDefaultWeeklyMissionGoal(grade: Grade): number {
  if (grade <= 2) return 3;
  if (grade <= 4) return 4;
  return 5;
}

export function getEffectiveWeeklyGoal(profile: StudentProfile): number {
  if (
    typeof profile.weeklyMissionGoal === 'number' &&
    Number.isFinite(profile.weeklyMissionGoal) &&
    profile.weeklyMissionGoal >= 1 &&
    profile.weeklyMissionGoal <= 14
  ) {
    return Math.round(profile.weeklyMissionGoal);
  }
  return getDefaultWeeklyMissionGoal(profile.grade);
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Devuelve el lunes 00:00 (hora local) de la semana calendario de `now`.
 */
export function getStartOfWeekMonday(now: Date): Date {
  const day = startOfLocalDay(now);
  const jsDay = day.getDay(); // 0=Sun, 1=Mon..6=Sat
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  day.setDate(day.getDate() + diffToMonday);
  return day;
}

function parseTimestamp(iso: string): Date | null {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseDateKeyLocal(dateKey: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export const ADHERENCE_STATUS_STYLES: Record<
  AdherenceStatus,
  { bg: string; text: string; border: string; dot: string; bar: string }
> = {
  on_track: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-900',
    border: 'border-emerald-300',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
  },
  at_risk: {
    bg: 'bg-amber-50',
    text: 'text-amber-900',
    border: 'border-amber-300',
    dot: 'bg-amber-500',
    bar: 'bg-amber-500',
  },
  inactive: {
    bg: 'bg-rose-50',
    text: 'text-rose-900',
    border: 'border-rose-300',
    dot: 'bg-rose-500',
    bar: 'bg-rose-500',
  },
};

export function computeStudentAdherence(
  profile: StudentProfile,
  now: Date = new Date()
): StudentAdherenceReport {
  const defaultWeeklyGoal = getDefaultWeeklyMissionGoal(profile.grade);
  const weeklyGoal = getEffectiveWeeklyGoal(profile);
  const isCustomGoal =
    typeof profile.weeklyMissionGoal === 'number' &&
    Math.round(profile.weeklyMissionGoal) !== defaultWeeklyGoal;

  const weekStart = getStartOfWeekMonday(now);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const todayStart = startOfLocalDay(now);
  const todayKey = toLocalDateKey(now);

  // Build 7 day slots (Mon..Sun)
  const dayMap = new Map<string, WeekDaySlot>();
  const weekDays: WeekDaySlot[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    const key = toLocalDateKey(d);
    const slot: WeekDaySlot = {
      dayIndex: i,
      dateKey: key,
      label: WEEKDAY_LABELS[i],
      missionsCount: 0,
      active: false,
      isToday: key === todayKey,
    };
    weekDays.push(slot);
    dayMap.set(key, slot);
  }

  const competenciesThisWeek: Record<MineduCompetency, number> = {
    cantidad: 0,
    regularidad: 0,
    forma: 0,
    datos: 0,
  };

  let missionsThisWeek = 0;
  let latestActivityDay: Date | null = null;

  const considerActivityDate = (d: Date) => {
    const dayOnly = startOfLocalDay(d);
    if (!latestActivityDay || dayOnly.getTime() > latestActivityDay.getTime()) {
      latestActivityDay = dayOnly;
    }
  };

  for (const c of profile.completions) {
    const dt = parseTimestamp(c.completedAt);
    if (!dt) continue;
    considerActivityDate(dt);
    if (dt >= weekStart && dt < weekEnd) {
      missionsThisWeek += 1;
      const slot = dayMap.get(toLocalDateKey(dt));
      if (slot) {
        slot.missionsCount += 1;
        slot.active = true;
      }
      const comp = ZONE_COMPETENCY_MAP[c.zoneId] ?? 'cantidad';
      competenciesThisWeek[comp] += 1;
    }
  }

  let effectiveMsThisWeek = 0;
  const attemptCompsThisWeek = new Set<MineduCompetency>();
  for (const a of profile.attempts) {
    const dt = parseTimestamp(a.timestamp);
    if (!dt) continue;
    considerActivityDate(dt);
    if (dt >= weekStart && dt < weekEnd) {
      const clampedMs = Math.max(0, Math.min(MAX_SINGLE_ATTEMPT_MS, Number(a.durationMs) || 0));
      effectiveMsThisWeek += clampedMs;
      const slot = dayMap.get(toLocalDateKey(dt));
      if (slot) slot.active = true;
      attemptCompsThisWeek.add(getAttemptCompetency(a));
    }
  }

  // Fallback to lastPlayedDate if completions/attempts were empty or legacy
  if (!latestActivityDay && profile.lastPlayedDate) {
    const parsed = parseDateKeyLocal(profile.lastPlayedDate);
    if (parsed) considerActivityDate(parsed);
  }

  // If a competency was practiced via attempts this week even without finishing the mission, count at least 1?
  // Keep competenciesThisWeek strictly representing completed missions when available,
  // and mark covered if missions > 0 OR attempts exist this week.
  const coveredCompetencies = ALL_COMPETENCIES.filter(
    (c) => competenciesThisWeek[c] > 0 || attemptCompsThisWeek.has(c)
  );
  const missingCompetencies = ALL_COMPETENCIES.filter((c) => !coveredCompetencies.includes(c));
  const targetCompetenciesCount = weeklyGoal >= 4 ? 3 : 2;
  const isBalanced = coveredCompetencies.length >= targetCompetenciesCount;

  const activeDaysThisWeek = weekDays.filter((d) => d.active).length;
  const effectiveMinutesThisWeek = Math.round(effectiveMsThisWeek / 60000);
  const goalProgressPct = Math.min(100, Math.round((missionsThisWeek / weeklyGoal) * 100));
  const goalMet = missionsThisWeek >= weeklyGoal;

  let daysSinceLastActivity: number | null = null;
  if (latestActivityDay) {
    const diffMs = todayStart.getTime() - (latestActivityDay as Date).getTime();
    daysSinceLastActivity = Math.max(0, Math.round(diffMs / (24 * 60 * 60 * 1000)));
  }

  // Day of week in 1..7 (1=Mon .. 7=Sun)
  const jsDay = now.getDay();
  const isoDayOfWeek = jsDay === 0 ? 7 : jsDay;

  let status: AdherenceStatus;
  let statusLabel: BilingualText;
  let statusReason: BilingualText;

  if (daysSinceLastActivity === null) {
    status = 'inactive';
    statusLabel = { es: 'Inactivo', en: 'Inactive' };
    statusReason = {
      es: 'Aún no registra misiones completadas.',
      en: 'No completed missions recorded yet.',
    };
  } else if (daysSinceLastActivity >= 5) {
    status = 'inactive';
    statusLabel = { es: 'Inactivo', en: 'Inactive' };
    statusReason = {
      es: `Lleva ${daysSinceLastActivity} días sin practicar.`,
      en: `${daysSinceLastActivity} days without practice.`,
    };
  } else if (goalMet) {
    status = 'on_track';
    statusLabel = { es: 'Al día', en: 'On track' };
    statusReason = {
      es: `¡Meta semanal cumplida (${missionsThisWeek}/${weeklyGoal} misiones)!`,
      en: `Weekly goal met (${missionsThisWeek}/${weeklyGoal} missions)!`,
    };
  } else if (daysSinceLastActivity >= 3) {
    status = 'at_risk';
    statusLabel = { es: 'En riesgo', en: 'At risk' };
    statusReason = {
      es: `Hace ${daysSinceLastActivity} días sin entrar. Conviene retomar hoy.`,
      en: `${daysSinceLastActivity} days since last session. Good time to resume.`,
    };
  } else if (isoDayOfWeek >= 4 && goalProgressPct < 50) {
    status = 'at_risk';
    statusLabel = { es: 'En riesgo', en: 'At risk' };
    statusReason = {
      es: `Lleva ${missionsThisWeek}/${weeklyGoal} misiones (${goalProgressPct}%) avanzada la semana.`,
      en: `${missionsThisWeek}/${weeklyGoal} missions (${goalProgressPct}%) late in the week.`,
    };
  } else {
    status = 'on_track';
    statusLabel = { es: 'Al día', en: 'On track' };
    statusReason = {
      es:
        missionsThisWeek > 0
          ? `Buen ritmo semanal (${missionsThisWeek}/${weeklyGoal} misiones).`
          : 'Actividad reciente; listo para sumar misiones esta semana.',
      en:
        missionsThisWeek > 0
          ? `Good weekly pace (${missionsThisWeek}/${weeklyGoal} missions).`
          : 'Recent activity; ready to log missions this week.',
    };
  }

  return {
    profileId: profile.id,
    weeklyGoal,
    defaultWeeklyGoal,
    isCustomGoal,
    missionsThisWeek,
    goalProgressPct,
    goalMet,
    activeDaysThisWeek,
    weekDays,
    effectiveMinutesThisWeek,
    daysSinceLastActivity,
    status,
    statusLabel,
    statusReason,
    competenciesThisWeek,
    coveredCompetenciesCount: coveredCompetencies.length,
    targetCompetenciesCount,
    isBalanced,
    missingCompetencies,
  };
}

export function computeGroupAdherenceSummary(
  profiles: StudentProfile[],
  now: Date = new Date()
): GroupAdherenceSummary {
  const byProfileId: Record<string, StudentAdherenceReport> = {};
  const competenciesThisWeek: Record<MineduCompetency, number> = {
    cantidad: 0,
    regularidad: 0,
    forma: 0,
    datos: 0,
  };

  let onTrackCount = 0;
  let atRiskCount = 0;
  let inactiveCount = 0;
  let totalMissionsThisWeek = 0;
  let totalWeeklyGoal = 0;
  let totalEffectiveMinutes = 0;
  let totalActiveDays = 0;

  for (const p of profiles) {
    const rep = computeStudentAdherence(p, now);
    byProfileId[p.id] = rep;
    if (rep.status === 'on_track') onTrackCount += 1;
    else if (rep.status === 'at_risk') atRiskCount += 1;
    else inactiveCount += 1;

    totalMissionsThisWeek += rep.missionsThisWeek;
    totalWeeklyGoal += rep.weeklyGoal;
    totalEffectiveMinutes += rep.effectiveMinutesThisWeek;
    totalActiveDays += rep.activeDaysThisWeek;

    for (const c of ALL_COMPETENCIES) {
      competenciesThisWeek[c] += rep.competenciesThisWeek[c];
    }
  }

  const groupProgressPct =
    totalWeeklyGoal > 0 ? Math.min(100, Math.round((totalMissionsThisWeek / totalWeeklyGoal) * 100)) : 0;
  const avgActiveDays =
    profiles.length > 0 ? Number((totalActiveDays / profiles.length).toFixed(1)) : 0;
  const coveredCompetenciesCount = ALL_COMPETENCIES.filter((c) => competenciesThisWeek[c] > 0).length;

  return {
    totalStudents: profiles.length,
    onTrackCount,
    atRiskCount,
    inactiveCount,
    totalMissionsThisWeek,
    totalWeeklyGoal,
    groupProgressPct,
    totalEffectiveMinutes,
    avgActiveDays,
    competenciesThisWeek,
    coveredCompetenciesCount,
    byProfileId,
  };
}
