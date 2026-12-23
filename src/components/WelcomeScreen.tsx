import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Plus, Sparkles, Star, Upload, UserPlus } from 'lucide-react';
import type { CompanionId, Grade, Language, StudentProfile } from '../types/curriculum';
import { GRADE_LABELS, GRADE_SHORT, pickText, UI_TEXT } from '../i18n/translations';
import { COMPANIONS } from '../curriculum/taxonomy';
import { PLACEMENT_QUESTIONS, recommendGradeFromPlacement } from '../curriculum/generators';
import { getCompanionPoints, parseImportedProfileProgress } from '../storage/store';
import { AvatarBadge } from './AvatarBadge';
import { isElfSeasonActive } from '../utils/seasonal';
import { playTone } from '../utils/speech';

interface WelcomeScreenProps {
  profiles: StudentProfile[];
  language: Language;
  soundEnabled: boolean;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (params: {
    nickname: string;
    grade: Grade;
    companion: CompanionId;
    language: Language;
  }) => void;
  onImportProfile: (profile: StudentProfile) => void;
}

export function WelcomeScreen({
  profiles,
  language,
  soundEnabled,
  onSelectProfile,
  onCreateProfile,
  onImportProfile,
}: WelcomeScreenProps) {
  const [creating, setCreating] = useState(profiles.length === 0);
  const [nickname, setNickname] = useState('');
  const [grade, setGrade] = useState<Grade>(3);
  const [companion, setCompanion] = useState<CompanionId>('nikki');
  const [showPlacement, setShowPlacement] = useState(false);
  const [placementIdx, setPlacementIdx] = useState(0);
  const [placementScore, setPlacementScore] = useState(0);
  const [placementDone, setPlacementDone] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const elfSeason = isElfSeasonActive();

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const result = parseImportedProfileProgress(text);
      if (!result.ok) {
        playTone('gentle', soundEnabled);
        setImportError(pickText(UI_TEXT.progressLoadError, language));
        return;
      }
      playTone('fanfare', soundEnabled);
      onImportProfile(result.profile);
    } catch {
      playTone('gentle', soundEnabled);
      setImportError(pickText(UI_TEXT.progressLoadError, language));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    playTone('fanfare', soundEnabled);
    onCreateProfile({
      nickname: nickname.trim(),
      grade,
      companion,
      language,
    });
  };

  const handlePlacementAnswer = (optionIdx: number) => {
    const q = PLACEMENT_QUESTIONS[placementIdx];
    const nextScore = optionIdx === q.correctIndex ? placementScore + 1 : placementScore;
    playTone(optionIdx === q.correctIndex ? 'correct' : 'click', soundEnabled);
    setPlacementScore(nextScore);

    if (placementIdx + 1 < PLACEMENT_QUESTIONS.length) {
      setPlacementIdx(placementIdx + 1);
    } else {
      const rec = recommendGradeFromPlacement(nextScore);
      setGrade(rec);
      setPlacementDone(true);
    }
  };

  const resetPlacement = () => {
    setPlacementIdx(0);
    setPlacementScore(0);
    setPlacementDone(false);
    setShowPlacement(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10">
      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-100 border border-sky-200 text-sky-900 font-bold text-xs sm:text-sm">
            <span>🇵🇪</span>
            <span>{pickText(UI_TEXT.tagline, language)}</span>
          </div>
          {elfSeason && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-red-100 to-emerald-100 border border-red-200 text-red-900 font-extrabold text-xs sm:text-sm">
              <span>{pickText(UI_TEXT.elfWelcomeRibbon, language)}</span>
            </div>
          )}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-sky-950 tracking-tight">
          {pickText(UI_TEXT.welcomeTitle, language)}
        </h1>
        <p className="text-slate-600 text-base sm:text-lg mt-2 max-w-2xl mx-auto">
          {pickText(UI_TEXT.welcomeSubtitle, language)}
        </p>
      </motion.div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportFile}
        className="hidden"
      />

      {importError && (
        <div className="mb-5 px-4 py-3 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 font-bold text-sm">
          ⚠️ {importError}
        </div>
      )}

      {/* Multi-Profile Picker (Home & Classroom) */}
      {!creating && profiles.length > 0 && (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-3xl p-5 sm:p-7 border-2 border-amber-200 shadow-lg"
        >
          <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-800">
              {pickText(UI_TEXT.selectProfile, language)}
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  playTone('click', soundEnabled);
                  fileInputRef.current?.click();
                }}
                className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold text-sm border-b-4 border-indigo-300 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                {pickText(UI_TEXT.loadProgress, language)}
              </button>
              <button
                type="button"
                onClick={() => {
                  playTone('click', soundEnabled);
                  setCreating(true);
                }}
                className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm border-b-4 border-emerald-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {pickText(UI_TEXT.newExplorer, language)}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profiles.map((p) => {
              const totalStars = p.completions.reduce((acc, c) => acc + c.stars, 0);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    playTone('click', soundEnabled);
                    onSelectProfile(p.id);
                  }}
                  className="btn-tactile group flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-sky-50 hover:from-sky-50 hover:to-amber-100 border-2 border-amber-200 hover:border-sky-400 text-left shadow-sm cursor-pointer"
                >
                  <AvatarBadge companion={p.companion} accessory={p.accessory} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-bold text-lg text-slate-900 truncate group-hover:text-sky-700">
                      {p.nickname}
                    </div>
                    <div className="text-xs font-bold text-sky-700 bg-sky-100 inline-block px-2 py-0.5 rounded-full mt-0.5">
                      {pickText(GRADE_SHORT[p.grade], language)}
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs font-bold text-slate-600 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                        {totalStars}
                      </span>
                      <span>🪙 {p.intis}</span>
                      <span className="text-emerald-700">✨ {getCompanionPoints(p)} pts</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* Create New Profile Form */}
      {creating && (
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-5 sm:p-8 border-2 border-sky-200 shadow-xl space-y-6"
        >
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-sky-950 flex items-center gap-2">
              <UserPlus className="w-6 h-6 text-sky-600" />
              {pickText(UI_TEXT.createProfileTitle, language)}
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playTone('click', soundEnabled);
                  fileInputRef.current?.click();
                }}
                className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold text-xs sm:text-sm border-b-2 border-indigo-300 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                {pickText(UI_TEXT.loadProgress, language)}
              </button>
              {profiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="text-sm font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {pickText(UI_TEXT.cancel, language)}
                </button>
              )}
            </div>
          </div>

          {/* Nickname */}
          <div>
            <label htmlFor="nickname" className="block font-bold text-slate-800 mb-1.5">
              {pickText(UI_TEXT.nicknameLabel, language)}
            </label>
            <input
              id="nickname"
              type="text"
              maxLength={20}
              required
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder={pickText(UI_TEXT.nicknamePlaceholder, language)}
              className="w-full px-4 py-3.5 text-lg font-bold rounded-2xl border-2 border-slate-200 focus:border-sky-500 focus:outline-none bg-amber-50/40"
            />
            <p className="text-xs text-slate-500 mt-1.5">{pickText(UI_TEXT.privacyNote, language)}</p>
          </div>

          {/* Companion Picker */}
          <div>
            <div className="font-bold text-slate-800 mb-2.5">
              {pickText(UI_TEXT.chooseCompanion, language)}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {COMPANIONS.map((c) => {
                const selected = companion === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      playTone('click', soundEnabled);
                      setCompanion(c.id);
                    }}
                    className={`btn-tactile flex flex-col items-center p-3 rounded-2xl border-2 transition cursor-pointer ${
                      selected
                        ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-200 shadow-md'
                        : 'bg-white border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <AvatarBadge companion={c.id} size="md" mood={selected ? 'celebrate' : 'idle'} />
                    <span className="font-display font-bold text-slate-900 mt-2">
                      {pickText(c.name, language)}
                    </span>
                    <span className="text-[11px] font-bold text-sky-700 text-center">
                      {pickText(c.species, language)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grade Picker + Optional Quick Placement */}
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2.5">
              <span className="font-bold text-slate-800">
                {pickText(UI_TEXT.chooseGrade, language)}
              </span>
              <button
                type="button"
                onClick={resetPlacement}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 px-3 py-1.5 rounded-full cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {pickText(UI_TEXT.takePlacement, language)}
              </button>
            </div>

            {showPlacement && (
              <div className="mb-4 p-4 rounded-2xl bg-indigo-50 border-2 border-indigo-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-display font-bold text-indigo-950">
                    {pickText(UI_TEXT.placementTitle, language)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPlacement(false)}
                    className="text-xs font-bold text-indigo-600 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                {!placementDone ? (
                  <div>
                    <p className="text-xs text-indigo-700 mb-2">
                      {placementIdx + 1} / {PLACEMENT_QUESTIONS.length} ·{' '}
                      {pickText(UI_TEXT.placementDesc, language)}
                    </p>
                    <p className="font-bold text-slate-900 text-base mb-3">
                      {pickText(PLACEMENT_QUESTIONS[placementIdx].prompt, language)}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {PLACEMENT_QUESTIONS[placementIdx].options.map((opt, idx) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handlePlacementAnswer(idx)}
                          className="btn-tactile py-2.5 px-3 rounded-xl bg-white hover:bg-indigo-100 border-2 border-indigo-200 font-extrabold text-indigo-950 cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-emerald-800 font-bold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>
                      {pickText(UI_TEXT.placementRecommended, language)}{' '}
                      {pickText(GRADE_LABELS[grade], language)}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {([1, 2, 3, 4, 5, 6] as Grade[]).map((g) => {
                const selected = grade === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      playTone('click', soundEnabled);
                      setGrade(g);
                    }}
                    className={`btn-tactile p-3 rounded-2xl border-2 font-bold text-sm text-center transition cursor-pointer ${
                      selected
                        ? 'bg-amber-400 text-amber-950 border-amber-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    {pickText(GRADE_LABELS[g], language)}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={!nickname.trim()}
            className="btn-tactile w-full py-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 disabled:opacity-40 text-white font-display font-bold text-xl border-b-4 border-blue-800 shadow-lg cursor-pointer"
          >
            🚀 {pickText(UI_TEXT.startAdventure, language)}
          </button>
        </motion.form>
      )}
    </div>
  );
}
