import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Calendar, Compass, Download, Flame, Play, ShoppingBag, Sparkles, Star, Upload, Users } from 'lucide-react';
import type { Grade, Language, StudentProfile, ZoneId } from '../types/curriculum';
import { COMPETENCY_SHORT, GRADE_LABELS, pickText, UI_TEXT, UMC_LABELS } from '../i18n/translations';
import { BADGES, COMPANIONS, ZONES } from '../curriculum/taxonomy';
import { computePersonalizedPath, RUBRIC_BANDS } from '../curriculum/competency';
import { computeStudentAdherence } from '../curriculum/adherence';
import {
  computeZoneMastery,
  getCurrentSchoolBimester,
  getWeeklyFeaturedChallenge,
  SCHOOL_BIMESTERS,
  type BimesterId,
} from '../curriculum/schoolYear';
import { COMPLEXITY_META } from '../curriculum/adaptive';
import {
  exportProfileProgress,
  getCompanionLevel,
  getCompanionPoints,
  parseImportedProfileProgress,
} from '../storage/store';
import { AvatarBadge } from './AvatarBadge';
import { ElfCharacter } from './ElfCharacter';
import {
  ELF_SPOTTED_MESSAGES,
  getActiveElfVariant,
  getDaysUntilChristmasEve,
  getElfHidingZone,
  getLocalDateKey,
  isElfSeasonActive,
  MAX_DAILY_ELF_BONUS_FINDS,
} from '../utils/seasonal';
import { playTone } from '../utils/speech';

interface LimaMapProps {
  profile: StudentProfile;
  language: Language;
  soundEnabled: boolean;
  onStartZone: (zoneId: ZoneId, startDifficulty?: 1 | 2 | 3) => void;
  onChangeGrade: (grade: Grade) => void;
  onOpenShop: () => void;
  onOpenCompanions: () => void;
  onImportProfile: (profile: StudentProfile) => void;
  onSpotElf: () => {
    earnedIntis: number;
    earnedCompanionPts: number;
    unlockedBadge: boolean;
  };
  onSwitchProfile: () => void;
}

