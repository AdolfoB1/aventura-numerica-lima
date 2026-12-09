import { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, GripVertical, Minus, Plus, RotateCcw } from 'lucide-react';
import type { Base10Challenge, Language } from '../../types/curriculum';
import { pickText, UI_TEXT } from '../../i18n/translations';
import { playTone } from '../../utils/speech';
import { usePointerDrag } from './dnd/usePointerDrag';
import { DragOverlay } from './dnd/DragOverlay';

interface Base10GameProps {
  challenge: Base10Challenge;
  language: Language;
  soundEnabled: boolean;
  disabled: boolean;
  onSubmit: (isCorrect: boolean) => void;
}

type PlaceKey = 'UM' | 'C' | 'D' | 'U';

interface BlockDragPayload {
  kind: 'block';
  place: PlaceKey;
}

interface CardDragPayload {
  kind: 'card';
  cardIdx: number;
  value: number;
}

export function Base10Game({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: Base10GameProps) {
  if (challenge.mode === 'decompose_cards') {
    return (
      <DecomposeCardsBoard
        challenge={challenge}
        language={language}
        soundEnabled={soundEnabled}
        disabled={disabled}
        onSubmit={onSubmit}
      />
    );
  }

  return (
    <Base10BlocksBoard
      challenge={challenge}
      language={language}
      soundEnabled={soundEnabled}
      disabled={disabled}
      onSubmit={onSubmit}
    />
  );
}

/* ============================================================================
 * 1) Draggable Base-10 Blocks Board (build, regroup_add, regroup_sub)
 * ========================================================================== */
function Base10BlocksBoard({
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

  const adjust = (
    setter: React.Dispatch<React.SetStateAction<number>>,
    delta: number,
    max: number
  ) => {
    playTone('click', soundEnabled);
    setter((prev) => Math.max(0, Math.min(max, prev + delta)));
  };

  const addBlockToColumn = (place: PlaceKey) => {
    if (disabled) return;
    if (place === 'UM' && showUM) adjust(setUm, 1, 9);
    else if (place === 'C' && showC) adjust(setC, 1, 15);
    else if (place === 'D') adjust(setD, 1, 19);
    else if (place === 'U') adjust(setU, 1, 19);
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } =
    usePointerDrag<BlockDragPayload>({
      disabled,
      onDrop: (payload, zoneId) => {
        // Dropping a Ten rod into Units column ungroups it into 10 Ones!
        if (payload.place === 'D' && zoneId === 'col-U') {
          playTone('coin', soundEnabled);
          setU((prev) => Math.min(19, prev + 10));
          return;
        }
        // Dropping on matching column or general board adds to that block's place value
        if (zoneId === `col-${payload.place}` || zoneId.startsWith('col-')) {
          playTone('coin', soundEnabled);
          addBlockToColumn(payload.place);
        }
      },
      onTap: (payload) => {
        addBlockToColumn(payload.place);
      },
    });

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

  const handleUngroupTen = () => {
    if (d < 1 || u > 9) return;
    playTone('coin', soundEnabled);
    setD((prev) => prev - 1);
    setU((prev) => prev + 10);
  };

  const handleClear = () => {
    playTone('click', soundEnabled);
    setUm(0);
    setC(0);
    setD(0);
    setU(0);
  };

  const supplyBlocks: Array<{
    place: PlaceKey;
    label: string;
    short: string;
    badgeClass: string;
    visible: boolean;
  }> = [
    {
      place: 'UM',
      label: '1000 (UM)',
      short: '1000',
      badgeClass: 'bg-purple-500 border-purple-700 text-white',
      visible: showUM,
    },
    {
      place: 'C',
      label: '100 (C)',
      short: '100',
      badgeClass: 'bg-emerald-500 border-emerald-700 text-white',
      visible: showC,
    },
    {
      place: 'D',
      label: '10 (D)',
      short: '10',
      badgeClass: 'bg-sky-500 border-sky-700 text-white',
      visible: true,
    },
    {
      place: 'U',
      label: '1 (U)',
      short: '1',
      badgeClass: 'bg-amber-400 border-amber-600 text-amber-950',
      visible: true,
    },
  ];

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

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

      {/* Draggable Block Supply Tray */}
      <div className="bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-3.5">
        <div className="text-xs font-extrabold text-amber-900 uppercase tracking-wide mb-2.5">
          ✋ {pickText(UI_TEXT.base10DragBlocksHint, language)}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {supplyBlocks
            .filter((b) => b.visible)
            .map((b) => (
              <div
                key={b.place}
                role="button"
                tabIndex={disabled ? -1 : 0}
                onPointerDown={(e) =>
                  beginPointerDrag(e, { kind: 'block', place: b.place }, `+${b.label}`, b.badgeClass)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    addBlockToColumn(b.place);
                  }
                }}
                className={`touch-none select-none btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 border-b-4 font-display font-bold text-sm sm:text-base shadow-xs ${
                  b.badgeClass
                } ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}
              >
                <GripVertical className="w-4 h-4 opacity-75" />
                <span>{b.label}</span>
              </div>
            ))}
        </div>
      </div>

      {/* Interactive Place Value Columns (Drop Zones) */}
      <div
        className={`grid gap-3 ${
          showUM ? 'grid-cols-2 sm:grid-cols-4' : showC ? 'grid-cols-3' : 'grid-cols-2'
        }`}
      >
        {showUM && (
          <PlaceColumn
            dropRef={registerDropZone('col-UM')}
            isHovered={hoveredZoneId === 'col-UM'}
            label={pickText(UI_TEXT.base10Thousands, language)}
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
            dropRef={registerDropZone('col-C')}
            isHovered={hoveredZoneId === 'col-C'}
            label={pickText(UI_TEXT.base10Hundreds, language)}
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
          dropRef={registerDropZone('col-D')}
          isHovered={hoveredZoneId === 'col-D'}
          label={pickText(UI_TEXT.base10Tens, language)}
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
          dropRef={registerDropZone('col-U')}
          isHovered={hoveredZoneId === 'col-U'}
          label={pickText(UI_TEXT.base10Units, language)}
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

      {/* Physical Regrouping / Ungrouping (Canje) Action Buttons */}
      {(u >= 10 || (showC && d >= 10) || (challenge.mode === 'regroup_sub' && d >= 1 && u <= 9)) &&
        !disabled && (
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
            {challenge.mode === 'regroup_sub' && d >= 1 && u <= 9 && (
              <button
                type="button"
                onClick={handleUngroupTen}
                className="btn-tactile inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-extrabold text-sm border-b-4 border-indigo-300 cursor-pointer"
              >
                <ArrowRightLeft className="w-4 h-4" />
                {pickText(UI_TEXT.base10UngroupTenBtn, language)}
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

/* ============================================================================
 * 2) Draggable Place-Value Decomposition Cards (decompose_cards)
 * ========================================================================== */
function DecomposeCardsBoard({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: Base10GameProps) {
  const places: Array<{ key: PlaceKey; label: string; color: 'purple' | 'emerald' | 'sky' | 'amber' }> =
    useMemo(() => {
      const base: Array<{ key: PlaceKey; label: string; color: 'purple' | 'emerald' | 'sky' | 'amber' }> = [];
      if (challenge.maxPlace === 'UM') {
        base.push({ key: 'UM', label: pickText(UI_TEXT.base10Thousands, language), color: 'purple' });
      }
      if (challenge.maxPlace === 'UM' || challenge.maxPlace === 'C') {
        base.push({ key: 'C', label: pickText(UI_TEXT.base10Hundreds, language), color: 'emerald' });
      }
      base.push({ key: 'D', label: pickText(UI_TEXT.base10Tens, language), color: 'sky' });
      base.push({ key: 'U', label: pickText(UI_TEXT.base10Units, language), color: 'amber' });
      return base;
    }, [challenge.maxPlace, language]);

  const cardPool = useMemo(() => challenge.cardPool || [], [challenge.cardPool]);

  // Maps slot key -> index in cardPool
  const [placed, setPlaced] = useState<Partial<Record<PlaceKey, number>>>({});
  const [selectedCardIdx, setSelectedCardIdx] = useState<number | null>(null);

  useEffect(() => {
    setPlaced({});
    setSelectedCardIdx(null);
  }, [challenge.id]);

  const usedIndices = new Set(Object.values(placed).filter((v): v is number => typeof v === 'number'));

  const assignCardToSlot = (cardIdx: number, place: PlaceKey) => {
    if (disabled) return;
    playTone('coin', soundEnabled);
    setPlaced((prev) => {
      const next = { ...prev };
      // Remove card if already placed in another slot
      for (const k of Object.keys(next) as PlaceKey[]) {
        if (next[k] === cardIdx) delete next[k];
      }
      next[place] = cardIdx;
      return next;
    });
    setSelectedCardIdx(null);
  };

  const clearSlot = (place: PlaceKey) => {
    if (disabled) return;
    playTone('click', soundEnabled);
    setPlaced((prev) => {
      const next = { ...prev };
      delete next[place];
      return next;
    });
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } =
    usePointerDrag<CardDragPayload>({
      disabled,
      onDrop: (payload, zoneId) => {
        if (zoneId.startsWith('slot-')) {
          const place = zoneId.replace('slot-', '') as PlaceKey;
          assignCardToSlot(payload.cardIdx, place);
        }
      },
      onTap: (payload) => {
        if (usedIndices.has(payload.cardIdx)) return;
        playTone('click', soundEnabled);
        setSelectedCardIdx((curr) => (curr === payload.cardIdx ? null : payload.cardIdx));
      },
    });

  const builtSum = places.reduce((acc, p) => {
    const idx = placed[p.key];
    return acc + (typeof idx === 'number' ? cardPool[idx] : 0);
  }, 0);

  const allSlotsFilled = places.every((p) => typeof placed[p.key] === 'number');

  const checkAnswer = () => {
    const target = challenge.targetNumber;
    const expectedMap: Record<PlaceKey, number> = {
      UM: Math.floor(target / 1000) * 1000,
      C: Math.floor((target % 1000) / 100) * 100,
      D: Math.floor((target % 100) / 10) * 10,
      U: target % 10,
    };
    const exactPlaces = places.every((p) => {
      const idx = placed[p.key];
      return typeof idx === 'number' && cardPool[idx] === expectedMap[p.key];
    });
    onSubmit(exactPlaces && builtSum === target);
  };

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

      <div className="text-xs sm:text-sm font-extrabold text-sky-900">
        ✋ {pickText(UI_TEXT.base10DragCardsHint, language)}
      </div>

      {/* Place Value Drop Slots */}
      <div
        className={`grid gap-3 ${
          places.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : places.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
        }`}
      >
        {places.map((p) => {
          const cardIdx = placed[p.key];
          const val = typeof cardIdx === 'number' ? cardPool[cardIdx] : null;
          const isHovered = hoveredZoneId === `slot-${p.key}`;
          return (
            <div
              key={p.key}
              ref={registerDropZone(`slot-${p.key}`)}
              onClick={() => {
                if (disabled) return;
                if (selectedCardIdx !== null) {
                  assignCardToSlot(selectedCardIdx, p.key);
                } else if (val !== null) {
                  clearSlot(p.key);
                }
              }}
              className={`rounded-2xl border-2 p-3 text-center transition-all cursor-pointer ${
                COLOR_STYLES[p.color]
              } ${isHovered ? 'ring-4 ring-sky-400 scale-[1.03]' : ''} ${
                selectedCardIdx !== null && val === null ? 'ring-2 ring-amber-400 animate-pulse' : ''
              }`}
            >
              <div className="text-xs font-extrabold uppercase tracking-wide opacity-80 mb-2">
                {p.label}
              </div>
              <div
                className={`min-h-16 rounded-xl border-2 flex items-center justify-center font-display text-2xl font-bold transition ${
                  val !== null
                    ? 'bg-white border-sky-400 text-sky-950 shadow-sm'
                    : 'bg-white/60 border-dashed border-slate-300 text-slate-300'
                }`}
              >
                {val !== null ? val : '?'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Draggable Card Bank */}
      <div className="bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-4">
        <div className="flex flex-wrap justify-center gap-2.5">
          {cardPool.map((val, idx) => {
            const isUsed = usedIndices.has(idx);
            const isSelected = selectedCardIdx === idx;
            return (
              <div
                key={`${val}-${idx}`}
                role="button"
                tabIndex={disabled || isUsed ? -1 : 0}
                onPointerDown={(e) => {
                  if (isUsed) return;
                  beginPointerDrag(
                    e,
                    { kind: 'card', cardIdx: idx, value: val },
                    String(val),
                    'bg-sky-500 border-sky-700 text-white'
                  );
                }}
                className={`touch-none select-none btn-tactile px-5 py-3 rounded-2xl border-2 border-b-4 font-display text-xl font-bold transition ${
                  isUsed
                    ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed'
                    : isSelected
                      ? 'bg-amber-400 border-amber-600 text-amber-950 ring-2 ring-amber-500 cursor-pointer'
                      : 'bg-white hover:bg-sky-50 border-sky-300 text-sky-950 cursor-grab active:cursor-grabbing'
                }`}
              >
                {val}
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary & Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border-2 border-slate-200">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-bold text-slate-600">
            {pickText(UI_TEXT.base10YourNumber, language)}
          </span>
          <span className="font-display text-2xl font-bold text-sky-950 bg-white px-4 py-1 rounded-xl border-2 border-sky-200">
            {builtSum}
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              playTone('click', soundEnabled);
              setPlaced({});
              setSelectedCardIdx(null);
            }}
            className="btn-tactile inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {pickText(UI_TEXT.base10Clear, language)}
          </button>
          <button
            type="button"
            disabled={disabled || !allSlotsFilled}
            onClick={checkAnswer}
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
  dropRef: (el: HTMLElement | null) => void;
  isHovered: boolean;
  label: string;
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
  dropRef,
  isHovered,
  label,
  value,
  color,
  disabled,
  onAdd,
  onSub,
  renderBlocks,
}: PlaceColumnProps) {
  return (
    <div
      ref={dropRef}
      className={`rounded-2xl border-2 p-3 flex flex-col justify-between transition-all ${
        COLOR_STYLES[color]
      } ${isHovered ? 'ring-4 ring-sky-400 scale-[1.02] bg-white' : ''}`}
    >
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
          className="btn-tactile h-11 rounded-xl bg-white hover:bg-rose-50 disabled:opacity-35 border-2 border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
        >
          <Minus className="w-5 h-5" />
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onAdd}
          aria-label={`Add ${label}`}
          className="btn-tactile h-11 rounded-xl bg-white hover:bg-emerald-50 disabled:opacity-35 border-2 border-slate-300 flex items-center justify-center text-slate-900 font-bold cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
