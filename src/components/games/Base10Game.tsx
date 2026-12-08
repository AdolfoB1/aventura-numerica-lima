import { useEffect, useState } from 'react';
import { ArrowRightLeft, Minus, Plus, RotateCcw } from 'lucide-react';
import type { Base10Challenge, Language } from '../../types/curriculum';
import { pickText, UI_TEXT } from '../../i18n/translations';
import { playTone } from '../../utils/speech';

interface Base10GameProps {
  challenge: Base10Challenge;
  language: Language;
  soundEnabled: boolean;
  disabled: boolean;
  onSubmit: (isCorrect: boolean) => void;
}

export function Base10Game({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: Base10GameProps) {
  const [um, setUm] = useState(0);
  const [c, setC] = useState(0);
  const [d, setD] = useState(0);
  const [u, setU] = useState(0);

  useEffect(() => {
    setUm(0);
    setC(0);
    setD(0);
    setU(0);
  }, [challenge.id]);

  const currentTotal = um * 1000 + c * 100 + d * 10 + u;

  const showUM = challenge.maxPlace === 'UM';
  const showC = challenge.maxPlace === 'C' || challenge.maxPlace === 'UM';

  const handleRegroupOnes = () => {
    if (u < 10) return;
    playTone('coin', soundEnabled);
    setU((prev) => prev - 10);
    setD((prev) => prev + 1);
  };

  const handleRegroupTens = () => {
    if (d < 10) return;
    playTone('coin', soundEnabled);
    setD((prev) => prev - 10);
    setC((prev) => prev + 1);
  };

  const handleClear = () => {
    playTone('click', soundEnabled);
    setUm(0);
    setC(0);
    setD(0);
    setU(0);
  };

  const adjust = (setter: React.Dispatch<React.SetStateAction<number>>, delta: number, max: number) => {
    playTone('click', soundEnabled);
    setter((prev) => Math.max(0, Math.min(max, prev + delta)));
  };

  return (
    <div className="space-y-4">
      {/* Operation banner for add/sub */}
      {(challenge.mode === 'regroup_add' || challenge.mode === 'regroup_sub') && (
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-2xl bg-sky-100 border-2 border-sky-300 font-display text-2xl sm:text-3xl font-bold text-sky-950">
            <span>{challenge.operandA}</span>
            <span className="text-sky-600">{challenge.mode === 'regroup_add' ? '+' : '−'}</span>
            <span>{challenge.operandB}</span>
            <span className="text-sky-600">=</span>
            <span className="text-amber-600">?</span>
          </div>
        </div>
      )}

      {/* Interactive Place Value Columns */}
      <div
        className={`grid gap-3 ${
          showUM ? 'grid-cols-2 sm:grid-cols-4' : showC ? 'grid-cols-3' : 'grid-cols-2'
        }`}
      >
        {showUM && (
          <PlaceColumn
            label={pickText(UI_TEXT.base10Thousands, language)}
            short="UM"
            value={um}
            color="purple"
            disabled={disabled}
            onAdd={() => adjust(setUm, 1, 9)}
            onSub={() => adjust(setUm, -1, 9)}
            renderBlocks={(count) => (
              <div className="flex flex-wrap justify-center gap-1.5">
                {Array.from({ length: count }).map((_, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-lg bg-purple-500 border-2 border-purple-700 shadow-xs flex items-center justify-center text-[10px] font-black text-white"
                  >
                    1000
                  </div>
                ))}
              </div>
            )}
          />
        )}

        {showC && (
          <PlaceColumn
            label={pickText(UI_TEXT.base10Hundreds, language)}
            short="C"
            value={c}
            color="emerald"
            disabled={disabled}
            onAdd={() => adjust(setC, 1, 15)}
            onSub={() => adjust(setC, -1, 15)}
            renderBlocks={(count) => (
              <div className="flex flex-wrap justify-center gap-1">
                {Array.from({ length: Math.min(count, 12) }).map((_, i) => (
                  <div
                    key={i}
                    className="w-7 h-7 rounded-md bg-emerald-500 border-2 border-emerald-700 grid grid-cols-2 gap-0.5 p-0.5"
                    title="100"
                  >
                    <span className="bg-emerald-200/60 rounded-[1px]" />
                    <span className="bg-emerald-200/60 rounded-[1px]" />
                    <span className="bg-emerald-200/60 rounded-[1px]" />
                    <span className="bg-emerald-200/60 rounded-[1px]" />
                  </div>
                ))}
              </div>
            )}
          />
        )}

        <PlaceColumn
          label={pickText(UI_TEXT.base10Tens, language)}
          short="D"
          value={d}
          color="sky"
          disabled={disabled}
          onAdd={() => adjust(setD, 1, 19)}
          onSub={() => adjust(setD, -1, 19)}
          renderBlocks={(count) => (
            <div className="flex flex-wrap justify-center items-end gap-1">
              {Array.from({ length: Math.min(count, 15) }).map((_, i) => (
                <div
                  key={i}
                  className="w-2.5 h-10 rounded-sm bg-sky-500 border border-sky-700"
                  title="10"
                />
              ))}
            </div>
          )}
        />

        <PlaceColumn
          label={pickText(UI_TEXT.base10Units, language)}
          short="U"
          value={u}
          color="amber"
          disabled={disabled}
          onAdd={() => adjust(setU, 1, 19)}
          onSub={() => adjust(setU, -1, 19)}
          renderBlocks={(count) => (
            <div className="flex flex-wrap justify-center gap-1">
              {Array.from({ length: Math.min(count, 19) }).map((_, i) => (
                <div
                  key={i}
                  className="w-4 h-4 rounded-[4px] bg-amber-400 border border-amber-600"
                  title="1"
                />
              ))}
            </div>
          )}
        />
      </div>

      {/* Physical Regrouping (Canje) Action Buttons */}
      {(u >= 10 || (showC && d >= 10)) && !disabled && (
        <div className="flex flex-wrap justify-center gap-2">
          {u >= 10 && (
            <button
              type="button"
              onClick={handleRegroupOnes}
              className="btn-tactile inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-extrabold text-sm border-b-4 border-amber-600 animate-bounce cursor-pointer"
            >
              <ArrowRightLeft className="w-4 h-4" />
              {pickText(UI_TEXT.base10RegroupBtn, language)}
            </button>
          )}
          {showC && d >= 10 && (
            <button
              type="button"
              onClick={handleRegroupTens}
              className="btn-tactile inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-sky-400 hover:bg-sky-500 text-sky-950 font-extrabold text-sm border-b-4 border-sky-600 cursor-pointer"
            >
              <ArrowRightLeft className="w-4 h-4" />
              {pickText(UI_TEXT.base10RegroupTensBtn, language)}
            </button>
          )}
        </div>
      )}

      {/* Total Readout & Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border-2 border-slate-200">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-slate-600">
            {pickText(UI_TEXT.base10YourNumber, language)}
          </span>
          <span className="font-display text-3xl font-bold text-sky-950 bg-white px-4 py-1 rounded-xl border-2 border-sky-200 min-w-24 text-center">
            {currentTotal}
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            disabled={disabled}
            onClick={handleClear}
            className="btn-tactile inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {pickText(UI_TEXT.base10Clear, language)}
          </button>
          <button
            type="button"
            disabled={disabled || currentTotal === 0}
            onClick={() => onSubmit(currentTotal === challenge.targetNumber)}
            className="btn-tactile flex-1 sm:flex-initial px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-lg border-b-4 border-emerald-700 cursor-pointer"
          >
            {pickText(UI_TEXT.checkAnswer, language)}
          </button>
        </div>
      </div>
    </div>
  );
}

interface PlaceColumnProps {
  label: string;
  short: string;
  value: number;
  color: 'purple' | 'emerald' | 'sky' | 'amber';
  disabled: boolean;
  onAdd: () => void;
  onSub: () => void;
  renderBlocks: (count: number) => React.ReactNode;
}

const COLOR_STYLES = {
  purple: 'border-purple-200 bg-purple-50/50 text-purple-900',
  emerald: 'border-emerald-200 bg-emerald-50/50 text-emerald-900',
  sky: 'border-sky-200 bg-sky-50/50 text-sky-900',
  amber: 'border-amber-200 bg-amber-50/50 text-amber-900',
};

function PlaceColumn({
  label,
  value,
  color,
  disabled,
  onAdd,
  onSub,
  renderBlocks,
}: PlaceColumnProps) {
  return (
    <div className={`rounded-2xl border-2 p-3 flex flex-col justify-between ${COLOR_STYLES[color]}`}>
      <div className="text-center mb-2">
        <div className="text-xs font-extrabold uppercase tracking-wide opacity-80">{label}</div>
        <div className="font-display text-3xl font-bold mt-0.5">{value}</div>
      </div>

      <div className="min-h-20 flex items-center justify-center py-2 bg-white/80 rounded-xl border border-black/5 mb-3 px-1">
        {value === 0 ? (
          <span className="text-xs font-bold text-slate-300">0</span>
        ) : (
          renderBlocks(value)
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={disabled || value === 0}
          onClick={onSub}
          aria-label={`Remove ${label}`}
          className="btn-tactile h-12 rounded-xl bg-white hover:bg-rose-50 disabled:opacity-35 border-2 border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
        >
          <Minus className="w-5 h-5" />
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onAdd}
          aria-label={`Add ${label}`}
          className="btn-tactile h-12 rounded-xl bg-white hover:bg-emerald-50 disabled:opacity-35 border-2 border-slate-300 flex items-center justify-center text-slate-900 font-bold cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
