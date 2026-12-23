import type {
  BilingualText,
  MineduCompetency,
  StudentProfile,
  ZoneId,
} from '../types/curriculum';
import { ZONES } from './taxonomy';
import { getEffectiveWeeklyGoal, getStartOfWeekMonday } from './adherence';

export type BimesterId = 1 | 2 | 3 | 4;

export interface SchoolBimester {
  id: BimesterId;
  shortLabel: BilingualText;
  title: BilingualText;
  months: BilingualText;
  focus: BilingualText;
  emoji: string;
  zoneIds: ZoneId[];
}

/**
 * Organización del año escolar peruano en 4 bimestres (marzo–diciembre).
 * Cada bimestre prioriza 4 zonas que cubren las 4 competencias del CNEB
 * (Cantidad, Regularidad, Forma y Datos) para mantener variedad todo el año.
 */
export const SCHOOL_BIMESTERS: SchoolBimester[] = [
  {
    id: 1,
    shortLabel: { es: 'Bimestre 1', en: 'Term 1' },
    title: { es: 'Cimientos y Sentido Numérico', en: 'Foundations & Number Sense' },
    months: { es: 'Mar – May', en: 'Mar – May' },
    focus: {
      es: 'Base diez, compras en soles, figuras/medidas y primeros patrones.',
      en: 'Base ten, Soles shopping, shapes/measures & early patterns.',
    },
    emoji: '🌱',
    zoneIds: ['metropolitano', 'bodega', 'pentagonito', 'inverso'],
  },
  {
    id: 2,
    shortLabel: { es: 'Bimestre 2', en: 'Term 2' },
    title: { es: 'Historias, Fracciones y Datos', en: 'Stories, Fractions & Data' },
    months: { es: 'May – Jul', en: 'May – Jul' },
    focus: {
      es: 'PAEV, fracciones/cálculo mental, gráficos y balanzas de equivalencia.',
      en: 'Word problems, fractions/mental math, charts & equivalence scales.',
    },
    emoji: '🇵🇪',
    zoneIds: ['parque', 'cocina', 'arenales', 'eureka'],
  },
  {
    id: 3,
    shortLabel: { es: 'Bimestre 3', en: 'Term 3' },
    title: { es: 'Olimpiadas y Razonamiento', en: 'Olympiad & Reasoning' },
    months: { es: 'Ago – Oct', en: 'Aug – Oct' },
    focus: {
      es: 'Compras compuestas, geometría/traslaciones, estadística y proporcionalidad.',
      en: 'Multi-step shopping, geometry/translations, statistics & proportionality.',
    },
    emoji: '🏅',
    zoneIds: ['jockey', 'funjungle', 'elpolo', 'inverso'],
  },
  {
    id: 4,
    shortLabel: { es: 'Bimestre 4', en: 'Term 4' },
    title: { es: 'Desafíos Integrados y Cierre', en: 'Integrated Year-End Quests' },
    months: { es: 'Oct – Dic', en: 'Oct – Dec' },
    focus: {
      es: 'Retos multietapa, decimales, ángulos/coordenadas, probabilidad y ecuaciones.',
      en: 'Multi-step quests, decimals, angles/coordinates, probability & equations.',
    },
    emoji: '🎓',
    zoneIds: ['larcomar', 'cocina', 'pentagonito', 'arenales', 'eureka'],
  },
];

export function getCurrentSchoolBimester(now: Date = new Date()): BimesterId {
  const month = now.getMonth() + 1; // 1..12
  if (month <= 5) return 1;
  if (month <= 7) return 2;
  if (month <= 9) return 3;
  return 4;
}

export interface WeeklyFeaturedChallenge {
  weekNumber: number;
  zoneId: ZoneId;
  competency: MineduCompetency;
  title: BilingualText;
  description: BilingualText;
  bonusIntisHint: number;
}

const WEEKLY_ROTATION: ZoneId[] = [
  'bodega',
  'inverso',
  'pentagonito',
  'arenales',
  'metropolitano',
  'eureka',
  'funjungle',
  'elpolo',
  'parque',
  'cocina',
  'jockey',
  'larcomar',
];

export function getSchoolWeekIndex(now: Date = new Date()): number {
  const monday = getStartOfWeekMonday(now);
  const yearStart = new Date(monday.getFullYear(), 0, 1);
  const diffDays = Math.floor((monday.getTime() - yearStart.getTime()) / (24 * 60 * 60 * 1000));
  return Math.max(1, Math.floor(diffDays / 7) + 1);
}

/**
 * Reto de la Semana rotativo (cambia cada lunes a lo largo de las 52 semanas del año).
 */
export function getWeeklyFeaturedChallenge(now: Date = new Date()): WeeklyFeaturedChallenge {
  const weekNumber = getSchoolWeekIndex(now);
  const zoneId = WEEKLY_ROTATION[(weekNumber - 1) % WEEKLY_ROTATION.length];
  const zone = ZONES.find((z) => z.id === zoneId) ?? ZONES[0];
  return {
    weekNumber,
    zoneId,
    competency: zone.competency,
    title: {
      es: `Reto de la Semana #${weekNumber}: ${zone.title.es}`,
      en: `Weekly Challenge #${weekNumber}: ${zone.title.en}`,
    },
    description: {
      es: 'Completa una misión en la zona destacada de esta semana para avanzar tu meta semanal y subir tu maestría.',
      en: 'Complete a quest in this week’s featured zone to advance your weekly goal and grow your zone mastery.',
    },
    bonusIntisHint: 15,
  };
}

