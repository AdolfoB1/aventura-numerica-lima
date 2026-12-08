import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { Language, PaevChallenge } from '../../types/curriculum';
import { pickText, UI_TEXT } from '../../i18n/translations';
import { playTone } from '../../utils/speech';

interface PaevGameProps {
  challenge: PaevChallenge;
  language: Language;
  soundEnabled: boolean;
  disabled: boolean;
  forceShowModel: boolean;
  onSubmit: (isCorrect: boolean) => void;
}

const PART_COLORS = {
  sky: 'bg-sky-400 text-sky-950 border-sky-600',
  amber: 'bg-amber-300 text-amber-950 border-amber-500',
  emerald: 'bg-emerald-400 text-emerald-950 border-emerald-600',
  rose: 'bg-rose-300 text-rose-950 border-rose-500',
};

export function PaevGame({
  challenge,
  language,
  soundEnabled,
  disabled,
  forceShowModel,
  onSubmit,
}: PaevGameProps) {
  const [showModel, setShowModel] = useState(false);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);

  useEffect(() => {
    setShowModel(false);
    setWrongPicks([]);
  }, [challenge.id]);

  const modelVisible = showModel || forceShowModel;

  const handlePick = (opt: number) => {
    if (disabled) return;
    const ok = opt === challenge.correctAnswer;
    if (!ok) {
      setWrongPicks((prev) => (prev.includes(opt) ? prev : [...prev, opt]));
    }
    onSubmit(ok);
  };

  return (
    <div className="space-y-4">
      {/* Story Card */}
      <div className="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-2">
        <p className="text-slate-800 text-base sm:text-lg font-bold leading-relaxed">
          {pickText(challenge.story, language)}
        </p>
        <p className="font-display text-lg sm:text-xl font-bold text-emerald-900">
          ❓ {pickText(challenge.question, language)}
        </p>
      </div>

      {/* Bar Model Visual Scaffold Toggle */}
      <div>
        <button
          type="button"
          onClick={() => {
            playTone('click', soundEnabled);
            setShowModel((v) => !v);
          }}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-sky-800 bg-sky-100 hover:bg-sky-200 px-3.5 py-2 rounded-full cursor-pointer"
        >
          {modelVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {modelVisible
            ? pickText(UI_TEXT.paevHideModel, language)
            : pickText(UI_TEXT.paevShowModel, language)}
        </button>

        {modelVisible && (
          <div className="mt-3 p-4 rounded-2xl bg-white border-2 border-sky-200 shadow-xs space-y-2.5">
            <div className="text-xs font-extrabold uppercase tracking-wide text-sky-700">
              📊 {pickText(UI_TEXT.paevBarModelTitle, language)}
            </div>

            {/* Top Total Bar */}
            <div className="w-full rounded-xl bg-slate-800 text-white px-4 py-2 flex items-center justify-between font-bold text-sm">
              <span>{pickText(challenge.barModel.topLabel, language)}</span>
              <span className="font-display text-lg text-amber-300">
                {challenge.barModel.topValue}
              </span>
            </div>

            {/* Parts Row */}
            <div className="flex gap-2">
              {challenge.barModel.parts.map((part, idx) => (
                <div
                  key={idx}
                  className={`flex-1 rounded-xl border-2 px-3 py-2.5 text-center ${
                    PART_COLORS[part.color]
                  } ${part.isUnknown ? 'ring-2 ring-offset-1 ring-amber-400 animate-pulse' : ''}`}
                >
                  <div className="text-xs font-bold opacity-90">
                    {pickText(part.label, language)}
                  </div>
                  <div className="font-display text-xl font-bold mt-0.5">{part.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4 Big Answer Options */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        {challenge.options.map((opt) => {
          const isWrong = wrongPicks.includes(opt);
          const isCorrectSolved = disabled && opt === challenge.correctAnswer;
          return (
            <button
              key={opt}
              type="button"
              disabled={disabled || isWrong}
              onClick={() => handlePick(opt)}
              className={`btn-tactile min-h-16 p-4 rounded-2xl border-2 font-display text-xl sm:text-2xl font-bold transition cursor-pointer ${
                isCorrectSolved
                  ? 'bg-emerald-500 text-white border-emerald-700 shadow-md'
                  : isWrong
                    ? 'bg-rose-50 text-rose-300 border-rose-200 line-through cursor-not-allowed'
                    : 'bg-white hover:bg-sky-50 text-slate-900 border-slate-300 hover:border-sky-400 border-b-4'
              }`}
            >
              <span>{opt}</span>{' '}
              <span className="text-sm font-sans font-bold opacity-75">
                {pickText(challenge.unit, language)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
