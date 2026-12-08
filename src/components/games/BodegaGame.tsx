import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { BodegaChallenge, Language } from '../../types/curriculum';
import { formatSoles, pickText, UI_TEXT } from '../../i18n/translations';
import { playTone } from '../../utils/speech';

interface BodegaGameProps {
  challenge: BodegaChallenge;
  language: Language;
  soundEnabled: boolean;
  disabled: boolean;
  onSubmit: (isCorrect: boolean) => void;
}

interface Denomination {
  cents: number;
  label: string;
  kind: 'bill' | 'coin';
  style: string;
}

const BILLS_AND_SOLES: Denomination[] = [
  { cents: 5000, label: 'S/ 50', kind: 'bill', style: 'bg-rose-200 border-rose-500 text-rose-950' },
  { cents: 2000, label: 'S/ 20', kind: 'bill', style: 'bg-amber-200 border-amber-500 text-amber-950' },
  { cents: 1000, label: 'S/ 10', kind: 'bill', style: 'bg-emerald-200 border-emerald-600 text-emerald-950' },
  { cents: 500, label: 'S/ 5', kind: 'coin', style: 'bg-yellow-300 border-amber-600 text-amber-950' },
  { cents: 200, label: 'S/ 2', kind: 'coin', style: 'bg-slate-200 border-amber-500 text-slate-900' },
  { cents: 100, label: 'S/ 1', kind: 'coin', style: 'bg-slate-100 border-slate-500 text-slate-900' },
];

const CENT_COINS: Denomination[] = [
  { cents: 50, label: '50c', kind: 'coin', style: 'bg-zinc-200 border-zinc-500 text-zinc-900' },
  { cents: 20, label: '20c', kind: 'coin', style: 'bg-amber-100 border-amber-500 text-amber-950' },
  { cents: 10, label: '10c', kind: 'coin', style: 'bg-orange-100 border-orange-400 text-orange-950' },
];

export function BodegaGame({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: BodegaGameProps) {
  const [tray, setTray] = useState<Denomination[]>([]);

  useEffect(() => {
    setTray([]);
  }, [challenge.id]);

  const denominations = challenge.allowCents
    ? [...BILLS_AND_SOLES, ...CENT_COINS]
    : BILLS_AND_SOLES;

  const trayCents = tray.reduce((acc, item) => acc + item.cents, 0);

  const addMoney = (d: Denomination) => {
    if (disabled || tray.length >= 25) return;
    playTone('coin', soundEnabled);
    setTray((prev) => [...prev, d]);
  };

  const removeMoneyAt = (index: number) => {
    if (disabled) return;
    playTone('click', soundEnabled);
    setTray((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {/* Bodega Product Card */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="text-5xl select-none">{challenge.itemEmoji}</span>
          <div>
            <div className="font-display text-xl font-bold text-amber-950">
              {pickText(challenge.itemName, language)}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="px-3 py-1 rounded-full bg-amber-400 text-amber-950 font-extrabold text-sm">
                {pickText(UI_TEXT.bodegaPrice, language)} {formatSoles(challenge.priceCents)}
              </span>
              {challenge.mode === 'give_change' && challenge.paidCents && (
                <span className="px-3 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-sm">
                  {pickText(UI_TEXT.bodegaPaidWith, language)} {formatSoles(challenge.paidCents)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Money Tray */}
      <div className="bg-white rounded-2xl border-2 border-sky-200 p-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="font-bold text-sm text-sky-900">
            🧺 {pickText(UI_TEXT.bodegaTrayTitle, language)}
          </span>
          <span className="font-display text-2xl font-bold text-sky-950 bg-sky-50 px-3.5 py-1 rounded-xl border border-sky-200">
            {formatSoles(trayCents)}
          </span>
        </div>

        <div className="min-h-20 p-3 rounded-xl bg-sky-50/60 border border-dashed border-sky-300 flex flex-wrap items-center gap-2">
          {tray.length === 0 ? (
            <span className="text-xs font-bold text-slate-400 mx-auto">
              {pickText(UI_TEXT.bodegaTapToAdd, language)}
            </span>
          ) : (
            tray.map((item, idx) => (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                disabled={disabled}
                onClick={() => removeMoneyAt(idx)}
                title={language === 'es' ? 'Toca para quitar' : 'Tap to remove'}
                className={`btn-tactile font-extrabold text-xs sm:text-sm border-2 shadow-xs cursor-pointer ${item.style} ${
                  item.kind === 'bill' ? 'px-3 py-1.5 rounded-lg' : 'w-11 h-11 rounded-full flex items-center justify-center'
                }`}
              >
                {item.label}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Cash Register Denominations */}
      <div>
        <div className="text-xs font-extrabold text-slate-500 uppercase tracking-wide mb-2">
          {pickText(UI_TEXT.bodegaTapToAdd, language)}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {denominations.map((d) => (
            <button
              key={d.label}
              type="button"
              disabled={disabled}
              onClick={() => addMoney(d)}
              className={`btn-tactile font-display font-bold border-2 border-b-4 shadow-xs cursor-pointer ${d.style} ${
                d.kind === 'bill'
                  ? 'px-4 py-3 rounded-xl text-base min-w-20'
                  : 'w-14 h-14 rounded-full text-sm flex items-center justify-center'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2.5 pt-1">
        <button
          type="button"
          disabled={disabled || tray.length === 0}
          onClick={() => {
            playTone('click', soundEnabled);
            setTray([]);
          }}
          className="btn-tactile inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-700 font-bold text-sm cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          {pickText(UI_TEXT.bodegaClearTray, language)}
        </button>
        <button
          type="button"
          disabled={disabled || trayCents === 0}
          onClick={() => onSubmit(trayCents === challenge.targetCents)}
          className="btn-tactile px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-lg border-b-4 border-emerald-700 cursor-pointer"
        >
          {pickText(UI_TEXT.checkAnswer, language)}
        </button>
      </div>
    </div>
  );
}
