import { useEffect, useState } from 'react';
import type { DataLabChallenge, Language } from '../../types/curriculum';
import { pickText } from '../../i18n/translations';
import { playTone } from '../../utils/speech';

interface DataLabGameProps {
  challenge: DataLabChallenge;
  language: Language;
  soundEnabled: boolean;
  disabled: boolean;
  onSubmit: (isCorrect: boolean) => void;
}

export function DataLabGame({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: DataLabGameProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [keypadInput, setKeypadInput] = useState('');

  useEffect(() => {
    setSelectedIdx(null);
    setKeypadInput('');
  }, [challenge.id]);

  const handleSelect = (idx: number, isCorrect: boolean) => {
    if (disabled) return;
    playTone('click', soundEnabled);
    setSelectedIdx(idx);
    onSubmit(isCorrect);
  };

  const renderPictogram = () => {
    const bars = challenge.bars ?? [];
    const unit = challenge.pictogramUnit ?? 1;
    return (
      <div className="bg-white rounded-2xl border-2 border-violet-200 p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-bold text-slate-800 text-sm sm:text-base">
            {pickText(challenge.chartTitle, language)}
          </h3>
          <span className="text-xs font-extrabold bg-violet-100 text-violet-800 px-2.5 py-1 rounded-full">
            {language === 'es' ? `Cada ícono = ${unit}` : `Each icon = ${unit}`}
          </span>
        </div>
        <div className="space-y-2.5">
          {bars.map((b, i) => {
            const count = Math.max(1, Math.round(b.value / unit));
            return (
              <div key={i} className="flex items-center gap-3">
                <div className="w-24 text-xs sm:text-sm font-bold text-slate-700 truncate">
                  {pickText(b.label, language)}
                </div>
                <div className="flex flex-wrap gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl flex-1 border border-slate-100">
                  {Array.from({ length: count }, (_, k) => (
                    <span key={k} className="text-xl leading-none">
                      {b.emoji || '⭐'}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderBarChart = () => {
    const bars = challenge.bars ?? [];
    const maxVal = Math.max(1, ...bars.map((b) => b.value));
    return (
      <div className="bg-white rounded-2xl border-2 border-indigo-200 p-4 space-y-3">
        <h3 className="font-bold text-slate-800 text-sm sm:text-base text-center">
          {pickText(challenge.chartTitle, language)}
        </h3>
        <div className="flex items-end justify-around gap-3 h-44 pt-6 px-2 border-b-2 border-slate-300">
          {bars.map((b, i) => {
            const pct = Math.max(12, Math.round((b.value / maxVal) * 100));
            return (
              <div key={i} className="flex flex-col items-center justify-end h-full flex-1 max-w-[84px]">
                <span className="text-xs font-extrabold text-slate-800 mb-1">{b.value}</span>
                <div
                  className="w-full rounded-t-xl transition-all shadow-sm"
                  style={{ height: `${pct}%`, backgroundColor: b.color }}
                />
              </div>
            );
          })}
        </div>
        <div className="flex items-start justify-around gap-3 px-2">
          {bars.map((b, i) => (
            <div key={i} className="flex-1 max-w-[84px] text-center text-xs font-bold text-slate-700">
              {b.emoji ? `${b.emoji} ` : ''}
              {pickText(b.label, language)}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderLineChart = () => {
    const bars = challenge.bars ?? [];
    if (bars.length === 0) return null;
    const maxVal = Math.max(10, ...bars.map((b) => b.value)) + 4;
    const w = 320;
    const h = 160;
    const padX = 36;
    const padY = 24;
    const usableW = w - padX * 2;
    const usableH = h - padY * 2;

    const points = bars.map((b, i) => {
      const x = padX + (bars.length > 1 ? (i / (bars.length - 1)) * usableW : usableW / 2);
      const y = h - padY - (b.value / maxVal) * usableH;
      return { x, y, ...b };
    });
    const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

    return (
      <div className="bg-white rounded-2xl border-2 border-sky-200 p-4 space-y-2">
        <h3 className="font-bold text-slate-800 text-sm sm:text-base text-center">
          {pickText(challenge.chartTitle, language)}
        </h3>
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-md mx-auto">
          <line x1={padX} y1={h - padY} x2={w - padX} y2={h - padY} stroke="#94a3b8" strokeWidth="2" />
          <line x1={padX} y1={padY} x2={padX} y2={h - padY} stroke="#94a3b8" strokeWidth="2" />
          <polyline fill="none" stroke="#0284c7" strokeWidth="3.5" points={polylinePoints} />
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="6" fill="#0284c7" stroke="#ffffff" strokeWidth="2" />
              <text x={p.x} y={p.y - 10} textAnchor="middle" className="text-xs font-extrabold fill-sky-900">
                {p.value}
              </text>
              <text x={p.x} y={h - 6} textAnchor="middle" className="text-xs font-bold fill-slate-700">
                {pickText(p.label, language)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  const renderSpinner = () => {
    const sectors = challenge.spinnerSectors ?? [];
    const total = sectors.reduce((s, x) => s + x.weight, 0) || 1;
    const cx = 80;
    const cy = 80;
    const r = 64;

    let currentAngle = -Math.PI / 2;
    const slices = sectors.map((sec, i) => {
      const sliceAngle = (sec.weight / total) * Math.PI * 2;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sliceAngle;
      currentAngle = endAngle;

      if (sectors.length === 1) {
        return <circle key={i} cx={cx} cy={cy} r={r} fill={sec.color} stroke="#ffffff" strokeWidth="3" />;
      }

      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = sliceAngle > Math.PI ? 1 : 0;
      const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
      return <path key={i} d={d} fill={sec.color} stroke="#ffffff" strokeWidth="2.5" />;
    });

    // Draw division lines if total <= 8 so children can count equal slices clearly
    const divLines =
      total > 1 && total <= 8
        ? Array.from({ length: total }, (_, k) => {
            const ang = -Math.PI / 2 + (k / total) * Math.PI * 2;
            return (
              <line
                key={`div-${k}`}
                x1={cx}
                y1={cy}
                x2={cx + r * Math.cos(ang)}
                y2={cy + r * Math.sin(ang)}
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeOpacity="0.85"
              />
            );
          })
        : null;

    return (
      <div className="bg-white rounded-2xl border-2 border-purple-200 p-4 flex flex-col items-center gap-3">
        <h3 className="font-bold text-slate-800 text-sm sm:text-base">
          {pickText(challenge.chartTitle, language)}
        </h3>
        <svg viewBox="0 0 160 160" className="w-44 h-44 drop-shadow-sm">
          {slices}
          {divLines}
          <circle cx={cx} cy={cy} r="9" fill="#0f172a" stroke="#ffffff" strokeWidth="2.5" />
          <polygon points={`${cx},${cy - r - 6} ${cx - 8},${cy - r + 8} ${cx + 8},${cy - r + 8}`} fill="#0f172a" />
        </svg>
        <div className="flex flex-wrap justify-center gap-2">
          {sectors.map((s, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full"
            >
              <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: s.color }} />
              {pickText(s.label, language)} ({s.weight}/{total})
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {challenge.submode === 'pictogram' && renderPictogram()}
      {challenge.submode === 'bar_chart' && renderBarChart()}
      {challenge.submode === 'line_chart' && renderLineChart()}
      {challenge.submode === 'probability_spinner' && renderSpinner()}

      {challenge.options && challenge.options.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {challenge.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              disabled={disabled}
              onClick={() => handleSelect(idx, idx === challenge.correctOptionIndex)}
              className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-base transition-all cursor-pointer ${
                selectedIdx === idx
                  ? 'bg-violet-100 border-violet-500 text-violet-900'
                  : 'bg-white hover:bg-violet-50 border-slate-200 text-slate-800'
              }`}
            >
              {pickText(opt, language)}
            </button>
          ))}
        </div>
      )}

      {challenge.interaction === 'keypad' && challenge.numericAnswer !== undefined ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (disabled || keypadInput.trim() === '') return;
            playTone('click', soundEnabled);
            onSubmit(Number(keypadInput.trim()) === challenge.numericAnswer);
          }}
          className="flex flex-wrap items-center justify-center gap-3 pt-1"
        >
          <input
            type="number"
            inputMode="numeric"
            disabled={disabled}
            value={keypadInput}
            onChange={(e) => setKeypadInput(e.target.value)}
            placeholder="?"
            className="w-28 text-center font-display text-2xl font-bold py-2.5 px-3 rounded-2xl border-2 border-slate-300 focus:border-indigo-500 focus:outline-none bg-white"
          />
          <button
            type="submit"
            disabled={disabled || keypadInput.trim() === ''}
            className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold shadow cursor-pointer"
          >
            {language === 'es' ? 'Comprobar' : 'Check'}
          </button>
        </form>
      ) : (
        challenge.numericOptions &&
        challenge.numericOptions.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {challenge.numericOptions.map((val, idx) => (
              <button
                key={val}
                type="button"
                disabled={disabled}
                onClick={() => handleSelect(idx, val === challenge.numericAnswer)}
                className={`py-3.5 px-4 rounded-2xl border-2 font-display text-xl font-bold transition-all cursor-pointer ${
                  selectedIdx === idx
                    ? 'bg-indigo-100 border-indigo-500 text-indigo-900'
                    : 'bg-white hover:bg-indigo-50 border-slate-200 text-slate-800'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        )
      )}
    </div>
  );
}