export type ZoneMasteryTier = 'none' | 'bronze' | 'silver' | 'gold' | 'platinum';

export interface ZoneMasteryInfo {
  tier: ZoneMasteryTier;
  emoji: string;
  label: BilingualText;
  missionsCompleted: number;
  threeStarCount: number;
  nextTierLabel: BilingualText | null;
  nextTargetMissions: number | null;
  badgeClass: string;
}

export const MASTERY_TIER_META: Record<
  ZoneMasteryTier,
  { emoji: string; label: BilingualText; badgeClass: string }
> = {
  none: {
    emoji: '🧭',
    label: { es: 'Sin iniciar', en: 'Not started' },
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  bronze: {
    emoji: '🥉',
    label: { es: 'Bronce', en: 'Bronze' },
    badgeClass: 'bg-orange-100 text-orange-900 border-orange-300',
  },
  silver: {
    emoji: '🥈',
    label: { es: 'Plata', en: 'Silver' },
    badgeClass: 'bg-slate-200 text-slate-800 border-slate-300',
  },
  gold: {
    emoji: '🥇',
    label: { es: 'Oro', en: 'Gold' },
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  platinum: {
    emoji: '💎',
    label: { es: 'Platino', en: 'Platinum' },
    badgeClass: 'bg-cyan-100 text-cyan-900 border-cyan-300',
  },
};

/**
 * Maestría acumulativa por zona para motivación a lo largo de todo el año escolar:
 * - Bronce:   1+ misión
 * - Plata:    3+ misiones (o 2+ con al menos una de 3★)
 * - Oro:      6+ misiones y 2+ con 3★
 * - Platino: 10+ misiones y 5+ con 3★
 */
export function computeZoneMastery(
  profile: StudentProfile,
  zoneId: ZoneId
): ZoneMasteryInfo {
  const matches = profile.completions.filter((c) => c.zoneId === zoneId);
  const missionsCompleted = matches.length;
  const threeStarCount = matches.filter((c) => c.stars === 3).length;

  let tier: ZoneMasteryTier = 'none';
  let nextTierLabel: BilingualText | null = MASTERY_TIER_META.bronze.label;
  let nextTargetMissions: number | null = 1;

  if (missionsCompleted >= 10 && threeStarCount >= 5) {
    tier = 'platinum';
    nextTierLabel = null;
    nextTargetMissions = null;
  } else if (missionsCompleted >= 6 && threeStarCount >= 2) {
    tier = 'gold';
    nextTierLabel = MASTERY_TIER_META.platinum.label;
    nextTargetMissions = 10;
  } else if (missionsCompleted >= 3 || (missionsCompleted >= 2 && threeStarCount >= 1)) {
    tier = 'silver';
    nextTierLabel = MASTERY_TIER_META.gold.label;
    nextTargetMissions = 6;
  } else if (missionsCompleted >= 1) {
    tier = 'bronze';
    nextTierLabel = MASTERY_TIER_META.silver.label;
    nextTargetMissions = 3;
  }

  const meta = MASTERY_TIER_META[tier];
  return {
    tier,
    emoji: meta.emoji,
    label: meta.label,
    missionsCompleted,
    threeStarCount,
    nextTierLabel,
    nextTargetMissions,
    badgeClass: meta.badgeClass,
  };
}

const ZONE_COMP_MAP: Record<ZoneId, MineduCompetency> = ZONES.reduce(
  (acc, z) => {
    acc[z.id] = z.competency;
    return acc;
  },
  {} as Record<ZoneId, MineduCompetency>
);

function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface LongTermConsistencyStats {
  weeksGoalMet: number;
  hasFullBalancedWeek: boolean;
  goldOrHigherZonesCount: number;
  platinumZonesCount: number;
}

/**
 * Calcula estadísticas de constancia anual (semanas cumpliendo la meta semanal,
 * equilibrio de las 4 competencias en una misma semana y zonas en Oro/Platino).
 */
export function computeLongTermConsistency(
  profile: StudentProfile
): LongTermConsistencyStats {
  const weeklyGoal = getEffectiveWeeklyGoal(profile);
  const byWeek = new Map<string, { count: number; comps: Set<MineduCompetency> }>();

  for (const c of profile.completions) {
    const dt = new Date(c.completedAt);
    if (Number.isNaN(dt.getTime())) continue;
    const weekKey = localDateKey(getStartOfWeekMonday(dt));
    const entry = byWeek.get(weekKey) ?? { count: 0, comps: new Set<MineduCompetency>() };
    entry.count += 1;
    entry.comps.add(ZONE_COMP_MAP[c.zoneId] ?? 'cantidad');
    byWeek.set(weekKey, entry);
  }

  let weeksGoalMet = 0;
  let hasFullBalancedWeek = false;
  for (const entry of byWeek.values()) {
    if (entry.count >= weeklyGoal) weeksGoalMet += 1;
    if (entry.comps.size >= 4) hasFullBalancedWeek = true;
  }

  let goldOrHigherZonesCount = 0;
  let platinumZonesCount = 0;
  for (const z of ZONES) {
    const m = computeZoneMastery(profile, z.id);
    if (m.tier === 'gold' || m.tier === 'platinum') goldOrHigherZonesCount += 1;
    if (m.tier === 'platinum') platinumZonesCount += 1;
  }

  return {
    weeksGoalMet,
    hasFullBalancedWeek,
    goldOrHigherZonesCount,
    platinumZonesCount,
  };
}
