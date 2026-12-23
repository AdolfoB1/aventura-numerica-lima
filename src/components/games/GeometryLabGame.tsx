import { useEffect, useState } from 'react';
import type { GeometryLabChallenge, Language } from '../../types/curriculum';
import { pickText } from '../../i18n/translations';
import { playTone } from '../../utils/speech';

interface GeometryLabGameProps {
  challenge: GeometryLabChallenge;
  language: Language;
  soundEnabled: boolean;
  disabled: boolean;
  onSubmit: (isCorrect: boolean) => void;
}

export function GeometryLabGame({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: GeometryLabGameProps) {
  const [selectedCoord, setSelectedCoord] = useState<{ x: number; y: number } | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [keypadInput, setKeypadInput] = useState('');

  useEffect(() => {
    setSelectedCoord(null);
    setSelectedOption(null);
    setKeypadInput('');
  }, [challenge.id]);

  const handleChoice = (idx: number, isCorrect: boolean) => {
    if (disabled) return;
    playTone('click', soundEnabled);
    setSelectedOption(idx);
    onSubmit(isCorrect);
  };

  const renderShapeSvg = () => {
    const kind = challenge.shapeSvgKind;
    if (!kind) return null;

    return (
      <div className="flex justify-center py-2">
        <svg viewBox="0 0 180 150" className="w-48 h-40 drop-shadow-sm">
          {kind === 'triangle' && (
            <polygon points="90,18 26,130 154,130" fill="#34d399" stroke="#065f46" strokeWidth="4" />
          )}
          {kind === 'right_triangle' && (
            <polygon points="34,24 34,126 148,126" fill="#38bdf8" stroke="#0369a1" strokeWidth="4" />
          )}
          {kind === 'square' && (
            <rect x="40" y="25" width="100" height="100" rx="4" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="4" />
          )}
          {kind === 'rectangle' && (
            <rect x="20" y="38" width="140" height="76" rx="4" fill="#a78bfa" stroke="#5b21b6" strokeWidth="4" />
          )}
          {kind === 'circle' && (
            <circle cx="90" cy="75" r="52" fill="#fbbf24" stroke="#b45309" strokeWidth="4" />
          )}
          {kind === 'pentagon' && (
            <polygon points="90,16 146,56 125,126 55,126 34,56" fill="#fb7185" stroke="#9f1239" strokeWidth="4" />
          )}
          {kind === 'hexagon' && (
            <polygon points="90,16 142,46 142,104 90,134 38,104 38,46" fill="#2dd4bf" stroke="#115e59" strokeWidth="4" />
          )}
          {kind === 'cube' && (
            <g>
              <polygon points="50,52 114,52 114,116 50,116" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="3.5" />
              <polygon points="50,52 76,28 140,28 114,52" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="3.5" />
              <polygon points="114,52 140,28 140,92 114,116" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="3.5" />
            </g>
          )}
          {kind === 'cylinder' && (
            <g>
              <path d="M46,42 L46,112 A44,16 0 0,0 134,112 L134,42 Z" fill="#34d399" stroke="#065f46" strokeWidth="3.5" />
              <ellipse cx="90" cy="42" rx="44" ry="16" fill="#6ee7b7" stroke="#065f46" strokeWidth="3.5" />
            </g>
          )}
          {kind === 'sphere' && (
            <g>
              <circle cx="90" cy="75" r="50" fill="#fbbf24" stroke="#92400e" strokeWidth="3.5" />
              <ellipse cx="90" cy="75" rx="50" ry="16" fill="none" stroke="#92400e" strokeWidth="2" strokeDasharray="5 4" />
              <circle cx="72" cy="54" r="10" fill="#fef3c7" opacity="0.7" />
            </g>
          )}
          {kind === 'cone' && (
            <g>
              <polygon points="90,18 42,114 138,114" fill="#f472b6" stroke="#9d174d" strokeWidth="3.5" />
              <ellipse cx="90" cy="114" rx="48" ry="14" fill="#fbcfe8" stroke="#9d174d" strokeWidth="3.5" />
            </g>
          )}
        </svg>
      </div>
    );
  };

  const renderGridMeasure = () => {
    const gw = challenge.gridWidth ?? 8;
    const gh = challenge.gridHeight ?? 6;
    const rw = challenge.rectWidth ?? 4;
    const rh = challenge.rectHeight ?? 3;
    const cell = 28;
    const svgW = gw * cell + 24;
    const svgH = gh * cell + 24;
    const ox = 12 + cell;
    const oy = 12 + cell;

    return (
      <div className="flex flex-col items-center py-2">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full max-w-md bg-white rounded-2xl border-2 border-slate-200 p-2">
          {Array.from({ length: gw + 1 }, (_, i) => (
            <line
              key={`vx-${i}`}
              x1={12 + i * cell}
              y1={12}
              x2={12 + i * cell}
              y2={12 + gh * cell}
              stroke="#e2e8f0"
              strokeWidth="1.5"
            />
          ))}
          {Array.from({ length: gh + 1 }, (_, j) => (
            <line
              key={`hy-${j}`}
              x1={12}
              y1={12 + j * cell}
              x2={12 + gw * cell}
              y2={12 + j * cell}
              stroke="#e2e8f0"
              strokeWidth="1.5"
            />
          ))}

          {challenge.gridMeasureMode === 'triangle_area' ? (
            <polygon
              points={`${ox},${oy} ${ox},${oy + rh * cell} ${ox + rw * cell},${oy + rh * cell}`}
              fill="#38bdf8"
              fillOpacity="0.45"
              stroke="#0284c7"
              strokeWidth="3.5"
            />
          ) : (
            <rect
              x={ox}
              y={oy}
              width={rw * cell}
              height={rh * cell}
              fill={challenge.gridMeasureMode === 'perimeter' ? '#bbf7d0' : '#bae6fd'}
              fillOpacity="0.65"
              stroke={challenge.gridMeasureMode === 'perimeter' ? '#15803d' : '#0284c7'}
              strokeWidth="4"
            />
          )}

          {/* Dimension labels */}
          <text
            x={ox + (rw * cell) / 2}
            y={oy + rh * cell + 16}
            textAnchor="middle"
            className="text-xs font-bold fill-slate-800"
          >
            {rw} m
          </text>
          <text
            x={ox - 10}
            y={oy + (rh * cell) / 2 + 4}
            textAnchor="end"
            className="text-xs font-bold fill-slate-800"
          >
            {rh} m
          </text>
        </svg>
      </div>
    );
  };

  const renderAngleVisual = () => {
    if (challenge.triangleAngles) {
      const [a, b] = challenge.triangleAngles;
      return (
        <div className="flex justify-center py-2">
          <svg viewBox="0 0 240 160" className="w-64 h-44 bg-sky-50/70 rounded-2xl border-2 border-sky-200">
            <polygon points="120,22 32,136 208,136" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="3.5" />
            <text x="120" y="54" textAnchor="middle" className="text-sm font-extrabold fill-rose-600">
              ?°
            </text>
            <text x="64" y="128" textAnchor="middle" className="text-sm font-extrabold fill-sky-900">
              {a}°
            </text>
            <text x="176" y="128" textAnchor="middle" className="text-sm font-extrabold fill-sky-900">
              {b}°
            </text>
          </svg>
        </div>
      );
    }

    const deg = challenge.angleDegrees ?? 90;
    const rad = (deg * Math.PI) / 180;
    const cx = 75;
    const cy = 125;
    const len = 90;
    const x2 = cx + Math.cos(-rad) * len;
    const y2 = cy + Math.sin(-rad) * len;

    return (
      <div className="flex justify-center py-2">
        <svg viewBox="0 0 220 155" className="w-60 h-40 bg-amber-50/70 rounded-2xl border-2 border-amber-200">
          <line x1={cx} y1={cy} x2={cx + len} y2={cy} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="5" fill="#0f172a" />
          {deg === 90 ? (
            <rect x={cx} y={cy - 18} width="18" height="18" fill="none" stroke="#ea580c" strokeWidth="3" />
          ) : (
            <path
              d={`M ${cx + 28} ${cy} A 28 28 0 0 0 ${cx + Math.cos(-rad) * 28} ${cy + Math.sin(-rad) * 28}`}
              fill="none"
              stroke="#ea580c"
              strokeWidth="3"
            />
          )}
          <text x={cx + 42} y={cy - 18} className="text-sm font-extrabold fill-orange-700">
            {deg}°
          </text>
        </svg>
      </div>
    );
  };

  const renderCoordinatePlane = () => {
    const max = challenge.coordMax ?? 6;
    const target = challenge.coordTarget ?? { x: 2, y: 3, emoji: '🚩' };
    const pad = 32;
    const cell = 34;
    const size = pad * 2 + max * cell;

    const handleTapPoint = (x: number, y: number) => {
      if (disabled) return;
      playTone('click', soundEnabled);
      setSelectedCoord({ x, y });
    };

    const handleCheckCoord = () => {
      if (!selectedCoord || disabled) return;
      onSubmit(selectedCoord.x === target.x && selectedCoord.y === target.y);
    };

    return (
      <div className="flex flex-col items-center gap-3 py-1">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-xs bg-white rounded-2xl border-2 border-emerald-200 shadow-sm">
          {/* Grid lines */}
          {Array.from({ length: max + 1 }, (_, i) => {
            const px = pad + i * cell;
            const py = size - pad - i * cell;
            return (
              <g key={`axis-${i}`}>
                <line x1={px} y1={pad} x2={px} y2={size - pad} stroke={i === 0 ? '#0f172a' : '#e2e8f0'} strokeWidth={i === 0 ? 2.5 : 1.5} />
                <line x1={pad} y1={py} x2={size - pad} y2={py} stroke={i === 0 ? '#0f172a' : '#e2e8f0'} strokeWidth={i === 0 ? 2.5 : 1.5} />
                <text x={px} y={size - pad + 18} textAnchor="middle" className="text-xs font-bold fill-slate-700">
                  {i}
                </text>
                {i > 0 && (
                  <text x={pad - 14} y={py + 4} textAnchor="middle" className="text-xs font-bold fill-slate-700">
                    {i}
                  </text>
                )}
              </g>
            );
          })}

          <text x={size - pad + 12} y={size - pad + 4} className="text-xs font-extrabold fill-sky-700">X</text>
          <text x={pad} y={pad - 10} textAnchor="middle" className="text-xs font-extrabold fill-emerald-700">Y</text>

          {/* Interactive grid intersection buttons */}
          {Array.from({ length: max + 1 }, (_, x) =>
            Array.from({ length: max + 1 }, (_, y) => {
              const cx = pad + x * cell;
              const cy = size - pad - y * cell;
              const isSelected = selectedCoord?.x === x && selectedCoord?.y === y;
              return (
                <g
                  key={`pt-${x}-${y}`}
                  onClick={() => handleTapPoint(x, y)}
                  className={disabled ? '' : 'cursor-pointer'}
                >
                  <circle cx={cx} cy={cy} r="13" fill="transparent" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 9 : 4}
                    fill={isSelected ? '#10b981' : '#cbd5e1'}
                    stroke={isSelected ? '#065f46' : 'none'}
                    strokeWidth="2"
                  />
                  {isSelected && (
                    <text x={cx} y={cy - 13} textAnchor="middle" className="text-sm">
                      {target.emoji || '🚩'}
                    </text>
                  )}
                </g>
              );
            })
          )}
        </svg>

        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl">
            {selectedCoord
              ? `(${selectedCoord.x}, ${selectedCoord.y})`
              : language === 'es'
                ? 'Toca un punto del plano'
                : 'Tap a point on the grid'}
          </span>
          <button
            type="button"
            disabled={!selectedCoord || disabled}
            onClick={handleCheckCoord}
            className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold shadow cursor-pointer"
          >
            {language === 'es' ? 'Comprobar' : 'Check'}
          </button>
        </div>
      </div>
    );
  };

  const unit = challenge.answerUnit ? ` ${pickText(challenge.answerUnit, language)}` : '';

  return (
    <div className="space-y-4">
      {challenge.submode === 'shape_identify' && renderShapeSvg()}
      {challenge.submode === 'grid_measure' && renderGridMeasure()}
      {challenge.submode === 'angle_classify' && renderAngleVisual()}
      {challenge.submode === 'coordinate_point' && renderCoordinatePlane()}

      {/* Text options */}
      {challenge.options && challenge.options.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {challenge.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              disabled={disabled}
              onClick={() => handleChoice(idx, idx === challenge.correctOptionIndex)}
              className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-base transition-all cursor-pointer ${
                selectedOption === idx
                  ? 'bg-sky-100 border-sky-500 text-sky-900'
                  : 'bg-white hover:bg-sky-50 border-slate-200 text-slate-800'
              }`}
            >
              {pickText(opt, language)}
            </button>
          ))}
        </div>
      )}

      {/* Numeric keypad or options */}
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
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              disabled={disabled}
              value={keypadInput}
              onChange={(e) => setKeypadInput(e.target.value)}
              placeholder="?"
              className="w-28 text-center font-display text-2xl font-bold py-2.5 px-3 rounded-2xl border-2 border-slate-300 focus:border-emerald-500 focus:outline-none bg-white"
            />
            {unit && <span className="font-display text-xl font-bold text-slate-700">{unit}</span>}
          </div>
          <button
            type="submit"
            disabled={disabled || keypadInput.trim() === ''}
            className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold shadow cursor-pointer"
          >
            {language === 'es' ? 'Comprobar' : 'Check'}
          </button>
        </form>
      ) : (
        challenge.numericOptions &&
        challenge.numericOptions.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {challenge.numericOptions.map((val, idx) => (
              <button
                key={val}
                type="button"
                disabled={disabled}
                onClick={() => handleChoice(idx, val === challenge.numericAnswer)}
                className={`py-3.5 px-4 rounded-2xl border-2 font-display text-xl font-bold transition-all cursor-pointer ${
                  selectedOption === idx
                    ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                    : 'bg-white hover:bg-emerald-50 border-slate-200 text-slate-800'
                }`}
              >
                {val}
                {unit}
              </button>
            ))}
          </div>
        )
      )}
    </div>
  );
}
