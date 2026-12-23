import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Coins, Lightbulb, RefreshCw, RotateCcw, Sparkles, Star, TrendingDown, TrendingUp, Volume2 } from 'lucide-react';
import type {
  AttemptRecord,
  CompanionId,
  InteractionKind,
  Language,
  MathChallenge,
  StudentProfile,
  ZoneId,
} from '../types/curriculum';
import { pickText, UI_TEXT } from '../i18n/translations';
import { BADGES, COMPANIONS, ZONES } from '../curriculum/taxonomy';
import { DEFAULT_MISSION_LENGTH } from '../curriculum/generators';
import {
  advanceAdaptiveState,
  COMPLEXITY_META,
  createAdaptiveState,
  createShuffledSlotPlan,
  generateNextAdaptiveChallenge,
  getAdaptiveTransitionBanner,
  type AdaptiveMissionState,
} from '../curriculum/adaptive';
import { calculateAttemptPoints, getCompanionPoints } from '../storage/store';
import { playTone, speakText, stopSpeech } from '../utils/speech';
import { AvatarBadge } from './AvatarBadge';
import { ElfCharacter } from './ElfCharacter';
import { getActiveElfVariant } from '../utils/seasonal';
import { Base10Game } from './games/Base10Game';
import { PaevGame } from './games/PaevGame';
import { BodegaGame } from './games/BodegaGame';
import { FractionMentalGame } from './games/FractionMentalGame';
import { MatificLabGame } from './games/MatificLabGame';
import { GeometryLabGame } from './games/GeometryLabGame';
import { DataLabGame } from './games/DataLabGame';

