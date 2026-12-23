import type {
  AccessoryId,
  AttemptRecord,
  CompanionId,
  CompanionPointsMap,
  Grade,
  Language,
  MineduCapacity,
  MissionCompletion,
  StudentProfile,
  UmcFocusArea,
  ZoneId,
} from '../types/curriculum';
import { SHOP_ITEMS } from '../curriculum/taxonomy';
import { computeLongTermConsistency } from '../curriculum/schoolYear';
import {
  ELF_FIND_BONUS_COMPANION_PTS,
  ELF_FIND_BONUS_INTIS,
  getLocalDateKey,
  MAX_DAILY_ELF_BONUS_FINDS,
} from '../utils/seasonal';

/**
 * Namespace aislado para GitHub Pages (evita colisiones en localStorage bajo <usuario>.github.io)
 */
export const STORAGE_PREFIX = 'lima_math_pilot_v1';
export const PROFILES_KEY = `${STORAGE_PREFIX}:profiles`;
export const ACTIVE_PROFILE_KEY = `${STORAGE_PREFIX}:active_profile_id`;
export const SETTINGS_KEY = `${STORAGE_PREFIX}:settings`;

export interface AppSettings {
  language: Language;
  soundEnabled: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  language: 'es',
  soundEnabled: true,
};

function safeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadSettings(): AppSettings {
  const ls = safeStorage();
  if (!ls) return DEFAULT_SETTINGS;
  try {
    const raw = ls.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  const ls = safeStorage();
  if (!ls) return;
  ls.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function createInitialCompanionPoints(): CompanionPointsMap {
  return {
    nikki: 0,
    mini: 0,
    penguin: 0,
    fox: 0,
    llama: 0,
    bear: 0,
  };
}

export function normalizeCompanionPoints(
  points?: Partial<Record<CompanionId, number>>
): CompanionPointsMap {
  const base = createInitialCompanionPoints();
  if (!points) return base;
  return {
    nikki: Math.max(0, Number(points.nikki) || 0),
    mini: Math.max(0, Number(points.mini) || 0),
    penguin: Math.max(0, Number(points.penguin) || 0),
    fox: Math.max(0, Number(points.fox) || 0),
    llama: Math.max(0, Number(points.llama) || 0),
    bear: Math.max(0, Number(points.bear) || 0),
  };
}

export function getCompanionPoints(
  profile: StudentProfile,
  companionId: CompanionId = profile.companion
): number {
  return profile.companionPoints?.[companionId] ?? 0;
}

export function getCompanionLevel(points: number): number {
  return Math.floor(Math.max(0, points) / 50) + 1;
}

export function calculateAttemptPoints(record: Pick<AttemptRecord, 'correctOnFirstTry'>): number {
  return record.correctOnFirstTry ? 15 : 10;
}

export function awardCompanionPoints(
  profile: StudentProfile,
  points: number,
  companionId: CompanionId = profile.companion
): StudentProfile {
  if (points <= 0) return profile;
  const currentMap = normalizeCompanionPoints(profile.companionPoints);
  return {
    ...profile,
    companionPoints: {
      ...currentMap,
      [companionId]: currentMap[companionId] + points,
    },
  };
}

export function changeProfileCompanion(
  profile: StudentProfile,
  companionId: CompanionId
): StudentProfile {
  return {
    ...profile,
    companion: companionId,
    companionPoints: normalizeCompanionPoints(profile.companionPoints),
  };
}

export function updateProfileWeeklyGoal(
  profile: StudentProfile,
  goal: number
): StudentProfile {
  const clamped = Math.max(1, Math.min(14, Math.round(Number(goal) || 1)));
  return {
    ...profile,
    weeklyMissionGoal: clamped,
  };
}

const VALID_COMPANIONS: CompanionId[] = ['nikki', 'mini', 'penguin', 'fox', 'llama', 'bear'];
const VALID_ACCESSORIES: AccessoryId[] = [
  'none',
  'chullo',
  'sunglasses',
  'cape',
  'crown',
  'scarf',
  'backpack',
  'elf_hat',
  'escarapela',
  'poncho',
  'laurel',
  'star_glasses',
  'grad_cap',
];
export const VALID_ZONES: ZoneId[] = [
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

export const PROGRESS_EXPORT_FORMAT = 'aventura-numerica-lima-progress';

export function createInitialAdaptiveLevel(): Record<ZoneId, 1 | 2 | 3> {
  return {
    bodega: 1,
    metropolitano: 1,
    parque: 1,
    cocina: 1,
    arenales: 1,
    jockey: 1,
    larcomar: 1,
    pentagonito: 1,
    elpolo: 1,
    inverso: 1,
    funjungle: 1,
    eureka: 1,
  };
}

export function normalizeAdaptiveLevel(
  levels?: Partial<Record<ZoneId, number>>
): Record<ZoneId, 1 | 2 | 3> {
  const base = createInitialAdaptiveLevel();
  if (!levels) return base;
  for (const z of VALID_ZONES) {
    const val = Number(levels[z]);
    if (val === 1 || val === 2 || val === 3) {
      base[z] = val;
    }
  }
  return base;
}

export function normalizeProfile(raw: Partial<StudentProfile>): StudentProfile {
  const grade = (raw.grade === 1 ||
  raw.grade === 2 ||
  raw.grade === 3 ||
  raw.grade === 4 ||
  raw.grade === 5 ||
  raw.grade === 6
    ? raw.grade
    : 3) as Grade;
  const companion = VALID_COMPANIONS.includes(raw.companion as CompanionId)
    ? (raw.companion as CompanionId)
    : 'nikki';
  const unlockedRaw = Array.isArray(raw.unlockedAccessories) ? raw.unlockedAccessories : ['none'];
  const unlockedSet = new Set<AccessoryId>(['none']);
  for (const acc of unlockedRaw) {
    const accId = acc as AccessoryId;
    if (VALID_ACCESSORIES.includes(accId)) unlockedSet.add(accId);
  }
  const accessory =
    VALID_ACCESSORIES.includes(raw.accessory as AccessoryId) &&
    unlockedSet.has(raw.accessory as AccessoryId)
      ? (raw.accessory as AccessoryId)
      : 'none';
  const language: Language = raw.language === 'en' ? 'en' : 'es';

  return {
    id:
      typeof raw.id === 'string' && raw.id.trim().length > 0
        ? raw.id.trim()
        : `stu-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    nickname:
      typeof raw.nickname === 'string' && raw.nickname.trim().length > 0
        ? raw.nickname.trim().slice(0, 20)
        : 'Explorador',
    grade,
    companion,
    companionPoints: normalizeCompanionPoints(raw.companionPoints),
    accessory,
    unlockedAccessories: Array.from(unlockedSet),
    language,
    intis: Math.max(0, Math.floor(Number(raw.intis) || 0)),
    streak: Math.max(0, Math.floor(Number(raw.streak) || 0)),
    lastPlayedDate: typeof raw.lastPlayedDate === 'string' ? raw.lastPlayedDate : null,
    adaptiveLevel: normalizeAdaptiveLevel(raw.adaptiveLevel),
    completions: Array.isArray(raw.completions) ? raw.completions : [],
    attempts: Array.isArray(raw.attempts) ? raw.attempts : [],
    badges: Array.isArray(raw.badges) ? raw.badges.filter((b): b is string => typeof b === 'string') : [],
    elfFindsTotal: Math.max(0, Math.floor(Number(raw.elfFindsTotal) || 0)),
    elfFindsToday: Math.max(0, Math.floor(Number(raw.elfFindsToday) || 0)),
    lastElfFoundDate: typeof raw.lastElfFoundDate === 'string' ? raw.lastElfFoundDate : null,
    weeklyMissionGoal:
      typeof raw.weeklyMissionGoal === 'number' &&
      Number.isFinite(raw.weeklyMissionGoal) &&
      raw.weeklyMissionGoal >= 1 &&
      raw.weeklyMissionGoal <= 14
        ? Math.round(raw.weeklyMissionGoal)
        : undefined,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  };
}

export function loadProfiles(): StudentProfile[] {
  const ls = safeStorage();
  if (!ls) return [];
  try {
    const raw = ls.getItem(PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((p: Partial<StudentProfile>) => normalizeProfile(p));
  } catch {
    return [];
  }
}

export function saveProfiles(profiles: StudentProfile[]): void {
  const ls = safeStorage();
  if (!ls) return;
  ls.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

export function loadActiveProfileId(): string | null {
  const ls = safeStorage();
  if (!ls) return null;
  return ls.getItem(ACTIVE_PROFILE_KEY);
}

export function saveActiveProfileId(id: string | null): void {
  const ls = safeStorage();
  if (!ls) return;
  if (id) {
    ls.setItem(ACTIVE_PROFILE_KEY, id);
  } else {
    ls.removeItem(ACTIVE_PROFILE_KEY);
  }
}

export function createStudentProfile(params: {
  nickname: string;
  grade: Grade;
  companion: CompanionId;
  language: Language;
}): StudentProfile {
  return {
    id: `stu-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    nickname: params.nickname.trim().slice(0, 20) || 'Explorador',
    grade: params.grade,
    companion: params.companion,
    companionPoints: createInitialCompanionPoints(),
    accessory: 'none',
    unlockedAccessories: ['none'],
    language: params.language,
    intis: 20, // Bienvenida con 20 Intis
    streak: 0,
    lastPlayedDate: null,
    adaptiveLevel: createInitialAdaptiveLevel(),
    completions: [],
    attempts: [],
    badges: [],
    elfFindsTotal: 0,
    elfFindsToday: 0,
    lastElfFoundDate: null,
    createdAt: new Date().toISOString(),
  };
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function evaluateBadges(profile: StudentProfile): string[] {
  const set = new Set<string>(profile.badges);

  if (profile.completions.length >= 1) {
    set.add('first_mission');
  }

  const hasThreeStars = (zone: ZoneId) =>
    profile.completions.some((c) => c.zoneId === zone && c.stars === 3);

  if (hasThreeStars('bodega')) set.add('bodega_master');
  if (hasThreeStars('metropolitano')) set.add('base10_master');
  if (hasThreeStars('parque')) set.add('paev_detective');
  if (hasThreeStars('cocina')) set.add('kitchen_chef');
  if (hasThreeStars('arenales')) set.add('arenales_pro');
  if (hasThreeStars('jockey')) set.add('jockey_star');
  if (hasThreeStars('larcomar')) set.add('larcomar_wave');
  if (hasThreeStars('pentagonito')) set.add('pentagonito_runner');
  if (hasThreeStars('elpolo')) set.add('elpolo_shopper');
  if (hasThreeStars('inverso')) set.add('inverso_champ');
  if (hasThreeStars('funjungle')) set.add('funjungle_jumper');
  if (hasThreeStars('eureka')) set.add('eureka_genius');
  if ((profile.elfFindsTotal ?? 0) >= 1) set.add('elf_scout');

  const langsUsed = new Set(profile.attempts.map((a) => a.language));
  if (langsUsed.has('es') && langsUsed.has('en')) {
    set.add('bilingual_hero');
  }

  const zonesCompleted = new Set(
    profile.completions.filter((c) => c.grade === profile.grade).map((c) => c.zoneId)
  );
  if (zonesCompleted.size >= 4) {
    set.add('lima_tour');
  }

  // Medallas de constancia anual y maestría por zona
  const longTerm = computeLongTermConsistency(profile);
  if (longTerm.weeksGoalMet >= 1) set.add('weekly_streak_1');
  if (longTerm.weeksGoalMet >= 4) set.add('weekly_streak_4');
  if (longTerm.weeksGoalMet >= 12) set.add('weekly_streak_12');
  if (longTerm.weeksGoalMet >= 24) set.add('weekly_streak_24');
  if (longTerm.goldOrHigherZonesCount >= 1) set.add('zone_master_gold');
  if (longTerm.hasFullBalancedWeek) set.add('competency_balanced');

  return Array.from(set);
}

export function applyMissionResult(
  profile: StudentProfile,
  zoneId: ZoneId,
  newAttempts: AttemptRecord[],
  language: Language,
  finalAdaptiveLevel?: 1 | 2 | 3
): { updated: StudentProfile; stars: 1 | 2 | 3; earnedIntis: number; newBadges: string[] } {
  const total = Math.max(1, newAttempts.length);
  const firstTryCount = newAttempts.filter((a) => a.correctOnFirstTry).length;
  const totalHints = newAttempts.reduce((acc, a) => acc + a.hintsUsed, 0);
  const firstTryRatio = firstTryCount / total;
  const maxHintsFor3Stars = Math.max(1, Math.floor(total * 0.25));

  let stars: 1 | 2 | 3 = 1;
  if (firstTryRatio >= 0.8 && totalHints <= maxHintsFor3Stars) {
    stars = 3;
  } else if (firstTryRatio >= 0.6) {
    stars = 2;
  }

  const intisPerFirstTry = total >= 10 ? 3 : 5;
  const earnedIntis = 15 + firstTryCount * intisPerFirstTry + stars * 5;
  const today = todayKey();
  let nextStreak = profile.streak;
  if (profile.lastPlayedDate !== today) {
    nextStreak = profile.streak + 1;
  }

  // Dificultad adaptativa proporcional por zona (usa el nivel en tiempo real si la misión lo reporta)
  const currentDiff = profile.adaptiveLevel[zoneId] || 1;
  let nextDiff: 1 | 2 | 3 = currentDiff;
  if (finalAdaptiveLevel === 1 || finalAdaptiveLevel === 2 || finalAdaptiveLevel === 3) {
    nextDiff = finalAdaptiveLevel;
  } else if (firstTryRatio >= 0.8 && currentDiff < 3) {
    nextDiff = (currentDiff + 1) as 1 | 2 | 3;
  } else if (firstTryRatio <= 0.25 && currentDiff > 1) {
    nextDiff = (currentDiff - 1) as 1 | 2 | 3;
  }

  const completion: MissionCompletion = {
    zoneId,
    grade: profile.grade,
    stars,
    completedAt: new Date().toISOString(),
    language,
  };

  const draft: StudentProfile = {
    ...profile,
    intis: profile.intis + earnedIntis,
    streak: nextStreak,
    lastPlayedDate: today,
    adaptiveLevel: {
      ...profile.adaptiveLevel,
      [zoneId]: nextDiff,
    },
    completions: [...profile.completions, completion],
    attempts: [...profile.attempts, ...newAttempts],
  };

  const evaluatedBadges = evaluateBadges(draft);
  const newBadges = evaluatedBadges.filter((b) => !profile.badges.includes(b));

  return {
    updated: { ...draft, badges: evaluatedBadges },
    stars,
    earnedIntis,
    newBadges,
  };
}

export function saveSatisfactionOnLatestCompletion(
  profile: StudentProfile,
  rating: number
): StudentProfile {
  if (profile.completions.length === 0) return profile;
  const completions = [...profile.completions];
  completions[completions.length - 1] = {
    ...completions[completions.length - 1],
    satisfactionRating: rating,
  };
  return { ...profile, completions };
}

/**
 * Registra el hallazgo del Duende Travieso en el mapa (temporada Elf on the Shelf).
 * Entrega Intis y puntos de compañero en los primeros 3 hallazgos del día y desbloquea la medalla elf_scout.
 */
export function recordElfFound(
  profile: StudentProfile,
  now: Date = new Date()
): {
  updated: StudentProfile;
  earnedIntis: number;
  earnedCompanionPts: number;
  unlockedBadge: boolean;
} {
  const today = getLocalDateKey(now);
  const prevTodayCount = profile.lastElfFoundDate === today ? (profile.elfFindsToday ?? 0) : 0;
  const nextTodayCount = prevTodayCount + 1;
  const grantReward = prevTodayCount < MAX_DAILY_ELF_BONUS_FINDS;
  const earnedIntis = grantReward ? ELF_FIND_BONUS_INTIS : 0;
  const earnedCompanionPts = grantReward ? ELF_FIND_BONUS_COMPANION_PTS : 0;

  let draft: StudentProfile = {
    ...profile,
    intis: profile.intis + earnedIntis,
    elfFindsTotal: (profile.elfFindsTotal ?? 0) + 1,
    elfFindsToday: nextTodayCount,
    lastElfFoundDate: today,
  };

  if (earnedCompanionPts > 0) {
    draft = awardCompanionPoints(draft, earnedCompanionPts, draft.companion);
  }

  const nextBadges = evaluateBadges(draft);
  const unlockedBadge = !profile.badges.includes('elf_scout') && nextBadges.includes('elf_scout');

  return {
    updated: { ...draft, badges: nextBadges },
    earnedIntis,
    earnedCompanionPts,
    unlockedBadge,
  };
}

export function purchaseOrEquipAccessory(
  profile: StudentProfile,
  accessoryId: AccessoryId
): StudentProfile {
  if (profile.unlockedAccessories.includes(accessoryId)) {
    return { ...profile, accessory: accessoryId };
  }
  const item = SHOP_ITEMS.find((i) => i.id === accessoryId);
  if (!item || profile.intis < item.price) return profile;
  return {
    ...profile,
    intis: profile.intis - item.price,
    unlockedAccessories: [...profile.unlockedAccessories, accessoryId],
    accessory: accessoryId,
  };
}

export interface PilotMetricsSummary {
  totalAttempts: number;
  firstTryRate: number; // 0..100
  avgDurationSec: number;
  avgSatisfaction: number | null;
  languageCounts: { es: number; en: number };
  byCapacity: Record<MineduCapacity, { total: number; firstTry: number; rate: number }>;
  byUmcFocus: Record<UmcFocusArea, { total: number; firstTry: number; rate: number; needsAttention: boolean }>;
}

export function computePilotMetrics(profiles: StudentProfile[]): PilotMetricsSummary {
  const allAttempts = profiles.flatMap((p) => p.attempts);
  const allCompletions = profiles.flatMap((p) => p.completions);
  const totalAttempts = allAttempts.length;
  const firstTryTotal = allAttempts.filter((a) => a.correctOnFirstTry).length;
  const firstTryRate = totalAttempts > 0 ? Math.round((firstTryTotal / totalAttempts) * 100) : 0;

  const avgDurationSec =
    totalAttempts > 0
      ? Number(
          (
            allAttempts.reduce((acc, a) => acc + a.durationMs, 0) /
            totalAttempts /
            1000
          ).toFixed(1)
        )
      : 0;

  const ratings = allCompletions
    .map((c) => c.satisfactionRating)
    .filter((r): r is number => typeof r === 'number');
  const avgSatisfaction =
    ratings.length > 0
      ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1))
      : null;

  const languageCounts = {
    es: allAttempts.filter((a) => a.language === 'es').length,
    en: allAttempts.filter((a) => a.language === 'en').length,
  };

  const capacities: MineduCapacity[] = ['traduce', 'comunica', 'estrategias', 'argumenta'];
  const byCapacity = {} as PilotMetricsSummary['byCapacity'];
  for (const cap of capacities) {
    const subset = allAttempts.filter((a) => a.capacity === cap);
    const ok = subset.filter((a) => a.correctOnFirstTry).length;
    byCapacity[cap] = {
      total: subset.length,
      firstTry: ok,
      rate: subset.length > 0 ? Math.round((ok / subset.length) * 100) : 0,
    };
  }

  const umcAreas: UmcFocusArea[] = ['valor_posicional', 'canje', 'paev', 'fracciones_decimales'];
  const byUmcFocus = {} as PilotMetricsSummary['byUmcFocus'];
  for (const area of umcAreas) {
    const subset = allAttempts.filter((a) => a.umcFocus === area);
    const ok = subset.filter((a) => a.correctOnFirstTry).length;
    const rate = subset.length > 0 ? Math.round((ok / subset.length) * 100) : 0;
    byUmcFocus[area] = {
      total: subset.length,
      firstTry: ok,
      rate,
      needsAttention: subset.length >= 2 && rate < 65,
    };
  }

  return {
    totalAttempts,
    firstTryRate,
    avgDurationSec,
    avgSatisfaction,
    languageCounts,
    byCapacity,
    byUmcFocus,
  };
}

/**
 * Genera CSV compatible con Excel (con BOM UTF-8) para el equipo evaluador del piloto.
 */
export function exportProfilesToCsv(profiles: StudentProfile[]): string {
  const headers = [
    'profile_id',
    'nickname',
    'grade',
    'timestamp',
    'zone_id',
    'engine',
    'language',
    'minedu_competency',
    'minedu_capacity',
    'umc_focus',
    'minedu_code',
    'difficulty',
    'correct_first_try',
    'attempts',
    'hints_used',
    'duration_ms',
  ];

  const escapeCsv = (val: string | number | boolean): string => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows: string[] = [headers.join(',')];
  for (const p of profiles) {
    for (const a of p.attempts) {
      rows.push(
        [
          p.id,
          p.nickname,
          a.grade,
          a.timestamp,
          a.zoneId,
          a.engine,
          a.language,
          a.competency ?? 'cantidad',
          a.capacity,
          a.umcFocus,
          a.mineduCode,
          a.difficulty,
          a.correctOnFirstTry ? '1' : '0',
          a.attempts,
          a.hintsUsed,
          a.durationMs,
        ]
          .map(escapeCsv)
          .join(',')
      );
    }
  }
  return `\uFEFF${rows.join('\n')}`;
}

export interface ProgressBackupEnvelope {
  format: typeof PROGRESS_EXPORT_FORMAT;
  version: 1;
  exportedAt: string;
  profile: StudentProfile;
}

/**
 * Exporta el progreso completo del aventurero y sus compañeros en formato JSON portátil.
 */
export function exportProfileProgress(profile: StudentProfile): string {
  const envelope: ProgressBackupEnvelope = {
    format: PROGRESS_EXPORT_FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: normalizeProfile(profile),
  };
  return JSON.stringify(envelope, null, 2);
}

/**
 * Valida y normaliza un archivo JSON de progreso descargado previamente.
 */
export function parseImportedProfileProgress(
  jsonText: string
): { ok: true; profile: StudentProfile } | { ok: false; error: 'invalid_json' | 'invalid_format' } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'invalid_json' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'invalid_format' };
  }

  const record = parsed as Record<string, unknown>;
  const candidate =
    record.format === PROGRESS_EXPORT_FORMAT && record.profile && typeof record.profile === 'object'
      ? (record.profile as Partial<StudentProfile>)
      : typeof record.nickname === 'string' && typeof record.grade === 'number'
        ? (record as Partial<StudentProfile>)
        : null;

  if (!candidate || typeof candidate.nickname !== 'string' || !candidate.nickname.trim()) {
    return { ok: false, error: 'invalid_format' };
  }

  return {
    ok: true,
    profile: normalizeProfile(candidate),
  };
}

/**
 * Inserta o actualiza el perfil importado en la lista local sin duplicar IDs.
 */
export function upsertImportedProfile(
  profiles: StudentProfile[],
  imported: StudentProfile
): StudentProfile[] {
  const exists = profiles.some((p) => p.id === imported.id);
  if (exists) {
    return profiles.map((p) => (p.id === imported.id ? imported : p));
  }
  return [...profiles, imported];
}
