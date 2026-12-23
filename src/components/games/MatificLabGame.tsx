import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Scale } from 'lucide-react';
import type {
  BalanceWeightChip,
  BucketSortItem,
  Language,
  MatificLabChallenge,
} from '../../types/curriculum';
import { formatSoles, pickText, UI_TEXT } from '../../i18n/translations';
import { playTone } from '../../utils/speech';
import { usePointerDrag } from './dnd/usePointerDrag';
import { DragOverlay } from './dnd/DragOverlay';

interface MatificLabGameProps {
  challenge: MatificLabChallenge;
  language: Language;
  soundEnabled: boolean;
  disabled: boolean;
  onSubmit: (isCorrect: boolean) => void;
}

export function MatificLabGame(props: MatificLabGameProps) {
  const { challenge } = props;

  if (challenge.submode === 'number_line') {
    return <NumberLineBoard {...props} />;
  }

  if (challenge.submode === 'balance_scale') {
    return <BalanceScaleBoard {...props} />;
  }

  if (challenge.submode === 'pattern_sequence') {
    return <PatternSequenceBoard {...props} />;
  }

  return <BucketSortBoard {...props} />;
}

function PatternSequenceBoard({
  challenge,
  soundEnabled,
  disabled,
  onSubmit,
}: MatificLabGameProps) {
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [challenge.id]);

  const items = challenge.patternItems ?? [];
  const options = challenge.patternOptions ?? [];
  const answer = challenge.patternAnswer ?? '';

  const handlePick = (opt: string) => {
    if (disabled) return;
    playTone('click', soundEnabled);
    setSelected(opt);
    onSubmit(opt === answer);
  };

  return (
    <div className="space-y-5">
      <div className="bg-indigo-50/80 border-2 border-indigo-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {items.map((tok, i) => {
          const isUnknown = tok === '?' || tok === 'x' || tok.includes('?');
          return (
            <div
              key={i}
              className={`min-w-[48px] px-3.5 py-2.5 rounded-2xl font-display font-bold text-center shadow-sm border-2 ${
                challenge.patternVisualKind === 'emoji' ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-2xl'
              } ${
                isUnknown
                  ? 'bg-amber-100 border-amber-400 text-amber-900 animate-pulse'
                  : 'bg-white border-indigo-200 text-indigo-950'
              }`}
            >
              {tok}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            disabled={disabled}
            onClick={() => handlePick(opt)}
            className={`py-3.5 px-4 rounded-2xl border-2 font-display font-bold transition-all cursor-pointer ${
              challenge.patternVisualKind === 'emoji' ? 'text-3xl' : 'text-xl'
            } ${
              selected === opt
                ? 'bg-indigo-100 border-indigo-500 text-indigo-900'
                : 'bg-white hover:bg-indigo-50 border-slate-200 text-slate-800'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 1) Interactive Number Line (Drag marker / tap ticks / bus jump buttons)
 * ========================================================================== */
function NumberLineBoard({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: MatificLabGameProps) {
  const min = challenge.lineMin ?? 0;
  const max = challenge.lineMax ?? 100;
  const step = challenge.lineStep ?? 1;
  const start = challenge.lineStart ?? min;
  const target = challenge.lineTarget ?? min;
  const format = challenge.lineFormat ?? 'integer';
  const denom = challenge.lineDenominator ?? 4;
  const markerEmoji = challenge.lineMarkerEmoji || '🚌';
  const jumpButtons = challenge.lineJumpButtons || [];

  const [pos, setPos] = useState(start);
  const [draggingTrack, setDraggingTrack] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPos(start);
    setDraggingTrack(false);
  }, [challenge.id, start]);

  const formatTick = (val: number): string => {
    if (format === 'fraction') {
      if (val === 0) return '0';
      if (val === denom) return '1';
      if (val === denom * 2) return '2';
      return `${val}/${denom}`;
    }
    if (format === 'decimal') {
      // Stored in tenths as integer (e.g., 14 => 1.4)
      return (val / 10).toFixed(1);
    }
    return String(val);
  };

  const clampAndSnap = (raw: number): number => {
    const snapped = Math.round((raw - min) / step) * step + min;
    return Math.max(min, Math.min(max, snapped));
  };

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el || disabled) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const nextVal = clampAndSnap(min + ratio * (max - min));
    if (nextVal !== pos) {
      playTone('click', soundEnabled);
      setPos(nextVal);
    }
  };

  useEffect(() => {
    if (!draggingTrack) return;
    const onMove = (e: PointerEvent) => updateFromClientX(e.clientX);
    const onUp = () => setDraggingTrack(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  });

  const percent = ((pos - min) / Math.max(1, max - min)) * 100;

  // Build readable major ticks (at most 11 labels so it never crowds)
  const totalSteps = Math.round((max - min) / step);
  const labelEvery = totalSteps <= 10 ? 1 : totalSteps <= 20 ? 2 : Math.ceil(totalSteps / 10);
  const ticks: number[] = [];
  for (let i = 0; i <= totalSteps; i++) {
    ticks.push(min + i * step);
  }

  const applyJump = (delta: number) => {
    if (disabled) return;
    const next = clampAndSnap(pos + delta);
    if (next !== pos) {
      playTone('coin', soundEnabled);
      setPos(next);
    }
  };

  const formatJumpLabel = (delta: number): string => {
    const sign = delta > 0 ? '+' : '−';
    const abs = Math.abs(delta);
    if (format === 'decimal') return `${sign}${(abs / 10).toFixed(1)}`;
    if (format === 'fraction') return `${sign}${abs}/${denom}`;
    return `${sign}${abs}`;
  };

  return (
    <div className="space-y-5">
      <div className="text-center text-sm font-bold text-sky-900">
        📏 {pickText(UI_TEXT.numberLineHint, language)}
      </div>

      {/* Number Line Canvas */}
      <div className="bg-sky-50/70 border-2 border-sky-200 rounded-2xl px-5 sm:px-8 pt-14 pb-8 select-none">
        <div
          ref={trackRef}
          onPointerDown={(e) => {
            if (disabled) return;
            e.preventDefault();
            setDraggingTrack(true);
            updateFromClientX(e.clientX);
          }}
          className="relative h-10 flex items-center cursor-pointer touch-none"
        >
          {/* Base Rail */}
          <div className="w-full h-3 rounded-full bg-sky-200 border border-sky-300 relative overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-75"
              style={{ width: `${percent}%` }}
            />
          </div>

          {/* Ticks */}
          {ticks.map((val, idx) => {
            const tickPct = ((val - min) / Math.max(1, max - min)) * 100;
            const showLabel = idx % labelEvery === 0 || idx === ticks.length - 1;
            const isStartTick = val === start && start !== min;
            return (
              <div
                key={val}
                className="absolute top-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center"
                style={{ left: `${tickPct}%` }}
              >
                <div
                  className={`-mt-2.5 w-0.5 ${
                    showLabel ? 'h-5 bg-sky-700' : 'h-3 bg-sky-400/70 mt-[-6px]'
                  }`}
                />
                {isStartTick && (
                  <span className="mt-0.5 text-[10px] font-black text-amber-600">▲</span>
                )}
                {showLabel && (
                  <span className="mt-2 text-xs font-extrabold text-sky-950 whitespace-nowrap">
                    {formatTick(val)}
                  </span>
                )}
              </div>
            );
          })}

          {/* Draggable Marker Handle */}
          <div
            className="absolute -top-11 -translate-x-1/2 flex flex-col items-center transition-all duration-75"
            style={{ left: `${percent}%` }}
          >
            <div className="px-2.5 py-0.5 rounded-full bg-sky-900 text-white font-display font-bold text-sm shadow-md whitespace-nowrap">
              {formatTick(pos)}
            </div>
            <div className="w-11 h-11 rounded-full bg-amber-300 border-3 border-amber-600 shadow-lg flex items-center justify-center text-2xl mt-0.5 cursor-grab active:cursor-grabbing">
              {markerEmoji}
            </div>
          </div>
        </div>
      </div>

      {/* Optional Jump Buttons (e.g. +10, +1, -1 for mental addition/subtraction jumps) */}
      {jumpButtons.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {jumpButtons.map((delta) => (
            <button
              key={delta}
              type="button"
              disabled={disabled}
              onClick={() => applyJump(delta)}
              className={`btn-tactile px-4 py-2.5 rounded-xl border-2 border-b-4 font-display font-bold text-base cursor-pointer disabled:opacity-40 ${
                delta > 0
                  ? 'bg-emerald-100 hover:bg-emerald-200 border-emerald-400 text-emerald-950'
                  : 'bg-rose-100 hover:bg-rose-200 border-rose-300 text-rose-950'
              }`}
            >
              {formatJumpLabel(delta)}
            </button>
          ))}
        </div>
      )}

      {/* Readout & Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border-2 border-slate-200">
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-bold text-slate-600">
            {pickText(UI_TEXT.numberLinePosition, language)}
          </span>
          <span className="font-display text-2xl font-bold text-sky-950 bg-white px-4 py-1 rounded-xl border-2 border-sky-200">
            {formatTick(pos)}
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            disabled={disabled || pos === start}
            onClick={() => {
              playTone('click', soundEnabled);
              setPos(start);
            }}
            className="btn-tactile inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-700 font-bold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {pickText(UI_TEXT.base10Clear, language)}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSubmit(pos === target)}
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
 * 2) Animated Physics Balance Scale (Drag weights to balance the beam)
 * ========================================================================== */
function BalanceScaleBoard({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: MatificLabGameProps) {
  const weights = useMemo(() => challenge.balanceWeights || [], [challenge.balanceWeights]);
  const targetValue = challenge.balanceTargetValue ?? 10;
  const format = challenge.balanceFormat ?? 'integer';
  const denom = challenge.balanceDenominator ?? 8;

  const [panChips, setPanChips] = useState<BalanceWeightChip[]>([]);

  useEffect(() => {
    setPanChips([]);
  }, [challenge.id]);

  const rightTotal = panChips.reduce((acc, w) => acc + w.value, 0);
  const diff = rightTotal - targetValue;
  const isBalanced = rightTotal === targetValue;

  // Tilt angle: negative = left heavier (right pan up), positive = right heavier (right pan down)
  const tiltDeg =
    rightTotal === 0
      ? -12
      : Math.max(-14, Math.min(14, (diff / Math.max(1, targetValue)) * 22));

  const formatVal = (v: number): string => {
    if (format === 'soles') return formatSoles(v);
    if (format === 'fraction') return `${v}/${denom}`;
    return String(v);
  };

  const addChipToPan = (chip: BalanceWeightChip) => {
    if (disabled || panChips.length >= 12) return;
    playTone('coin', soundEnabled);
    setPanChips((prev) => [...prev, chip]);
  };

  const removeChipAt = (idx: number) => {
    if (disabled) return;
    playTone('click', soundEnabled);
    setPanChips((prev) => prev.filter((_, i) => i !== idx));
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } =
    usePointerDrag<BalanceWeightChip>({
      disabled,
      onDrop: (chip, zoneId) => {
        if (zoneId === 'right-pan') {
          addChipToPan(chip);
        }
      },
      onTap: (chip) => {
        addChipToPan(chip);
      },
    });

  const statusText = isBalanced
    ? pickText(UI_TEXT.balanceBalanced, language)
    : diff < 0
      ? pickText(UI_TEXT.balanceTooLight, language)
      : pickText(UI_TEXT.balanceTooHeavy, language);

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

      <div className="text-center text-sm font-bold text-indigo-900">
        ⚖️ {pickText(UI_TEXT.balanceHint, language)}
      </div>

      {/* Animated Scale Visual */}
      <div className="bg-gradient-to-b from-indigo-50/70 to-amber-50/40 border-2 border-indigo-200 rounded-2xl p-4 sm:p-6">
        <div className="flex justify-center mb-3">
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold border ${
              isBalanced
                ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                : 'bg-amber-100 border-amber-300 text-amber-900'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            {statusText}
          </span>
        </div>

        {/* Tilting Beam + Two Pans */}
        <motion.div
          animate={{ rotate: tiltDeg }}
          transition={{ type: 'spring', stiffness: 170, damping: 16 }}
          className="origin-center"
        >
          <div className="grid grid-cols-2 gap-4 items-end">
            {/* Left Pan (Target) */}
            <div className="flex flex-col items-center">
              <div className="w-full min-h-24 rounded-2xl bg-white border-3 border-indigo-400 shadow-sm p-3 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl sm:text-3xl font-bold text-indigo-950">
                  {challenge.balanceLeftLabel}
                </span>
                {challenge.balanceUnit && (
                  <span className="text-xs font-bold text-slate-500 mt-0.5">
                    {pickText(challenge.balanceUnit, language)}
                  </span>
                )}
              </div>
              <div className="w-3 h-4 bg-indigo-400" />
            </div>

            {/* Right Pan (Drop Zone) */}
            <div className="flex flex-col items-center">
              <div
                ref={registerDropZone('right-pan')}
                className={`w-full min-h-24 rounded-2xl border-3 p-3 flex flex-col items-center justify-center transition-all ${
                  hoveredZoneId === 'right-pan'
                    ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200'
                    : isBalanced
                      ? 'bg-emerald-50/70 border-emerald-500 shadow-md'
                      : 'bg-white border-dashed border-amber-400'
                }`}
              >
                {panChips.length === 0 ? (
                  <span className="text-xs font-bold text-slate-400 text-center">
                    ✋ {language === 'es' ? 'Suelta pesas aquí' : 'Drop weights here'}
                  </span>
                ) : (
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {panChips.map((chip, idx) => (
                      <button
                        key={`${chip.id}-${idx}`}
                        type="button"
                        disabled={disabled}
                        onClick={() => removeChipAt(idx)}
                        title={language === 'es' ? 'Toca para quitar' : 'Tap to remove'}
                        className="btn-tactile px-2.5 py-1 rounded-xl bg-amber-300 border-2 border-amber-600 text-amber-950 font-display font-bold text-sm cursor-pointer"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                )}
                {panChips.length > 0 && (
                  <span className="text-[11px] font-extrabold text-slate-500 mt-1.5">
                    = {formatVal(rightTotal)}
                  </span>
                )}
              </div>
              <div className="w-3 h-4 bg-amber-500" />
            </div>
          </div>

          {/* Horizontal Balance Bar */}
          <div
            className={`w-full h-3 rounded-full shadow-xs ${
              isBalanced ? 'bg-emerald-500' : 'bg-slate-700'
            }`}
          />
        </motion.div>

        {/* Fulcrum Triangle Base */}
        <div className="flex justify-center">
          <div className="w-0 h-0 border-l-[22px] border-r-[22px] border-b-[24px] border-l-transparent border-r-transparent border-b-slate-700" />
        </div>
      </div>

      {/* Draggable Weights Tray */}
      <div className="bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-4">
        <div className="flex flex-wrap justify-center gap-2.5">
          {weights.map((chip) => (
            <div
              key={chip.id}
              role="button"
              tabIndex={disabled ? -1 : 0}
              onPointerDown={(e) =>
                beginPointerDrag(
                  e,
                  chip,
                  chip.label,
                  'bg-amber-400 border-amber-700 text-amber-950'
                )
              }
              className={`touch-none select-none btn-tactile px-4 py-2.5 rounded-2xl bg-white hover:bg-amber-100 border-2 border-b-4 border-amber-400 font-display text-lg font-bold text-amber-950 shadow-xs ${
                disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
              }`}
            >
              {chip.label}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={disabled || panChips.length === 0}
          onClick={() => {
            playTone('click', soundEnabled);
            setPanChips([]);
          }}
          className="btn-tactile inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-700 font-bold text-sm cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {pickText(UI_TEXT.base10Clear, language)}
        </button>
        <button
          type="button"
          disabled={disabled || panChips.length === 0}
          onClick={() => onSubmit(isBalanced)}
          className="btn-tactile px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-lg border-b-4 border-emerald-700 cursor-pointer"
        >
          {pickText(UI_TEXT.checkAnswer, language)}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3) Bucket Sort (Drag & Drop classification into 2 themed buckets)
 * ========================================================================== */
function BucketSortBoard({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: MatificLabGameProps) {
  const items = useMemo(() => challenge.sortItems || [], [challenge.sortItems]);
  const [assignments, setAssignments] = useState<Record<string, 'left' | 'right'>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  useEffect(() => {
    setAssignments({});
    setSelectedItemId(null);
  }, [challenge.id]);

  const assignItem = (itemId: string, bucket: 'left' | 'right') => {
    if (disabled) return;
    playTone('coin', soundEnabled);
    setAssignments((prev) => ({ ...prev, [itemId]: bucket }));
    setSelectedItemId(null);
  };

  const unassignItem = (itemId: string) => {
    if (disabled) return;
    playTone('click', soundEnabled);
    setAssignments((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } =
    usePointerDrag<BucketSortItem>({
      disabled,
      onDrop: (item, zoneId) => {
        if (zoneId === 'bucket-left') assignItem(item.id, 'left');
        else if (zoneId === 'bucket-right') assignItem(item.id, 'right');
      },
      onTap: (item) => {
        if (assignments[item.id]) return;
        playTone('click', soundEnabled);
        setSelectedItemId((curr) => (curr === item.id ? null : item.id));
      },
    });

  const leftItems = items.filter((it) => assignments[it.id] === 'left');
  const rightItems = items.filter((it) => assignments[it.id] === 'right');
  const unplacedItems = items.filter((it) => !assignments[it.id]);
  const allPlaced = items.length > 0 && unplacedItems.length === 0;

  const handleCheck = () => {
    const ok = items.every((it) => assignments[it.id] === it.bucket);
    onSubmit(ok);
  };

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

      <div className="text-center text-sm font-bold text-purple-900">
        🧺 {pickText(UI_TEXT.bucketSortHint, language)}
      </div>

      {/* Two Target Buckets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Left Bucket */}
        <div
          ref={registerDropZone('bucket-left')}
          onClick={() => {
            if (!disabled && selectedItemId) assignItem(selectedItemId, 'left');
          }}
          className={`rounded-2xl border-2 p-4 min-h-36 flex flex-col justify-between transition-all cursor-pointer ${
            hoveredZoneId === 'bucket-left'
              ? 'border-sky-500 bg-sky-100 ring-4 ring-sky-200 scale-[1.02]'
              : selectedItemId
                ? 'border-sky-400 bg-sky-50 ring-2 ring-amber-300'
                : 'border-sky-300 bg-sky-50/60'
          }`}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">{challenge.leftBucketEmoji || '🧺'}</span>
            <span className="font-display text-lg font-bold text-sky-950">
              {challenge.leftBucketTitle ? pickText(challenge.leftBucketTitle, language) : 'A'}
            </span>
          </div>

          <div className="flex-1 rounded-xl bg-white/85 border border-dashed border-sky-300 p-2.5 flex flex-wrap items-center justify-center gap-2">
            {leftItems.length === 0 ? (
              <span className="text-xs font-bold text-slate-400">
                {language === 'es' ? 'Arrastra aquí' : 'Drop here'}
              </span>
            ) : (
              leftItems.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  disabled={disabled}
                  onClick={(e) => {
                    e.stopPropagation();
                    unassignItem(it.id);
                  }}
                  className="btn-tactile px-3.5 py-1.5 rounded-xl bg-sky-500 text-white border-2 border-sky-700 font-display font-bold text-lg cursor-pointer"
                >
                  {it.label}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Bucket */}
        <div
          ref={registerDropZone('bucket-right')}
          onClick={() => {
            if (!disabled && selectedItemId) assignItem(selectedItemId, 'right');
          }}
          className={`rounded-2xl border-2 p-4 min-h-36 flex flex-col justify-between transition-all cursor-pointer ${
            hoveredZoneId === 'bucket-right'
              ? 'border-rose-500 bg-rose-100 ring-4 ring-rose-200 scale-[1.02]'
              : selectedItemId
                ? 'border-rose-400 bg-rose-50 ring-2 ring-amber-300'
                : 'border-rose-300 bg-rose-50/60'
          }`}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">{challenge.rightBucketEmoji || '📦'}</span>
            <span className="font-display text-lg font-bold text-rose-950">
              {challenge.rightBucketTitle ? pickText(challenge.rightBucketTitle, language) : 'B'}
            </span>
          </div>

          <div className="flex-1 rounded-xl bg-white/85 border border-dashed border-rose-300 p-2.5 flex flex-wrap items-center justify-center gap-2">
            {rightItems.length === 0 ? (
              <span className="text-xs font-bold text-slate-400">
                {language === 'es' ? 'Arrastra aquí' : 'Drop here'}
              </span>
            ) : (
              rightItems.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  disabled={disabled}
                  onClick={(e) => {
                    e.stopPropagation();
                    unassignItem(it.id);
                  }}
                  className="btn-tactile px-3.5 py-1.5 rounded-xl bg-rose-500 text-white border-2 border-rose-700 font-display font-bold text-lg cursor-pointer"
                >
                  {it.label}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Draggable Chips Pool */}
      <div className="bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-4 min-h-20 flex flex-wrap items-center justify-center gap-2.5">
        {unplacedItems.length === 0 ? (
          <span className="text-sm font-extrabold text-emerald-700">
            ✓ {language === 'es' ? '¡Todas las fichas clasificadas! Presiona Comprobar.' : 'All chips sorted! Press Check answer.'}
          </span>
        ) : (
          unplacedItems.map((item) => {
            const isSelected = selectedItemId === item.id;
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={disabled ? -1 : 0}
                onPointerDown={(e) =>
                  beginPointerDrag(
                    e,
                    item,
                    item.label,
                    'bg-purple-500 border-purple-700 text-white'
                  )
                }
                className={`touch-none select-none btn-tactile px-5 py-2.5 rounded-2xl border-2 border-b-4 font-display text-xl font-bold transition ${
                  isSelected
                    ? 'bg-amber-400 border-amber-600 text-amber-950 ring-2 ring-amber-500 cursor-pointer'
                    : 'bg-white hover:bg-purple-50 border-purple-300 text-purple-950 cursor-grab active:cursor-grabbing'
                }`}
              >
                {item.label}
              </div>
            );
          })
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={disabled || Object.keys(assignments).length === 0}
          onClick={() => {
            playTone('click', soundEnabled);
            setAssignments({});
            setSelectedItemId(null);
          }}
          className="btn-tactile inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-700 font-bold text-sm cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {pickText(UI_TEXT.base10Clear, language)}
        </button>
        <button
          type="button"
          disabled={disabled || !allPlaced}
          onClick={handleCheck}
          className="btn-tactile px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-lg border-b-4 border-emerald-700 cursor-pointer"
        >
          {pickText(UI_TEXT.checkAnswer, language)}
        </button>
      </div>
    </div>
  );
}
