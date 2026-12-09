import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GripVertical, Minus, Plus, RotateCcw } from 'lucide-react';
import type { FractionMentalChallenge, Language } from '../../types/curriculum';
import { pickText, UI_TEXT } from '../../i18n/translations';
import { playTone } from '../../utils/speech';
import { usePointerDrag } from './dnd/usePointerDrag';
import { DragOverlay } from './dnd/DragOverlay';
import { NumericKeypad } from './shared/NumericKeypad';

interface FractionMentalGameProps {
  challenge: FractionMentalChallenge;
  language: Language;
  soundEnabled: boolean;
  disabled: boolean;
  onSubmit: (isCorrect: boolean) => void;
}

export function FractionMentalGame(props: FractionMentalGameProps) {
  const { challenge } = props;

  if (challenge.submode === 'fraction_build' && challenge.targetFraction) {
    return <FractionDragBuilder {...props} />;
  }

  if (
    challenge.submode === 'fraction_compare' &&
    challenge.compareLeft &&
    challenge.compareRight &&
    challenge.compareAnswer
  ) {
    return <FractionCompareScale {...props} />;
  }

  if (challenge.submode === 'array_builder' && challenge.arrayRows && challenge.arrayCols) {
    return <ArrayGridBuilder {...props} />;
  }

  if (challenge.submode === 'equal_sharing' && challenge.sharingTotal && challenge.sharingGroups) {
    return <EqualSharingBoard {...props} />;
  }

  return <MentalMathBoard {...props} />;
}

/* ============================================================================
 * 1) Draggable Fraction Slices Builder (fraction_build)
 * ========================================================================== */
