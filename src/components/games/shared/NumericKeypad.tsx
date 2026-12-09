import { Delete } from 'lucide-react';
import type { Language } from '../../../types/curriculum';
import { pickText, UI_TEXT } from '../../../i18n/translations';
import { playTone } from '../../../utils/speech';

interface NumericKeypadProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  canSubmit?: boolean;
  maxLength?: number;
  unitLabel?: string;
  language: Language;
  soundEnabled: boolean;
}

export function NumericKeypad({
  value,
  onChange,
  onSubmit,
  disabled = false,
  canSubmit = true,
  maxLength = 5,
  unitLabel,
  language,
  soundEnabled,
}: NumericKeypadProps) {
  const pushDigit = (digit: string) => {
    if (disabled || value.length >= maxLength) return;
    playTone('click', soundEnabled);
    const next = value === '0' ? digit : `${value}${digit}`;
    onChange(next);
  };

  const handleBackspace = () => {
    if (disabled || value.length === 0) return;
    playTone('click', soundEnabled);
    onChange(value.slice(0, -1));
  };

  const handleClear = () => {
    if (disabled || value.length === 0) return;
    playTone('click', soundEnabled);
    onChange('');
  };

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 space-y-3">
      {/* Display */}
      <div className="flex items-center justify-between gap-3 bg-white border-2 border-sky-200 rounded-2xl px-4 py-2.5">
        <span className="text-xs sm:text-sm font-extrabold text-slate-500">
          {pickText(UI_TEXT.paevStep2Answer, language)}
        </span>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-3xl font-bold text-sky-950 min-w-16 text-right">
            {value || '—'}
          </span>
          {unitLabel && (
            <span className="text-sm font-bold text-slate-500">{unitLabel}</span>
          )}
        </div>
      </div>

      {/* Keypad Grid */}
      <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
        {digits.map((d) => (
          <button
            key={d}
            type="button"
            disabled={disabled}
            onClick={() => pushDigit(d)}
            className="btn-tactile h-12 rounded-xl bg-white hover:bg-sky-50 border-2 border-slate-300 border-b-4 font-display text-xl font-bold text-slate-900 disabled:opacity-40 cursor-pointer"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          disabled={disabled}
          onClick={() => pushDigit('0')}
          className="btn-tactile h-12 rounded-xl bg-white hover:bg-sky-50 border-2 border-slate-300 border-b-4 font-display text-xl font-bold text-slate-900 disabled:opacity-40 cursor-pointer"
        >
          0
        </button>
        <button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={handleBackspace}
          aria-label={pickText(UI_TEXT.keypadBackspace, language)}
          className="btn-tactile h-12 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 border-b-4 flex items-center justify-center text-amber-950 disabled:opacity-40 cursor-pointer"
        >
          <Delete className="w-5 h-5" />
        </button>
        <button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={handleClear}
          className="btn-tactile h-12 rounded-xl bg-slate-200 hover:bg-slate-300 border-2 border-slate-300 border-b-4 font-display text-base font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          {pickText(UI_TEXT.keypadClear, language)}
        </button>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={disabled || !canSubmit || value.length === 0}
          onClick={onSubmit}
          className="btn-tactile w-full sm:w-auto px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-lg border-b-4 border-emerald-700 cursor-pointer"
        >
          {pickText(UI_TEXT.checkAnswer, language)}
        </button>
      </div>
    </div>
  );
}
