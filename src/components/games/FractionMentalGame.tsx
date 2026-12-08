import { useEffect, useState } from 'react';
import type { FractionMentalChallenge, Language } from '../../types/curriculum';
import { pickText, UI_TEXT } from '../../i18n/translations';
import { playTone } from '../../utils/speech';

interface FractionMentalGameProps {
  challenge: FractionMentalChallenge;
  language: Language;
  soundEnabled: boolean;
  disabled: boolean;
  onSubmit: (isCorrect: boolean) => void;
}

export function FractionMentalGame({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: FractionMentalGameProps) {
  const [shadedSlices, setShadedSlices] = useState<boolean[]>([]);
  const [wrongOptions, setWrongOptions] = useState<number[]>([]);

  useEffect(() => {
    if (challenge.submode === 'fraction_build' && challenge.targetFraction) {
      setShadedSlices(Array(challenge.targetFraction.denominator).fill(false));
    } else {
      setShadedSlices([]);
    }
    setWrongOptions([]);
  }, [challenge.id, challenge.submode, challenge.targetFraction]);

  // 1) Interactive Fraction Builder (4th & 5th grade)
  if (challenge.submode === 'fraction_build' && challenge.targetFraction) {
    const { numerator, denominator } = challenge.targetFraction;
    const shadedCount = shadedSlices.filter(Boolean).length;

    const toggleSlice = (idx: number) => {
      if (disabled) return;
      playTone('click', soundEnabled);
      setShadedSlices((prev) => prev.map((v, i) => (i === idx ? !v : v)));
    };

    return (
      <div className="space-y-5">
        <div className="text-center text-sm font-bold text-rose-800">
          {pickText(UI_TEXT.fractionTapSlices, language)}
        </div>

        {/* Equal-Parts Interactive Fraction Bar */}
        <div className="bg-rose-50/70 p-4 sm:p-6 rounded-2xl border-2 border-rose-200">
          <div className="flex w-full h-24 sm:h-28 rounded-2xl overflow-hidden border-4 border-rose-900 bg-white shadow-inner">
            {shadedSlices.map((isShaded, idx) => (
              <button
                key={idx}
                type="button"
                disabled={disabled}
                onClick={() => toggleSlice(idx)}
                aria-label={`Slice ${idx + 1} of ${denominator}`}
                className={`flex-1 border-r-2 last:border-r-0 border-rose-900/40 transition-colors cursor-pointer flex items-center justify-center font-display font-bold text-lg ${
                  isShaded
                    ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-white'
                    : 'bg-white hover:bg-amber-50 text-slate-300'
                }`}
              >
                {isShaded ? '★' : idx + 1}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between flex-wrap gap-3">
            <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-xl border-2 border-rose-200">
              <span className="text-sm font-bold text-slate-600">
                {pickText(UI_TEXT.fractionShaded, language)}
              </span>
              <span className="font-display text-2xl font-bold text-rose-700">
                {shadedCount}/{denominator}
              </span>
            </div>

            <button
              type="button"
              disabled={disabled || shadedCount === 0}
              onClick={() => onSubmit(shadedCount === numerator)}
              className="btn-tactile px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-lg border-b-4 border-emerald-700 cursor-pointer"
            >
              {pickText(UI_TEXT.checkAnswer, language)}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2) Visual Fraction Comparison (defeats UMC 1/4 > 1/2 bias!)
  if (
    challenge.submode === 'fraction_compare' &&
    challenge.compareLeft &&
    challenge.compareRight &&
    challenge.compareAnswer
  ) {
    const left = challenge.compareLeft;
    const right = challenge.compareRight;

    const renderBar = (num: number, den: number, colorClass: string) => (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-display text-2xl font-bold text-slate-900">
            {num}/{den}
          </span>
          <span className="text-xs font-bold text-slate-500">
            {den} {language === 'es' ? 'partes iguales' : 'equal parts'}
          </span>
        </div>
        <div className="flex w-full h-14 rounded-xl overflow-hidden border-2 border-slate-800 bg-white">
          {Array.from({ length: den }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 border-r last:border-r-0 border-slate-700/40 ${
                i < num ? colorClass : 'bg-slate-50'
              }`}
            />
          ))}
        </div>
      </div>
    );

    const choices: Array<{ id: 'left' | 'equal' | 'right'; label: string }> = [
      { id: 'left', label: `${left.numerator}/${left.denominator} > ${right.numerator}/${right.denominator}` },
      { id: 'equal', label: `${left.numerator}/${left.denominator} = ${right.numerator}/${right.denominator}` },
      { id: 'right', label: `${left.numerator}/${left.denominator} < ${right.numerator}/${right.denominator}` },
    ];

    return (
      <div className="space-y-5">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-rose-200 space-y-4">
          {renderBar(left.numerator, left.denominator, 'bg-sky-400')}
          {renderBar(right.numerator, right.denominator, 'bg-rose-400')}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {choices.map((ch) => {
            const isCorrectSolved = disabled && ch.id === challenge.compareAnswer;
            return (
              <button
                key={ch.id}
                type="button"
                disabled={disabled}
                onClick={() => onSubmit(ch.id === challenge.compareAnswer)}
                className={`btn-tactile py-4 px-3 rounded-2xl border-2 font-display text-xl font-bold cursor-pointer ${
                  isCorrectSolved
                    ? 'bg-emerald-500 text-white border-emerald-700'
                    : 'bg-white hover:bg-rose-50 text-slate-900 border-slate-300 border-b-4 hover:border-rose-400'
                }`}
              >
                {ch.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 3) Mental Array (2nd/3rd grade visual double, half, rectangular multiplication)
  // 4) Mental Choice (decomposition, exact division, multiples, primes)
  const options = challenge.numericOptions || [];

  const handleNumericPick = (opt: number) => {
    if (disabled) return;
    const ok = opt === challenge.numericAnswer;
    if (!ok) {
      setWrongOptions((prev) => (prev.includes(opt) ? prev : [...prev, opt]));
    }
    onSubmit(ok);
  };

  return (
    <div className="space-y-5">
      {challenge.submode === 'mental_array' && challenge.arrayRows && challenge.arrayCols && (
        <div className="bg-amber-50/80 border-2 border-amber-200 rounded-2xl p-4 flex flex-col items-center gap-2 overflow-x-auto">
          {Array.from({ length: challenge.arrayRows }).map((_, r) => (
            <div key={r} className="flex items-center gap-1.5 sm:gap-2">
              {Array.from({ length: challenge.arrayCols! }).map((__, c) => (
                <span key={c} className="text-2xl sm:text-3xl select-none">
                  {challenge.arrayEmoji || '🥟'}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}

      {challenge.submode === 'mental_choice' && challenge.equationDisplay && (
        <div className="flex justify-center">
          <div className="px-8 py-4 rounded-2xl bg-rose-100 border-2 border-rose-300 font-display text-3xl sm:text-4xl font-bold text-rose-950">
            {challenge.equationDisplay}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {options.map((opt) => {
          const isWrong = wrongOptions.includes(opt);
          const isCorrectSolved = disabled && opt === challenge.numericAnswer;
          return (
            <button
              key={opt}
              type="button"
              disabled={disabled || isWrong}
              onClick={() => handleNumericPick(opt)}
              className={`btn-tactile min-h-16 p-4 rounded-2xl border-2 font-display text-2xl font-bold cursor-pointer ${
                isCorrectSolved
                  ? 'bg-emerald-500 text-white border-emerald-700'
                  : isWrong
                    ? 'bg-rose-50 text-rose-300 border-rose-200 line-through cursor-not-allowed'
                    : 'bg-white hover:bg-amber-50 text-slate-900 border-slate-300 border-b-4 hover:border-amber-400'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