function FractionDragBuilder({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: FractionMentalGameProps) {
  const { numerator, denominator } = challenge.targetFraction!;
  const lockedInitial = challenge.initialShaded || 0;
  const [shadedSlices, setShadedSlices] = useState<boolean[]>([]);

  useEffect(() => {
    const init = Array.from({ length: denominator }, (_, idx) => idx < lockedInitial);
    setShadedSlices(init);
  }, [challenge.id, denominator, lockedInitial]);

  const shadedCount = shadedSlices.filter(Boolean).length;

  const addOneSlice = () => {
    if (disabled) return;
    setShadedSlices((prev) => {
      const nextEmpty = prev.findIndex((v) => !v);
      if (nextEmpty === -1) return prev;
      playTone('coin', soundEnabled);
      return prev.map((v, i) => (i === nextEmpty ? true : v));
    });
  };

  const toggleSlice = (idx: number) => {
    if (disabled || idx < lockedInitial) return;
    playTone('click', soundEnabled);
    setShadedSlices((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } = usePointerDrag<string>({
    disabled,
    onDrop: (_payload, zoneId) => {
      if (zoneId === 'fraction-plate') {
        addOneSlice();
      } else if (zoneId.startsWith('slice-')) {
        const idx = Number(zoneId.replace('slice-', ''));
        if (!Number.isNaN(idx) && idx >= lockedInitial) {
          playTone('coin', soundEnabled);
          setShadedSlices((prev) => prev.map((v, i) => (i === idx ? true : v)));
        }
      }
    },
    onTap: () => {
      addOneSlice();
    },
  });

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

      <div className="text-center text-sm font-bold text-rose-800">
        ✋ {pickText(UI_TEXT.fractionTapSlices, language)}
      </div>

      {/* Draggable Slice Source */}
      <div className="flex justify-center">
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          onPointerDown={(e) =>
            beginPointerDrag(
              e,
              'slice',
              `🍰 1/${denominator}`,
              'bg-gradient-to-b from-amber-400 to-orange-500 border-orange-700 text-white'
            )
          }
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              addOneSlice();
            }
          }}
          className={`touch-none select-none btn-tactile inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white border-2 border-b-4 border-orange-700 font-display font-bold text-lg shadow-sm ${
            disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <GripVertical className="w-4 h-4 opacity-80" />
          <span>🍰 1/{denominator}</span>
          <span className="text-xs font-sans font-bold bg-black/15 px-2 py-0.5 rounded-full">
            {pickText(UI_TEXT.fractionDragSliceSource, language)}
          </span>
        </div>
      </div>

      {/* Equal-Parts Interactive Fraction Plate (Drop Zone) */}
      <div
        ref={registerDropZone('fraction-plate')}
        className={`bg-rose-50/70 p-4 sm:p-6 rounded-2xl border-2 transition-all ${
          hoveredZoneId === 'fraction-plate' || hoveredZoneId?.startsWith('slice-')
            ? 'border-amber-500 ring-4 ring-amber-200 scale-[1.01]'
            : 'border-rose-200'
        }`}
      >
        <div className="flex w-full h-24 sm:h-28 rounded-2xl overflow-hidden border-4 border-rose-900 bg-white shadow-inner">
          {shadedSlices.map((isShaded, idx) => {
            const isLocked = idx < lockedInitial;
            return (
              <button
                key={idx}
                ref={registerDropZone(`slice-${idx}`)}
                type="button"
                disabled={disabled || isLocked}
                onClick={() => toggleSlice(idx)}
                aria-label={`Slice ${idx + 1} of ${denominator}`}
                className={`flex-1 border-r-2 last:border-r-0 border-rose-900/40 transition-colors flex items-center justify-center font-display font-bold text-lg ${
                  isLocked
                    ? 'bg-gradient-to-b from-sky-400 to-blue-500 text-white cursor-default'
                    : isShaded
                      ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-white cursor-pointer'
                      : 'bg-white hover:bg-amber-50 text-slate-300 cursor-pointer'
                }`}
              >
                {isShaded ? '★' : idx + 1}
              </button>
            );
          })}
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

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={disabled || shadedCount <= lockedInitial}
              onClick={() => {
                playTone('click', soundEnabled);
                setShadedSlices(Array.from({ length: denominator }, (_, idx) => idx < lockedInitial));
              }}
              className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-700 font-bold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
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
    </div>
  );
}

/* ============================================================================
 * 2) Visual Fraction Comparison Scale (Drag >, =, < onto fulcrum)
 * ========================================================================== */
type CompareChoice = 'left' | 'equal' | 'right';

function FractionCompareScale({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: FractionMentalGameProps) {
  const left = challenge.compareLeft!;
  const right = challenge.compareRight!;
  const [placedSymbol, setPlacedSymbol] = useState<CompareChoice | null>(null);

  useEffect(() => {
    setPlacedSymbol(null);
  }, [challenge.id]);

  const symbolMap: Record<CompareChoice, string> = {
    left: '>',
    equal: '=',
    right: '<',
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } =
    usePointerDrag<CompareChoice>({
      disabled,
      onDrop: (sym, zoneId) => {
        if (zoneId === 'compare-slot') {
          playTone('coin', soundEnabled);
          setPlacedSymbol(sym);
        }
      },
      onTap: (sym) => {
        playTone('coin', soundEnabled);
        setPlacedSymbol(sym);
      },
    });

  const renderBar = (num: number, den: number, colorClass: string) => (
    <div className="space-y-1.5 flex-1">
      <div className="flex items-center justify-between">
        <span className="font-display text-2xl font-bold text-slate-900">
          {num}/{den}
        </span>
        <span className="text-xs font-bold text-slate-500">
          {den} {language === 'es' ? 'partes' : 'parts'}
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

  // Visual tilt angle reflecting student's placed symbol
  const beamAngle = placedSymbol === 'left' ? -5 : placedSymbol === 'right' ? 5 : 0;

  return (
    <div className="space-y-5">
      <DragOverlay dragState={dragState} />

      <div className="text-center text-sm font-bold text-rose-800">
        ⚖️ {pickText(UI_TEXT.fractionWhichBigger, language)}
      </div>

      {/* Same-width stacked bars for accurate visual comparison */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-rose-200 space-y-4">
        {renderBar(left.numerator, left.denominator, 'bg-sky-400')}
        {renderBar(right.numerator, right.denominator, 'bg-rose-400')}
      </div>

      {/* Animated Fulcrum Comparison Expression */}
      <motion.div
        animate={{ rotate: beamAngle }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        className="flex items-center justify-center gap-4 bg-amber-50/70 border-2 border-amber-200 rounded-2xl py-4 px-5"
      >
        <span className="font-display text-3xl font-bold text-sky-900">
          {left.numerator}/{left.denominator}
        </span>

        <div
          ref={registerDropZone('compare-slot')}
          onClick={() => {
            if (!disabled && placedSymbol) {
              playTone('click', soundEnabled);
              setPlacedSymbol(null);
            }
          }}
          className={`w-16 h-16 rounded-2xl border-3 flex items-center justify-center font-display text-3xl font-bold transition cursor-pointer ${
            hoveredZoneId === 'compare-slot'
              ? 'border-emerald-500 bg-emerald-100 ring-4 ring-emerald-200 scale-110'
              : placedSymbol
                ? 'border-rose-500 bg-rose-500 text-white shadow-md'
                : 'border-dashed border-amber-500 bg-white text-amber-400'
          }`}
        >
          {placedSymbol ? symbolMap[placedSymbol] : '?'}
        </div>

        <span className="font-display text-3xl font-bold text-rose-900">
          {right.numerator}/{right.denominator}
        </span>
      </motion.div>

      {/* Draggable Symbol Tiles */}
      <div className="flex items-center justify-center gap-3 flex-wrap">
        {(['left', 'equal', 'right'] as CompareChoice[]).map((sym) => {
          const isSelected = placedSymbol === sym;
          return (
            <div
              key={sym}
              role="button"
              tabIndex={disabled ? -1 : 0}
              onPointerDown={(e) =>
                beginPointerDrag(
                  e,
                  sym,
                  symbolMap[sym],
                  'bg-rose-500 border-rose-700 text-white'
                )
              }
              className={`touch-none select-none btn-tactile w-20 h-16 rounded-2xl border-2 border-b-4 font-display text-3xl font-bold flex items-center justify-center transition ${
                isSelected
                  ? 'bg-rose-100 border-rose-400 text-rose-800'
                  : 'bg-white hover:bg-rose-50 border-slate-300 text-slate-900 cursor-grab active:cursor-grabbing'
              }`}
            >
              {symbolMap[sym]}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={disabled || !placedSymbol}
          onClick={() => onSubmit(placedSymbol === challenge.compareAnswer)}
          className="btn-tactile px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-lg border-b-4 border-emerald-700 cursor-pointer"
        >
          {pickText(UI_TEXT.checkAnswer, language)}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3) Interactive Rectangular Array Builder (2nd/3rd Grade Multiplication/Double)
 * ========================================================================== */
function ArrayGridBuilder({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: FractionMentalGameProps) {
  const maxRows = challenge.gridMaxRows || 6;
  const maxCols = challenge.gridMaxCols || 8;
  const targetRows = challenge.arrayRows!;
  const targetCols = challenge.arrayCols!;
  const emoji = challenge.arrayEmoji || '🧁';

  const [selRows, setSelRows] = useState(0);
  const [selCols, setSelCols] = useState(0);
  const [isPainting, setIsPainting] = useState(false);

  useEffect(() => {
    setSelRows(0);
    setSelCols(0);
    setIsPainting(false);
  }, [challenge.id]);

  useEffect(() => {
    const stop = () => setIsPainting(false);
    window.addEventListener('pointerup', stop);
    return () => window.removeEventListener('pointerup', stop);
  }, []);

  const selectRect = (r: number, c: number) => {
    if (disabled) return;
    if (r !== selRows || c !== selCols) {
      playTone('click', soundEnabled);
      setSelRows(r);
      setSelCols(c);
    }
  };

  const handleCheck = () => {
    const exactOrCommutative =
      (selRows === targetRows && selCols === targetCols) ||
      (selRows === targetCols && selCols === targetRows);
    onSubmit(exactOrCommutative);
  };

  return (
    <div className="space-y-4">
      <div className="text-center text-sm font-bold text-amber-900">
        ✋ {pickText(UI_TEXT.arrayBuilderHint, language)}
      </div>

      {/* Interactive Baking Tray Grid */}
      <div className="bg-amber-50/80 border-2 border-amber-300 rounded-2xl p-4 overflow-x-auto">
        <div
          className="grid gap-1.5 mx-auto w-fit touch-none select-none"
          style={{ gridTemplateColumns: `repeat(${maxCols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: maxRows }).map((_, rIdx) =>
            Array.from({ length: maxCols }).map((__, cIdx) => {
              const r = rIdx + 1;
              const c = cIdx + 1;
              const active = r <= selRows && c <= selCols;
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={disabled}
                  onPointerDown={() => {
                    setIsPainting(true);
                    selectRect(r, c);
                  }}
                  onPointerEnter={() => {
                    if (isPainting) selectRect(r, c);
                  }}
                  onClick={() => selectRect(r, c)}
                  aria-label={`${r} x ${c}`}
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border-2 flex items-center justify-center text-xl transition cursor-pointer ${
                    active
                      ? 'bg-amber-300 border-amber-600 shadow-xs scale-105'
                      : 'bg-white border-amber-200 hover:bg-amber-100/60'
                  }`}
                >
                  {active ? emoji : ''}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Readout & Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border-2 border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-600">
            {pickText(UI_TEXT.arraySelectedCount, language)}
          </span>
          <span className="font-display text-2xl font-bold text-amber-950 bg-white px-4 py-1 rounded-xl border-2 border-amber-200">
            {selRows} × {selCols} = {selRows * selCols}
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            disabled={disabled || selRows === 0}
            onClick={() => {
              playTone('click', soundEnabled);
              setSelRows(0);
              setSelCols(0);
            }}
            className="btn-tactile inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-700 font-bold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {pickText(UI_TEXT.base10Clear, language)}
          </button>
          <button
            type="button"
            disabled={disabled || selRows === 0}
            onClick={handleCheck}
            className="btn-tactile flex-1 sm:flex-initial px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-lg border-b-4 border-emerald-700 cursor-pointer"
          >
            {pickText(UI_TEXT.checkAnswer, language)}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4) Equal Sharing Drag & Drop Board (Division & Halves — 2nd & 3rd Grade)
 * ========================================================================== */
function EqualSharingBoard({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: FractionMentalGameProps) {
  const total = challenge.sharingTotal!;
  const groups = challenge.sharingGroups!;
  const emoji = challenge.sharingEmoji || '🥟';
  const groupLabel = challenge.sharingGroupLabel || { es: 'Canasta', en: 'Basket' };

  const [counts, setCounts] = useState<number[]>(() => Array(groups).fill(0));

  useEffect(() => {
    setCounts(Array(groups).fill(0));
  }, [challenge.id, groups]);

  const placedTotal = counts.reduce((a, b) => a + b, 0);
  const remaining = total - placedTotal;

  const addToGroup = (groupIdx: number) => {
    if (disabled || remaining <= 0) return;
    playTone('coin', soundEnabled);
    setCounts((prev) => prev.map((c, i) => (i === groupIdx ? c + 1 : c)));
  };

  const removeFromGroup = (groupIdx: number) => {
    if (disabled || counts[groupIdx] <= 0) return;
    playTone('click', soundEnabled);
    setCounts((prev) => prev.map((c, i) => (i === groupIdx ? c - 1 : c)));
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } = usePointerDrag<string>({
    disabled: disabled || remaining <= 0,
    onDrop: (_payload, zoneId) => {
      if (zoneId.startsWith('group-')) {
        const idx = Number(zoneId.replace('group-', ''));
        if (!Number.isNaN(idx)) addToGroup(idx);
      }
    },
    onTap: () => {
      // Quick-deal one item to the group with the fewest items
      if (remaining <= 0) return;
      let minIdx = 0;
      for (let i = 1; i < counts.length; i++) {
        if (counts[i] < counts[minIdx]) minIdx = i;
      }
      addToGroup(minIdx);
    },
  });

  const expectedEach = total / groups;

  const handleCheck = () => {
    const ok = remaining === 0 && counts.every((c) => c === expectedEach);
    onSubmit(ok);
  };

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

      <div className="text-center text-sm font-bold text-emerald-900">
        ✋ {pickText(UI_TEXT.equalSharingHint, language)}
      </div>

      {/* Source Pile (Draggable Items) */}
      <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wide text-amber-900">
            {pickText(UI_TEXT.equalSharingLeft, language)}
          </span>
          <span className="font-display text-xl font-bold text-amber-950 bg-white px-3 py-0.5 rounded-full border border-amber-300">
            {remaining} / {total}
          </span>
        </div>

        <div className="min-h-14 flex flex-wrap items-center justify-center gap-1.5">
          {remaining === 0 ? (
            <span className="text-sm font-extrabold text-emerald-700">
              ✓ {language === 'es' ? '¡Todos repartidos!' : 'All shared!'}
            </span>
          ) : (
            Array.from({ length: remaining }).map((_, idx) => (
              <div
                key={idx}
                role="button"
                tabIndex={disabled ? -1 : 0}
                onPointerDown={(e) =>
                  beginPointerDrag(
                    e,
                    'item',
                    `${emoji}`,
                    'bg-amber-300 border-amber-600 text-2xl'
                  )
                }
                className="touch-none select-none w-10 h-10 rounded-xl bg-white border-2 border-amber-300 shadow-2xs flex items-center justify-center text-2xl cursor-grab active:cursor-grabbing hover:scale-110 transition"
              >
                {emoji}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Target Baskets / Tables */}
      <div
        className={`grid gap-3 ${
          groups <= 2 ? 'grid-cols-2' : groups === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
        }`}
      >
        {counts.map((cnt, idx) => {
          const isHovered = hoveredZoneId === `group-${idx}`;
          return (
            <div
              key={idx}
              ref={registerDropZone(`group-${idx}`)}
              className={`rounded-2xl border-2 p-3 flex flex-col justify-between transition-all ${
                isHovered
                  ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-200 scale-[1.03]'
                  : 'border-sky-200 bg-sky-50/50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-sky-900">
                  {pickText(groupLabel, language)} {idx + 1}
                </span>
                <span className="font-display text-lg font-bold text-sky-950 bg-white px-2.5 py-0.5 rounded-lg border border-sky-200">
                  {cnt}
                </span>
              </div>

              <div className="min-h-16 bg-white/85 rounded-xl border border-dashed border-sky-300 p-2 flex flex-wrap items-center justify-center gap-1 mb-2.5">
                {cnt === 0 ? (
                  <span className="text-xs font-bold text-slate-300">0</span>
                ) : (
                  Array.from({ length: cnt }).map((_, i) => (
                    <span key={i} className="text-xl select-none">
                      {emoji}
                    </span>
                  ))
                )}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={disabled || cnt === 0}
                  onClick={() => removeFromGroup(idx)}
                  aria-label="Remove"
                  className="btn-tactile h-9 rounded-lg bg-white hover:bg-rose-50 disabled:opacity-35 border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={disabled || remaining === 0}
                  onClick={() => addToGroup(idx)}
                  aria-label="Add"
                  className="btn-tactile h-9 rounded-lg bg-white hover:bg-emerald-50 disabled:opacity-35 border border-slate-300 flex items-center justify-center text-slate-900 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={disabled || placedTotal === 0}
          onClick={() => {
            playTone('click', soundEnabled);
            setCounts(Array(groups).fill(0));
          }}
          className="btn-tactile inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-700 font-bold text-sm cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {pickText(UI_TEXT.base10Clear, language)}
        </button>
        <button
          type="button"
          disabled={disabled || remaining > 0}
          onClick={handleCheck}
          className="btn-tactile px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-lg border-b-4 border-emerald-700 cursor-pointer"
        >
          {pickText(UI_TEXT.checkAnswer, language)}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5) Mental Array & Mental Choice / Keypad
 * ========================================================================== */
function MentalMathBoard({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: FractionMentalGameProps) {
  const [wrongOptions, setWrongOptions] = useState<number[]>([]);
  const [answerText, setAnswerText] = useState('');

  useEffect(() => {
    setWrongOptions([]);
    setAnswerText('');
  }, [challenge.id]);

  const useKeypad = challenge.interaction === 'keypad';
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

      {useKeypad ? (
        <NumericKeypad
          value={answerText}
          onChange={setAnswerText}
          onSubmit={() => onSubmit(Number(answerText) === challenge.numericAnswer)}
          disabled={disabled}
          language={language}
          soundEnabled={soundEnabled}
        />
      ) : (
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
      )}
    </div>
  );
}