export function LimaMap({
  profile,
  language,
  soundEnabled,
  onStartZone,
  onChangeGrade,
  onOpenShop,
  onOpenCompanions,
  onImportProfile,
  onSpotElf,
  onSwitchProfile,
}: LimaMapProps) {
  const [showBadges, setShowBadges] = useState(false);
  const [selectedBimester, setSelectedBimester] = useState<'all' | BimesterId>('all');
  const [celebrateTick, setCelebrateTick] = useState(0);
  const [progressNotice, setProgressNotice] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeCompanion = COMPANIONS.find((c) => c.id === profile.companion) || COMPANIONS[0];
  const activePoints = getCompanionPoints(profile);
  const activeLevel = getCompanionLevel(activePoints);

  const nextRecommendedStep = useMemo(() => {
    const steps = computePersonalizedPath(profile.attempts, profile.adaptiveLevel);
    return steps[0] ?? null;
  }, [profile.attempts, profile.adaptiveLevel]);
  const nextRecommendedZone = nextRecommendedStep
    ? ZONES.find((z) => z.id === nextRecommendedStep.zoneId) ?? null
    : null;

  const now = new Date();
  const currentBimester = getCurrentSchoolBimester(now);
  const weeklyFeatured = useMemo(() => getWeeklyFeaturedChallenge(now), [now.toDateString()]);
  const weeklyFeaturedZone = ZONES.find((z) => z.id === weeklyFeatured.zoneId) ?? ZONES[0];
  const weeklyAdherence = useMemo(() => computeStudentAdherence(profile, now), [profile, now.toDateString()]);
  const activeBimesterObj =
    selectedBimester === 'all'
      ? null
      : SCHOOL_BIMESTERS.find((b) => b.id === selectedBimester) ?? null;
  const visibleZones = activeBimesterObj
    ? ZONES.filter((z) => activeBimesterObj.zoneIds.includes(z.id))
    : ZONES;
  const elfSeason = isElfSeasonActive(now);
  const daysLeftForElf = getDaysUntilChristmasEve(now);
  const todayKey = getLocalDateKey(now);
  const elfFindsToday = profile.lastElfFoundDate === todayKey ? (profile.elfFindsToday ?? 0) : 0;
  const elfHidingZone = elfSeason
    ? getElfHidingZone(
        ZONES.map((z) => z.id),
        now,
        profile.elfFindsTotal ?? 0
      )
    : null;
  const activeHidingElf = getActiveElfVariant(now, profile.elfFindsTotal ?? 0);
  const visibleBadges = BADGES.filter(
    (b) => b.seasonal !== 'elf' || elfSeason || profile.badges.includes(b.id)
  );

  const handleCatchElf = () => {
    const res = onSpotElf();
    playTone(res.unlockedBadge ? 'fanfare' : 'coin', soundEnabled);
    setCelebrateTick((t) => t + 1);
    const msgIdx = (profile.elfFindsTotal ?? 0) % ELF_SPOTTED_MESSAGES.length;
    const baseMsg = pickText(ELF_SPOTTED_MESSAGES[msgIdx], language);
    if (res.earnedIntis > 0) {
      const bonusPart =
        language === 'es'
          ? ` (+${res.earnedIntis} Intis y +${res.earnedCompanionPts} pts para ${pickText(activeCompanion.name, language)}${res.unlockedBadge ? ' · 🏅 ¡Medalla desbloqueada!' : ''})`
          : ` (+${res.earnedIntis} Intis & +${res.earnedCompanionPts} pts for ${pickText(activeCompanion.name, language)}${res.unlockedBadge ? ' · 🏅 Badge unlocked!' : ''})`;
      showNotice('ok', `${baseMsg}${bonusPart}`);
    } else {
      showNotice('ok', pickText(UI_TEXT.elfFoundDailyCap, language));
    }
  };

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setProgressNotice({ type, text });
    window.setTimeout(() => {
      setProgressNotice((curr) => (curr?.text === text ? null : curr));
    }, 3500);
  };

  const handleDownloadProgress = () => {
    playTone('coin', soundEnabled);
    const json = exportProfileProgress(profile);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug = (s: string) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'aventurero';
    const a = document.createElement('a');
    a.href = url;
    a.download = `progreso-${slug(profile.nickname)}-${profile.companion}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setCelebrateTick((t) => t + 1);
    showNotice('ok', pickText(UI_TEXT.progressDownloaded, language));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseImportedProfileProgress(text);
      if (!result.ok) {
        playTone('gentle', soundEnabled);
        showNotice('err', pickText(UI_TEXT.progressLoadError, language));
        return;
      }
      playTone('fanfare', soundEnabled);
      onImportProfile(result.profile);
      setCelebrateTick((t) => t + 1);
      showNotice(
        'ok',
        `${pickText(UI_TEXT.progressLoaded, language)} (${result.profile.nickname})`
      );
    } catch {
      playTone('gentle', soundEnabled);
      showNotice('err', pickText(UI_TEXT.progressLoadError, language));
    }
  };

  const getBestStars = (zoneId: ZoneId): number => {
    const matches = profile.completions.filter(
      (c) => c.zoneId === zoneId && c.grade === profile.grade
    );
    if (matches.length === 0) return 0;
    return Math.max(...matches.map((m) => m.stars));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 pb-14">
      {/* Explorer Banner Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-amber-200 shadow-md mb-6 flex flex-col md:flex-row items-center justify-between gap-5"
      >
        <div className="flex items-center gap-4 w-full md:w-auto">
          <AvatarBadge
            companion={profile.companion}
            accessory={profile.accessory}
            size="lg"
            celebrateTrigger={celebrateTick}
            interactive
            onCelebrate={() => playTone('coin', soundEnabled)}
          />
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-sky-950 truncate">
              {language === 'es' ? `¡Hola, ${profile.nickname}!` : `Hi, ${profile.nickname}!`}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base font-semibold">
              {pickText(UI_TEXT.mapGreeting, language)}
            </p>
            {/* Active Companion Points Chip */}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => {
                  playTone('click', soundEnabled);
                  onOpenCompanions();
                }}
                title={pickText(UI_TEXT.companionModalTitle, language)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 font-extrabold text-xs transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>{pickText(activeCompanion.name, language)}</span>
                <span>·</span>
                <span>{activePoints} pts</span>
                <span className="text-emerald-700">
                  ({pickText(UI_TEXT.levelShort, language)} {activeLevel})
                </span>
              </button>
            </div>
            {/* Quick Grade Switcher (useful for home & mixed-ability practice) */}
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {([1, 2, 3, 4, 5, 6] as Grade[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    playTone('click', soundEnabled);
                    onChangeGrade(g);
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-extrabold transition cursor-pointer ${
                    profile.grade === g
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-sky-100'
                  }`}
                >
                  {language === 'es'
                    ? `${g}.°`
                    : g === 1
                      ? '1st'
                      : g === 2
                        ? '2nd'
                        : g === 3
                          ? '3rd'
                          : `${g}th`}
                </button>
              ))}
              <span className="text-xs font-bold text-slate-500 self-center ml-1">
                {pickText(GRADE_LABELS[profile.grade], language)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={() => {
              playTone('click', soundEnabled);
              onOpenCompanions();
            }}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-sm border-b-4 border-sky-300 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-sky-600" />
            {pickText(UI_TEXT.companionsButton, language)}
          </button>

          <button
            type="button"
            onClick={() => {
              playTone('click', soundEnabled);
              onOpenShop();
            }}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-extrabold text-sm border-b-4 border-amber-600 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            {pickText(UI_TEXT.shopButton, language)}
          </button>

          <button
            type="button"
            onClick={() => {
              playTone('click', soundEnabled);
              setShowBadges((v) => !v);
            }}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-purple-100 hover:bg-purple-200 text-purple-900 font-extrabold text-sm border-b-4 border-purple-300 cursor-pointer"
          >
            <Award className="w-4 h-4" />
            {pickText(UI_TEXT.badgesButton, language)} ({profile.badges.length}/{visibleBadges.length})
          </button>

          <button
            type="button"
            onClick={handleDownloadProgress}
            title={pickText(UI_TEXT.downloadProgress, language)}
            className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-sm border-b-4 border-emerald-300 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{pickText(UI_TEXT.downloadProgress, language)}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playTone('click', soundEnabled);
              fileInputRef.current?.click();
            }}
            title={pickText(UI_TEXT.loadProgress, language)}
            className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold text-sm border-b-4 border-indigo-300 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{pickText(UI_TEXT.loadProgress, language)}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              playTone('click', soundEnabled);
              onSwitchProfile();
            }}
            className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm border-b-4 border-slate-300 cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span className="sm:inline">{pickText(UI_TEXT.switchProfile, language)}</span>
          </button>
        </div>
      </motion.section>

      {elfSeason && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-3xl p-4 sm:p-5 bg-gradient-to-r from-red-600 via-rose-600 to-emerald-600 text-white border-2 border-red-200 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="bg-white/95 rounded-2xl px-2.5 py-1.5 shadow-sm shrink-0">
              <ElfCharacter variant="trio" size="md" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-lg sm:text-xl font-bold leading-tight">
                  🎄 {pickText(UI_TEXT.elfBannerTitle, language)}
                </span>
              </div>
              <p className="text-red-50 text-xs sm:text-sm font-semibold mt-0.5">
                {pickText(UI_TEXT.elfBannerSubtitle, language)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 shrink-0">
            <span className="px-3 py-1.5 rounded-full bg-white text-red-700 font-extrabold text-xs shadow-xs">
              {daysLeftForElf === 0
                ? pickText(UI_TEXT.elfLastDay, language)
                : daysLeftForElf === 1
                  ? pickText(UI_TEXT.elfOneDayLeft, language)
                  : `⏳ ${daysLeftForElf} ${pickText(UI_TEXT.elfDaysLeft, language)}`}
            </span>
            <span className="px-3 py-1.5 rounded-full bg-emerald-950/35 border border-white/25 text-white font-extrabold text-xs">
              🎁 {Math.min(elfFindsToday, MAX_DAILY_ELF_BONUS_FINDS)}/{MAX_DAILY_ELF_BONUS_FINDS}{' '}
              {language === 'es' ? 'premios hoy' : 'bonuses today'}
            </span>
          </div>
        </motion.section>
      )}

      {progressNotice && (
        <div
          className={`mb-5 px-4 py-3 rounded-2xl border-2 font-bold text-sm ${
            progressNotice.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {progressNotice.type === 'ok' ? '✓ ' : '⚠️ '}
          {progressNotice.text}
        </div>
      )}

      {/* Personalized Adaptive Route Banner */}
      {nextRecommendedStep && nextRecommendedZone && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-3xl p-4 sm:p-5 bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white border-2 border-sky-300 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        >
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-extrabold">
                <Compass className="w-3.5 h-3.5" />
                {language === 'es' ? 'Tu Ruta Personalizada' : 'Your Personalized Path'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-amber-950 text-xs font-extrabold">
                {pickText(COMPLEXITY_META[nextRecommendedStep.recommendedDifficulty].badge, language)}
              </span>
              {nextRecommendedStep.currentLevel !== 'NONE' && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/90 text-slate-900 text-xs font-extrabold">
                  {pickText(RUBRIC_BANDS[nextRecommendedStep.currentLevel].shortLabel, language)}
                </span>
              )}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold leading-snug">
              {nextRecommendedZone.emoji} {pickText(nextRecommendedZone.title, language)} ·{' '}
              <span className="text-sky-100">
                {pickText(UMC_LABELS[nextRecommendedStep.umcFocus], language)}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-sky-100 font-semibold">
              {pickText(nextRecommendedStep.reason, language)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playTone('click', soundEnabled);
              onStartZone(nextRecommendedStep.zoneId, nextRecommendedStep.recommendedDifficulty);
            }}
            className="btn-tactile shrink-0 w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-bold text-base border-b-4 border-amber-600 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-amber-950" />
            {language === 'es' ? '¡Seguir mi ruta!' : 'Follow my path!'}
          </button>
        </motion.section>
      )}

      {/* Badges Drawer */}
      {showBadges && (
        <motion.section
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white rounded-3xl p-5 border-2 border-purple-200 shadow-md mb-6"
        >
          <h2 className="font-display text-xl font-bold text-purple-950 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-600" />
            {pickText(UI_TEXT.badgesTitle, language)}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {visibleBadges.map((b) => {
              const unlocked = profile.badges.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-3 rounded-2xl border-2 text-center ${
                    unlocked
                      ? 'bg-gradient-to-b from-purple-50 to-amber-50 border-purple-300'
                      : 'bg-slate-50 border-slate-200 opacity-60 grayscale'
                  }`}
                >
                  <div className="text-3xl mb-1">{b.emoji}</div>
                  <div className="font-display font-bold text-sm text-slate-900">
                    {pickText(b.title, language)}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {unlocked
                      ? pickText(b.description, language)
                      : pickText(b.conditionText, language)}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* Weekly Goal Progress & Rotating Weekly Challenge */}
      <section className="mb-6 grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 bg-white rounded-3xl p-4 sm:p-5 border-2 border-emerald-200 shadow-sm flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              <Flame className="w-4 h-4 text-amber-500" />
              {language === 'es' ? 'Mi Meta Semanal' : 'My Weekly Goal'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
              {weeklyAdherence.missionsThisWeek}/{weeklyAdherence.weeklyGoal}{' '}
              {language === 'es' ? 'misiones' : 'quests'}
            </span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all"
              style={{
                width: `${Math.min(100, Math.max(weeklyAdherence.missionsThisWeek > 0 ? 8 : 0, weeklyAdherence.goalProgressPct))}%`,
              }}
            />
          </div>
          <p className="text-xs font-semibold text-slate-600">
            {weeklyAdherence.goalMet
              ? language === 'es'
                ? '¡Meta cumplida esta semana! Sigue explorando para subir tu maestría.'
                : 'Weekly goal complete! Keep exploring to level up your mastery.'
              : language === 'es'
                ? `Te faltan ${weeklyAdherence.weeklyGoal - weeklyAdherence.missionsThisWeek} misión(es) para cumplir tu meta de esta semana.`
                : `${weeklyAdherence.weeklyGoal - weeklyAdherence.missionsThisWeek} quest(s) left to reach your goal this week.`}
          </p>
        </div>

        <div className="md:col-span-7 bg-gradient-to-r from-amber-50 via-white to-orange-50 rounded-3xl p-4 sm:p-5 border-2 border-amber-300 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[11px] font-extrabold">
                <Calendar className="w-3 h-3" />
                {language === 'es'
                  ? `Semana #${weeklyFeatured.weekNumber}`
                  : `Week #${weeklyFeatured.weekNumber}`}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-extrabold">
                {pickText(COMPETENCY_SHORT[weeklyFeatured.competency], language)}
              </span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              {weeklyFeaturedZone.emoji} {pickText(weeklyFeatured.title, language)}
            </h3>
            <p className="text-xs text-slate-600 font-semibold">
              {pickText(weeklyFeatured.description, language)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playTone('click', soundEnabled);
              onStartZone(weeklyFeatured.zoneId);
            }}
            className="btn-tactile shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-display font-bold text-sm border-b-4 border-amber-600 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-amber-950" />
            {language === 'es' ? 'Jugar reto' : 'Play challenge'}
          </button>
        </div>
      </section>

      {/* School-Year Bimester Filter Bar */}
      <section className="mb-5 bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
            🗓 {language === 'es' ? 'Ruta del Año Escolar (4 Bimestres)' : 'School-Year Path (4 Terms)'}
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                playTone('click', soundEnabled);
                setSelectedBimester('all');
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                selectedBimester === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {language === 'es' ? `Todas (${ZONES.length})` : `All (${ZONES.length})`}
            </button>
            {SCHOOL_BIMESTERS.map((b) => {
              const isCurrent = b.id === currentBimester;
              const isActive = selectedBimester === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    playTone('click', soundEnabled);
                    setSelectedBimester(b.id);
                  }}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-xs'
                      : isCurrent
                        ? 'bg-sky-50 text-sky-900 border border-sky-300 hover:bg-sky-100'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{b.emoji}</span>
                  <span>{pickText(b.shortLabel, language)}</span>
                  {isCurrent && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        isActive ? 'bg-white/25 text-white' : 'bg-sky-200 text-sky-900'
                      }`}
                    >
                      {language === 'es' ? 'Actual' : 'Now'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        {activeBimesterObj && (
          <div className="bg-sky-50/80 border border-sky-200 rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-bold text-sky-950">
              {activeBimesterObj.emoji} {pickText(activeBimesterObj.shortLabel, language)} (
              {pickText(activeBimesterObj.months, language)}):{' '}
              <span className="text-sky-800">{pickText(activeBimesterObj.title, language)}</span>
            </div>
            <span className="text-slate-600 font-semibold">
              {pickText(activeBimesterObj.focus, language)}
            </span>
          </div>
        )}
      </section>

      {/* Iconic Lima Zones Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleZones.map((zone, idx) => {
          const stars = getBestStars(zone.id);
          const mastery = computeZoneMastery(profile, zone.id);
          const diffLevel = profile.adaptiveLevel[zone.id] || 1;
          const isElfHere = elfSeason && elfHidingZone === zone.id;
          return (
            <motion.div
              key={zone.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className={`bg-white rounded-3xl overflow-hidden border-2 ${
                isElfHere ? 'border-red-400 ring-2 ring-red-200' : zone.borderColor
              } shadow-lg flex flex-col justify-between relative`}
            >
              <div>
                <div className={`bg-gradient-to-r ${zone.gradient} p-5 text-white relative`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span className="inline-block text-xs font-extrabold uppercase tracking-wider bg-black/15 px-2.5 py-0.5 rounded-full">
                          {pickText(zone.locationTag, language)}
                        </span>
                        <span className="inline-block text-[11px] font-extrabold bg-white/25 px-2.5 py-0.5 rounded-full">
                          {pickText(COMPETENCY_SHORT[zone.competency], language)}
                        </span>
                      </div>
                      <h2 className="font-display text-2xl font-bold leading-tight">
                        {pickText(zone.title, language)}
                      </h2>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isElfHere && (
                        <button
                          type="button"
                          onClick={handleCatchElf}
                          title={pickText(UI_TEXT.elfPeekTooltip, language)}
                          aria-label={pickText(UI_TEXT.elfPeekTooltip, language)}
                          className="btn-tactile relative bg-white/95 hover:bg-amber-50 rounded-2xl p-1 border-2 border-red-400 shadow-md cursor-pointer"
                        >
                          <ElfCharacter variant={activeHidingElf} size="sm" peeking />
                          <span className="absolute -top-2 -right-2 text-xs bg-red-600 text-white font-extrabold px-1.5 py-0.5 rounded-full shadow-xs">
                            !
                          </span>
                        </button>
                      )}
                      <span className="text-5xl drop-shadow-sm select-none" aria-hidden="true">
                        {zone.emoji}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <p className="text-slate-600 font-semibold text-sm sm:text-base">
                    {pickText(zone.subtitle, language)}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className={`text-xs font-extrabold px-3 py-1 rounded-full ${zone.badgeBg}`}>
                      📚 {pickText(zone.gradeTopics[profile.grade], language)}
                    </span>
                    <span
                      title={
                        language === 'es'
                          ? 'Complejidad adaptativa actual: sube o baja según tus respuestas'
                          : 'Current adaptive complexity: adjusts automatically based on your answers'
                      }
                      className={`text-xs font-extrabold px-2.5 py-1 rounded-full border ${COMPLEXITY_META[diffLevel].bgClass} ${COMPLEXITY_META[diffLevel].textClass} ${COMPLEXITY_META[diffLevel].borderClass}`}
                    >
                      🎯{' '}
                      {language === 'es'
                        ? `Dificultad: ${COMPLEXITY_META[diffLevel].short.es} (${diffLevel}/3)`
                        : `Difficulty: ${COMPLEXITY_META[diffLevel].short.en} (${diffLevel}/3)`}
                    </span>
                    <span
                      title={
                        mastery.nextTierLabel && mastery.nextTargetMissions
                          ? language === 'es'
                            ? `${mastery.missionsCompleted}/${mastery.nextTargetMissions} misiones hacia ${mastery.nextTierLabel.es}`
                            : `${mastery.missionsCompleted}/${mastery.nextTargetMissions} quests toward ${mastery.nextTierLabel.en}`
                          : language === 'es'
                            ? '¡Maestría máxima alcanzada!'
                            : 'Maximum mastery reached!'
                      }
                      className={`text-xs font-extrabold px-2.5 py-1 rounded-full border ${mastery.badgeClass}`}
                    >
                      {mastery.emoji} {pickText(mastery.label, language)}
                      {mastery.missionsCompleted > 0 && mastery.nextTargetMissions
                        ? ` (${mastery.missionsCompleted}/${mastery.nextTargetMissions})`
                        : mastery.missionsCompleted > 0
                          ? ` (${mastery.missionsCompleted})`
                          : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-1 flex items-center justify-between gap-3">
                {/* Stars earned (best historical score for current grade) */}
                <div
                  className="flex flex-col gap-0.5"
                  title={
                    language === 'es'
                      ? 'Mejor calificación de estrellas lograda en esta zona'
                      : 'Best star rating earned in this zone'
                  }
                >
                  <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">
                    {language === 'es' ? 'Mejor marca' : 'Best score'}
                  </span>
                  <div className="flex items-center gap-1" aria-label={`${stars} / 3 stars`}>
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-6 h-6 ${
                          s <= stars
                            ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                            : 'text-slate-200 fill-slate-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playTone('click', soundEnabled);
                    onStartZone(zone.id);
                  }}
                  className="btn-tactile inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-base border-b-4 border-sky-700 shadow-sm cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  {pickText(UI_TEXT.playMission, language)}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