const INTERACTION_BADGE: Record<InteractionKind, { emoji: string; text: keyof typeof UI_TEXT; style: string }> = {
  drag_drop: { emoji: '✋', text: 'interactionDragDrop', style: 'bg-amber-100 text-amber-900 border-amber-300' },
  balance: { emoji: '⚖️', text: 'interactionBalance', style: 'bg-indigo-100 text-indigo-900 border-indigo-300' },
  number_line: { emoji: '📏', text: 'interactionNumberLine', style: 'bg-sky-100 text-sky-900 border-sky-300' },
  sort_buckets: { emoji: '🧺', text: 'interactionSortBuckets', style: 'bg-purple-100 text-purple-900 border-purple-300' },
  grid_build: { emoji: '🧩', text: 'interactionGridBuild', style: 'bg-orange-100 text-orange-900 border-orange-300' },
  keypad: { emoji: '🔢', text: 'interactionKeypad', style: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  choice: { emoji: '🎯', text: 'interactionChoice', style: 'bg-slate-100 text-slate-800 border-slate-300' },
};

interface MissionRunnerProps {
  zoneId: ZoneId;
  initialDifficulty?: 1 | 2 | 3;
  profile: StudentProfile;
  language: Language;
  soundEnabled: boolean;
  onAwardCompanionPoints: (points: number, companionId: CompanionId) => void;
  onOpenCompanions: () => void;
  onCompleteMission: (
    zoneId: ZoneId,
    attempts: AttemptRecord[],
    language: Language,
    finalAdaptiveLevel?: 1 | 2 | 3
  ) => { stars: 1 | 2 | 3; earnedIntis: number; newBadges: string[] };
  onRateSatisfaction: (rating: number) => void;
  onExit: () => void;
}

const SMILEY_FACES = [
  { rating: 1, emoji: '😕', label: { es: 'Difícil', en: 'Hard' } },
  { rating: 2, emoji: '😐', label: { es: 'Regular', en: 'Okay' } },
  { rating: 3, emoji: '🙂', label: { es: 'Bien', en: 'Good' } },
  { rating: 4, emoji: '😄', label: { es: '¡Genial!', en: 'Great!' } },
  { rating: 5, emoji: '🤩', label: { es: '¡Me encantó!', en: 'Loved it!' } },
];

export function MissionRunner({
  zoneId,
  initialDifficulty,
  profile,
  language,
  soundEnabled,
  onAwardCompanionPoints,
  onOpenCompanions,
  onCompleteMission,
  onRateSatisfaction,
  onExit,
}: MissionRunnerProps) {
  const zone = useMemo(() => ZONES.find((z) => z.id === zoneId)!, [zoneId]);
  const activeCompanion = useMemo(
    () => COMPANIONS.find((c) => c.id === profile.companion) || COMPANIONS[0],
    [profile.companion]
  );
  const activeCompanionPoints = getCompanionPoints(profile);
  const totalChallenges = DEFAULT_MISSION_LENGTH;
  const startingDifficulty: 1 | 2 | 3 = initialDifficulty ?? profile.adaptiveLevel[zoneId] ?? 1;

  const initAdaptiveSession = (startDiff: 1 | 2 | 3) => {
    const slotPlan = createShuffledSlotPlan(totalChallenges);
    const elfIndices = new Set(createShuffledSlotPlan(totalChallenges).slice(0, 3));
    const seen = new Set<string>();
    const first = generateNextAdaptiveChallenge({
      zoneId,
      grade: profile.grade,
      difficulty: startDiff,
      slotIndex: slotPlan[0],
      seenSignatures: seen,
      questionIndex: 0,
      elfQuestionIndices: elfIndices,
    });
    return {
      slotPlan,
      elfIndices,
      seen,
      first,
      adaptive: createAdaptiveState(startDiff),
    };
  };

  const [missionKey, setMissionKey] = useState(1);
  const sessionRef = useRef<ReturnType<typeof initAdaptiveSession> | null>(null);
  if (!sessionRef.current) {
    sessionRef.current = initAdaptiveSession(startingDifficulty);
  }

  const [current, setCurrent] = useState<MathChallenge>(() => sessionRef.current!.first);
  const [adaptiveState, setAdaptiveState] = useState<AdaptiveMissionState>(
    () => sessionRef.current!.adaptive
  );
  const [transitionNotice, setTransitionNotice] = useState<{
    type: 'up' | 'down';
    text: string;
  } | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [attemptsForCurrent, setAttemptsForCurrent] = useState(0);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [solved, setSolved] = useState(false);
  const [lastEarnedPoints, setLastEarnedPoints] = useState<number>(0);
  const [earnedByCompanion, setEarnedByCompanion] = useState<Partial<Record<CompanionId, number>>>({});
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [records, setRecords] = useState<AttemptRecord[]>([]);
  const [summary, setSummary] = useState<{
    stars: 1 | 2 | 3;
    earnedIntis: number;
    newBadges: string[];
    startDiff: 1 | 2 | 3;
    endDiff: 1 | 2 | 3;
  } | null>(null);
  const [rated, setRated] = useState<number | null>(null);

  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    startTimeRef.current = Date.now();
    return () => stopSpeech();
  }, [currentIdx, missionKey]);

  const getSpokenText = (ch: MathChallenge): string => {
    if (ch.engine === 'paev') {
      return `${pickText(ch.story, language)} ${pickText(ch.question, language)}`;
    }
    return pickText(ch.prompt, language);
  };

  const handleReadAloud = () => {
    speakText(getSpokenText(current), language, true);
  };

  const handleRequestHint = () => {
    playTone('click', soundEnabled);
    setHintLevel((prev) => (prev === 0 ? 1 : 2));
  };

  const handleAnswerSubmit = (isCorrect: boolean) => {
    if (solved) return;
    const nextAttemptCount = attemptsForCurrent + 1;
    setAttemptsForCurrent(nextAttemptCount);

    if (isCorrect) {
      playTone('correct', soundEnabled);
      setSolved(true);
      setFeedbackMsg(pickText(current.explanation, language));

      const record: AttemptRecord = {
        id: `att-${Date.now()}-${currentIdx}`,
        timestamp: new Date().toISOString(),
        grade: profile.grade,
        zoneId,
        engine: current.engine,
        language,
        competency: current.competency ?? zone.competency ?? 'cantidad',
        capacity: current.capacity,
        umcFocus: current.umcFocus,
        mineduCode: current.mineduCode,
        difficulty: current.difficulty,
        correctOnFirstTry: nextAttemptCount === 1 && hintLevel === 0,
        attempts: nextAttemptCount,
        hintsUsed: hintLevel,
        durationMs: Math.max(500, Date.now() - startTimeRef.current),
        companion: profile.companion,
      };
      const earnedPts = calculateAttemptPoints(record);
      setLastEarnedPoints(earnedPts);
      setEarnedByCompanion((prev) => ({
        ...prev,
        [profile.companion]: (prev[profile.companion] || 0) + earnedPts,
      }));
      onAwardCompanionPoints(earnedPts, profile.companion);
      setRecords((prev) => [...prev, record]);

      const nextAdaptive = advanceAdaptiveState(adaptiveState, record);
      setAdaptiveState(nextAdaptive);
      const banner = getAdaptiveTransitionBanner(
        nextAdaptive.lastTransition,
        nextAdaptive.currentDifficulty
      );
      if (banner && (nextAdaptive.lastTransition === 'up' || nextAdaptive.lastTransition === 'down')) {
        setTransitionNotice({
          type: nextAdaptive.lastTransition,
          text: pickText(banner, language),
        });
      } else {
        setTransitionNotice(null);
      }
    } else {
      playTone('gentle', soundEnabled);
      if (hintLevel === 0) {
        setHintLevel(1);
        setFeedbackMsg(pickText(UI_TEXT.tryAgainGentle, language));
      } else {
        setHintLevel(2);
        setFeedbackMsg(pickText(UI_TEXT.tryAgainVisual, language));
      }
    }
  };

  const handleNext = () => {
    stopSpeech();
    playTone('click', soundEnabled);
    if (currentIdx + 1 < totalChallenges) {
      const nextIdx = currentIdx + 1;
      const session = sessionRef.current!;
      const nextChallenge = generateNextAdaptiveChallenge({
        zoneId,
        grade: profile.grade,
        difficulty: adaptiveState.currentDifficulty,
        slotIndex: session.slotPlan[nextIdx % session.slotPlan.length],
        seenSignatures: session.seen,
        questionIndex: nextIdx,
        elfQuestionIndices: session.elfIndices,
      });
      setCurrent(nextChallenge);
      setCurrentIdx(nextIdx);
      setAttemptsForCurrent(0);
      setHintLevel(0);
      setSolved(false);
      setLastEarnedPoints(0);
      setFeedbackMsg(null);
    } else {
      playTone('fanfare', soundEnabled);
      const result = onCompleteMission(
        zoneId,
        records,
        language,
        adaptiveState.currentDifficulty
      );
      setSummary({
        ...result,
        startDiff: adaptiveState.difficultyHistory[0] ?? startingDifficulty,
        endDiff: adaptiveState.currentDifficulty,
      });
    }
  };

  const handleReplay = () => {
    playTone('click', soundEnabled);
    const nextStartDiff = adaptiveState.currentDifficulty;
    const fresh = initAdaptiveSession(nextStartDiff);
    sessionRef.current = fresh;
    setCurrent(fresh.first);
    setAdaptiveState(fresh.adaptive);
    setTransitionNotice(null);
    setCurrentIdx(0);
    setAttemptsForCurrent(0);
    setHintLevel(0);
    setSolved(false);
    setLastEarnedPoints(0);
    setEarnedByCompanion({});
    setFeedbackMsg(null);
    setRecords([]);
    setSummary(null);
    setRated(null);
    setMissionKey((k) => k + 1);
  };

  // Celebratory Summary Screen + Pilot Kid Satisfaction Rating
  if (summary) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl p-6 sm:p-8 border-4 border-amber-300 shadow-2xl text-center space-y-6"
        >
          <div className="flex justify-center pt-2">
            <AvatarBadge
              companion={profile.companion}
              accessory={profile.accessory}
              size="lg"
              mood="celebrate"
            />
          </div>

          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-sky-950">
              🎉 {pickText(UI_TEXT.missionComplete, language)}
            </h1>
            <p className="text-slate-600 font-bold mt-1">
              {zone.emoji} {pickText(zone.title, language)}
            </p>
          </div>

          {/* Stars */}
          <div className="flex justify-center gap-3">
            {[1, 2, 3].map((s) => (
              <motion.div
                key={s}
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: s * 0.15, type: 'spring' }}
              >
                <Star
                  className={`w-14 h-14 ${
                    s <= summary.stars
                      ? 'text-amber-400 fill-amber-400 drop-shadow-md'
                      : 'text-slate-200 fill-slate-100'
                  }`}
                />
              </motion.div>
            ))}
          </div>

          {/* Adaptive Path Progression Summary */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-sky-900 font-bold text-xs sm:text-sm">
            {summary.endDiff > summary.startDiff ? (
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            ) : (
              <Sparkles className="w-4 h-4 text-sky-600" />
            )}
            <span>
              {language === 'es' ? 'Ruta adaptativa:' : 'Adaptive path:'}{' '}
              {pickText(COMPLEXITY_META[summary.startDiff].badge, language)}
              {summary.endDiff !== summary.startDiff
                ? ` → ${pickText(COMPLEXITY_META[summary.endDiff].badge, language)}`
                : ''}
            </span>
          </div>

          {/* Intis & Companion Points Earned */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-950 font-display text-lg sm:text-xl font-bold">
              <Coins className="w-6 h-6 text-amber-600" />
              <span>
                {pickText(UI_TEXT.youEarned, language)} +{summary.earnedIntis}{' '}
                {pickText(UI_TEXT.intisLabel, language)}!
              </span>
            </div>

            {(Object.entries(earnedByCompanion) as Array<[CompanionId, number]>).map(
              ([compId, pts]) => {
                if (!pts) return null;
                const meta = COMPANIONS.find((c) => c.id === compId) || activeCompanion;
                return (
                  <div
                    key={compId}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-100 border-2 border-emerald-300 text-emerald-950 font-display text-lg sm:text-xl font-bold"
                  >
                    <Sparkles className="w-5 h-5 text-emerald-600" />
                    <span>
                      +{pts} pts · {pickText(meta.name, language)} (
                      {getCompanionPoints(profile, compId)} pts)
                    </span>
                  </div>
                );
              }
            )}
          </div>

          {/* Newly Unlocked Badges */}
          {summary.newBadges.length > 0 && (
            <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-4">
              <div className="font-display font-bold text-purple-900 mb-2">
                🏅 {language === 'es' ? '¡Nueva medalla desbloqueada!' : 'New badge unlocked!'}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {summary.newBadges.map((bId) => {
                  const badge = BADGES.find((b) => b.id === bId);
                  if (!badge) return null;
                  return (
                    <span
                      key={bId}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-purple-200 font-bold text-sm text-purple-950"
                    >
                      <span>{badge.emoji}</span>
                      <span>{pickText(badge.title, language)}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pilot KPI: Kid Emotional Satisfaction Rating (1-5 faces) */}
          <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4">
            <p className="font-bold text-sky-950 text-sm mb-3">
              {pickText(UI_TEXT.howDidYouFeel, language)}
            </p>
            <div className="flex justify-center gap-2 sm:gap-3 flex-wrap">
              {SMILEY_FACES.map((face) => {
                const selected = rated === face.rating;
                return (
                  <button
                    key={face.rating}
                    type="button"
                    onClick={() => {
                      playTone('coin', soundEnabled);
                      setRated(face.rating);
                      onRateSatisfaction(face.rating);
                    }}
                    className={`btn-tactile flex flex-col items-center px-3 py-2 rounded-2xl border-2 cursor-pointer ${
                      selected
                        ? 'bg-amber-300 border-amber-500 scale-105'
                        : 'bg-white border-sky-200 hover:bg-sky-100'
                    }`}
                  >
                    <span className="text-2xl sm:text-3xl">{face.emoji}</span>
                    <span className="text-[11px] font-bold text-slate-700 mt-0.5">
                      {pickText(face.label, language)}
                    </span>
                  </button>
                );
              })}
            </div>
            {rated && (
              <p className="text-xs font-extrabold text-emerald-700 mt-2">
                ✓ {pickText(UI_TEXT.thanksRating, language)}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleReplay}
              className="btn-tactile flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-display font-bold text-lg border-b-4 border-amber-600 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              {pickText(UI_TEXT.playAgain, language)}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="btn-tactile flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-lg border-b-4 border-sky-700 cursor-pointer"
            >
              🗺️ {pickText(UI_TEXT.backToMap, language)}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-5 pb-14">
      {/* Mission Progress Header */}
      <div className="mb-4 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2 text-sm font-extrabold text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <span>{zone.emoji}</span>
            <span>{pickText(zone.title, language)}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTone('click', soundEnabled);
                onOpenCompanions();
              }}
              className="btn-tactile inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white hover:bg-sky-50 border border-sky-200 text-sky-900 font-extrabold text-xs shadow-2xs cursor-pointer"
              title={pickText(UI_TEXT.companionModalTitle, language)}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {pickText(activeCompanion.name, language)} · {activeCompanionPoints} pts
              </span>
              <span className="inline-flex items-center gap-0.5 text-sky-600 pl-1 border-l border-sky-200">
                <RefreshCw className="w-3 h-3" />
                <span className="hidden sm:inline">{pickText(UI_TEXT.changeCompanion, language)}</span>
              </span>
            </button>
            <span>
              {pickText(UI_TEXT.missionProgress, language)} {currentIdx + 1}{' '}
              {pickText(UI_TEXT.ofLabel, language)} {totalChallenges}
            </span>
          </div>
        </div>

        <div className="w-full h-3.5 bg-amber-100 rounded-full overflow-hidden border border-amber-200">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-sky-500 transition-all duration-300 rounded-full"
            style={{ width: `${((currentIdx + (solved ? 1 : 0)) / totalChallenges) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Challenge Card */}
      <motion.div
        key={current.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-5 sm:p-7 border-2 border-sky-200 shadow-xl space-y-5"
      >
        {/* Prompt + Read Aloud + Hint Controls */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="relative shrink-0">
              <AvatarBadge
                companion={profile.companion}
                accessory={profile.accessory}
                size="sm"
                mood={solved ? 'celebrate' : 'idle'}
                className="mt-0.5"
              />
              {solved && lastEarnedPoints > 0 && (
                <motion.span
                  key={`pts-${current.id}-${lastEarnedPoints}`}
                  initial={{ opacity: 0, y: 6, scale: 0.75 }}
                  animate={{ opacity: 1, y: -6, scale: 1 }}
                  className="pointer-events-none absolute -top-3 -right-5 px-1.5 py-0.5 rounded-full bg-amber-400 text-amber-950 border border-white shadow-sm font-extrabold text-[10px] whitespace-nowrap"
                >
                  +{lastEarnedPoints} pts
                </motion.span>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {current.interaction && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${
                      INTERACTION_BADGE[current.interaction].style
                    }`}
                  >
                    <span>{INTERACTION_BADGE[current.interaction].emoji}</span>
                    <span>{pickText(UI_TEXT[INTERACTION_BADGE[current.interaction].text], language)}</span>
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${
                    COMPLEXITY_META[current.difficulty].bgClass
                  } ${COMPLEXITY_META[current.difficulty].textClass} ${
                    COMPLEXITY_META[current.difficulty].borderClass
                  }`}
                >
                  <span>🎯</span>
                  <span>{pickText(COMPLEXITY_META[current.difficulty].badge, language)}</span>
                </span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                {pickText(current.prompt, language)}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleReadAloud}
              title={pickText(UI_TEXT.readAloud, language)}
              className="btn-tactile inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-xs cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span className="hidden sm:inline">{pickText(UI_TEXT.readAloud, language)}</span>
            </button>
            {!solved && (
              <button
                type="button"
                onClick={handleRequestHint}
                title={pickText(UI_TEXT.needHint, language)}
                className="btn-tactile inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs cursor-pointer"
              >
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <span className="hidden sm:inline">{pickText(UI_TEXT.needHint, language)}</span>
              </button>
            )}
          </div>
        </div>

        {/* Elf on the Shelf Seasonal Challenge Note (Dec 1 – Dec 24) */}
        {current.elfNote && (
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-red-50 via-amber-50 to-emerald-50 border-2 border-red-200 text-red-950">
            <ElfCharacter variant={getActiveElfVariant(new Date(), currentIdx)} size="sm" peeking />
            <p className="text-xs sm:text-sm font-extrabold leading-snug">
              {pickText(current.elfNote, language)}
            </p>
          </div>
        )}

        {/* Progressive 2-Level Scaffolding Hints */}
        {hintLevel >= 1 && !solved && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3.5 space-y-2 text-sm">
            <div className="font-bold text-amber-950">
              💡 <span className="underline">{pickText(UI_TEXT.hintLevel1, language)}:</span>{' '}
              {pickText(current.hint1, language)}
            </div>
            {hintLevel >= 2 && (
              <div className="font-bold text-sky-900 pt-1 border-t border-amber-200/80">
                🔎 <span className="underline">{pickText(UI_TEXT.hintLevel2, language)}:</span>{' '}
                {pickText(current.hint2, language)}
              </div>
            )}
          </div>
        )}

        {/* Active Interactive Game Engine */}
        {current.engine === 'base10' && (
          <Base10Game
            challenge={current}
            language={language}
            soundEnabled={soundEnabled}
            disabled={solved}
            onSubmit={handleAnswerSubmit}
          />
        )}

        {current.engine === 'paev' && (
          <PaevGame
            challenge={current}
            language={language}
            soundEnabled={soundEnabled}
            disabled={solved}
            forceShowModel={hintLevel >= 2}
            onSubmit={handleAnswerSubmit}
          />
        )}

        {current.engine === 'bodega' && (
          <BodegaGame
            challenge={current}
            language={language}
            soundEnabled={soundEnabled}
            disabled={solved}
            onSubmit={handleAnswerSubmit}
          />
        )}

        {current.engine === 'fractions_mental' && (
          <FractionMentalGame
            challenge={current}
            language={language}
            soundEnabled={soundEnabled}
            disabled={solved}
            onSubmit={handleAnswerSubmit}
          />
        )}

        {current.engine === 'matific_lab' && (
          <MatificLabGame
            challenge={current}
            language={language}
            soundEnabled={soundEnabled}
            disabled={solved}
            onSubmit={handleAnswerSubmit}
          />
        )}

        {current.engine === 'geometry_lab' && (
          <GeometryLabGame
            challenge={current}
            language={language}
            soundEnabled={soundEnabled}
            disabled={solved}
            onSubmit={handleAnswerSubmit}
          />
        )}

        {current.engine === 'data_lab' && (
          <DataLabGame
            challenge={current}
            language={language}
            soundEnabled={soundEnabled}
            disabled={solved}
            onSubmit={handleAnswerSubmit}
          />
        )}

        {/* Adaptive Complexity Transition Notice */}
        {solved && transitionNotice && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`px-4 py-2.5 rounded-2xl border-2 flex items-center gap-2 text-xs sm:text-sm font-extrabold ${
              transitionNotice.type === 'up'
                ? 'bg-violet-50 border-violet-300 text-violet-900'
                : 'bg-sky-50 border-sky-200 text-sky-900'
            }`}
          >
            {transitionNotice.type === 'up' ? (
              <TrendingUp className="w-4 h-4 text-violet-600 shrink-0" />
            ) : (
              <TrendingDown className="w-4 h-4 text-sky-600 shrink-0" />
            )}
            <span>{transitionNotice.text}</span>
          </motion.div>
        )}

        {/* Positive / Gentle Feedback Banner */}
        {feedbackMsg && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${
              solved
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-orange-50 border-orange-200 text-orange-950'
            }`}
          >
            <div className="flex items-center gap-2.5 font-bold text-sm sm:text-base">
              {solved ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              ) : (
                <Lightbulb className="w-6 h-6 text-orange-500 shrink-0" />
              )}
              <span>{feedbackMsg}</span>
            </div>

            {solved && (
              <button
                type="button"
                onClick={handleNext}
                className="btn-tactile shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold text-base border-b-4 border-emerald-700 cursor-pointer"
              >
                {currentIdx + 1 < totalChallenges
                  ? pickText(UI_TEXT.nextChallenge, language)
                  : pickText(UI_TEXT.finishMission, language)}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
