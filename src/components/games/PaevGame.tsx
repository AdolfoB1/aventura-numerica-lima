import { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import type { Language, PaevChallenge, PaevOperator } from '../../types/curriculum';
import { pickText, UI_TEXT } from '../../i18n/translations';
import { playTone } from '../../utils/speech';
import { usePointerDrag } from './dnd/usePointerDrag';
import { DragOverlay } from './dnd/DragOverlay';
import { NumericKeypad } from './shared/NumericKeypad';

interface PaevGameProps {
  challenge: PaevChallenge;
  language: Language;
  soundEnabled: boolean;
  disabled: boolean;
  forceShowModel: boolean;
  onSubmit: (isCorrect: boolean) => void;
}

const PART_COLORS = {
  slate: 'bg-slate-800 text-white border-slate-900',
  sky: 'bg-sky-400 text-sky-950 border-sky-600',
  amber: 'bg-amber-300 text-amber-950 border-amber-500',
  emerald: 'bg-emerald-400 text-emerald-950 border-emerald-600',
  rose: 'bg-rose-300 text-rose-950 border-rose-500',
};

export function PaevGame(props: PaevGameProps) {
  const mode = props.challenge.interactionMode || 'choice';

  if (mode === 'bar_builder' && props.challenge.barSlots && props.challenge.barTokens) {
    return <PaevBarBuilder {...props} />;
  }

  if (mode === 'equation_builder' && props.challenge.equationSpec) {
    return <PaevEquationBuilder {...props} />;
  }

  if (mode === 'keypad') {
    return <PaevKeypadMode {...props} />;
  }

  return <PaevChoiceMode {...props} />;
}

/* ============================================================================
 * 1) Bar Model Drag & Drop Builder + Numeric Keypad
 * ========================================================================== */
interface TokenPayload {
  tokenIdx: number;
  label: string;
}

function PaevBarBuilder({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: PaevGameProps) {
  const slots = useMemo(() => challenge.barSlots || [], [challenge.barSlots]);
  const tokens = useMemo(() => challenge.barTokens || [], [challenge.barTokens]);

  const [placed, setPlaced] = useState<Record<string, number>>({});
  const [selectedTokenIdx, setSelectedTokenIdx] = useState<number | null>(null);
  const [answerText, setAnswerText] = useState('');

  useEffect(() => {
    setPlaced({});
    setSelectedTokenIdx(null);
    setAnswerText('');
  }, [challenge.id]);

  const usedTokens = new Set(Object.values(placed));

  const placeToken = (tokenIdx: number, slotId: string) => {
    if (disabled) return;
    playTone('coin', soundEnabled);
    setPlaced((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) {
        if (next[k] === tokenIdx) delete next[k];
      }
      next[slotId] = tokenIdx;
      return next;
    });
    setSelectedTokenIdx(null);
  };

  const clearSlot = (slotId: string) => {
    if (disabled) return;
    playTone('click', soundEnabled);
    setPlaced((prev) => {
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } =
    usePointerDrag<TokenPayload>({
      disabled,
      onDrop: (payload, zoneId) => {
        if (zoneId.startsWith('bar-')) {
          placeToken(payload.tokenIdx, zoneId.replace('bar-', ''));
        }
      },
      onTap: (payload) => {
        if (usedTokens.has(payload.tokenIdx)) return;
        playTone('click', soundEnabled);
        setSelectedTokenIdx((curr) => (curr === payload.tokenIdx ? null : payload.tokenIdx));
      },
    });

  const topSlot = slots.find((s) => s.isTop);
  const partSlots = slots.filter((s) => !s.isTop);
  const allSlotsFilled = slots.every((s) => typeof placed[s.slotId] === 'number');

  const handleCheck = () => {
    const barsCorrect = slots.every((s) => {
      const idx = placed[s.slotId];
      return typeof idx === 'number' && tokens[idx] === s.expectedValue;
    });
    const numCorrect = Number(answerText) === challenge.correctAnswer;
    onSubmit(barsCorrect && numCorrect);
  };

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

      <StoryBox challenge={challenge} language={language} />

      <div className="bg-sky-50/70 border-2 border-sky-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs sm:text-sm font-extrabold text-sky-900">
            ✋ {pickText(UI_TEXT.paevDragBarHint, language)}
          </span>
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              playTone('click', soundEnabled);
              setPlaced({});
              setSelectedTokenIdx(null);
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {pickText(UI_TEXT.base10Clear, language)}
          </button>
        </div>

        {/* Top Bar Slot */}
        {topSlot && (
          <div
            ref={registerDropZone(`bar-${topSlot.slotId}`)}
            onClick={() => {
              if (disabled) return;
              if (selectedTokenIdx !== null) placeToken(selectedTokenIdx, topSlot.slotId);
              else if (typeof placed[topSlot.slotId] === 'number') clearSlot(topSlot.slotId);
            }}
            className={`w-full rounded-xl bg-slate-800 text-white px-4 py-3 flex items-center justify-between font-bold text-sm transition cursor-pointer ${
              hoveredZoneId === `bar-${topSlot.slotId}` ? 'ring-4 ring-amber-400 scale-[1.01]' : ''
            }`}
          >
            <span>{pickText(topSlot.label, language)}</span>
            <span
              className={`min-w-16 text-center px-3 py-1 rounded-lg font-display text-lg font-bold ${
                typeof placed[topSlot.slotId] === 'number'
                  ? 'bg-amber-400 text-amber-950'
                  : 'bg-slate-700 border border-dashed border-slate-400 text-slate-300'
              }`}
            >
              {typeof placed[topSlot.slotId] === 'number' ? tokens[placed[topSlot.slotId]] : '___'}
            </span>
          </div>
        )}

        {/* Part Slots */}
        <div className="flex flex-wrap gap-2">
          {partSlots.map((slot) => {
            const idx = placed[slot.slotId];
            const val = typeof idx === 'number' ? tokens[idx] : null;
            const isHovered = hoveredZoneId === `bar-${slot.slotId}`;
            return (
              <div
                key={slot.slotId}
                ref={registerDropZone(`bar-${slot.slotId}`)}
                onClick={() => {
                  if (disabled) return;
                  if (selectedTokenIdx !== null) placeToken(selectedTokenIdx, slot.slotId);
                  else if (val !== null) clearSlot(slot.slotId);
                }}
                className={`flex-1 min-w-28 rounded-xl border-2 px-3 py-2.5 text-center transition cursor-pointer ${
                  PART_COLORS[slot.color]
                } ${isHovered ? 'ring-4 ring-sky-500 scale-[1.03]' : ''} ${
                  selectedTokenIdx !== null && val === null ? 'ring-2 ring-amber-500 animate-pulse' : ''
                }`}
              >
                <div className="text-xs font-bold opacity-90">{pickText(slot.label, language)}</div>
                <div
                  className={`mt-1.5 min-h-9 rounded-lg flex items-center justify-center font-display text-xl font-bold ${
                    val !== null
                      ? 'bg-white/95 text-slate-900 shadow-xs'
                      : 'bg-white/40 border border-dashed border-black/25 text-black/40'
                  }`}
                >
                  {val !== null ? val : '___'}
                </div>
              </div>
            );
          })}
        </div>

        {/* Draggable Chips */}
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {tokens.map((tok, idx) => {
            const isUsed = usedTokens.has(idx);
            const isSelected = selectedTokenIdx === idx;
            return (
              <div
                key={`${tok}-${idx}`}
                role="button"
                tabIndex={disabled || isUsed ? -1 : 0}
                onPointerDown={(e) => {
                  if (isUsed) return;
                  beginPointerDrag(
                    e,
                    { tokenIdx: idx, label: tok },
                    tok,
                    'bg-amber-300 border-amber-600 text-amber-950'
                  );
                }}
                className={`touch-none select-none btn-tactile px-4 py-2 rounded-xl border-2 border-b-4 font-display text-lg font-bold transition ${
                  isUsed
                    ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed'
                    : isSelected
                      ? 'bg-amber-400 border-amber-600 text-amber-950 ring-2 ring-amber-500 cursor-pointer'
                      : 'bg-white hover:bg-amber-50 border-sky-300 text-sky-950 cursor-grab active:cursor-grabbing'
                }`}
              >
                {tok}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 2: Numeric Keypad */}
      <NumericKeypad
        value={answerText}
        onChange={setAnswerText}
        onSubmit={handleCheck}
        disabled={disabled}
        canSubmit={allSlotsFilled}
        unitLabel={pickText(challenge.unit, language)}
        language={language}
        soundEnabled={soundEnabled}
      />
    </div>
  );
}

/* ============================================================================
 * 2) Equation Builder (Drag & Drop numbers + operator) + Numeric Keypad
 * ========================================================================== */
type EqChipPayload =
  | { kind: 'num'; idx: number; value: number }
  | { kind: 'op'; op: PaevOperator };

function PaevEquationBuilder({
  challenge,
  language,
  soundEnabled,
  disabled,
  forceShowModel,
  onSubmit,
}: PaevGameProps) {
  const spec = challenge.equationSpec!;
  const [leftIdx, setLeftIdx] = useState<number | null>(null);
  const [rightIdx, setRightIdx] = useState<number | null>(null);
  const [op, setOp] = useState<PaevOperator | null>(null);
  const [selectedChip, setSelectedChip] = useState<EqChipPayload | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [showModel, setShowModel] = useState(false);

  useEffect(() => {
    setLeftIdx(null);
    setRightIdx(null);
    setOp(null);
    setSelectedChip(null);
    setAnswerText('');
    setShowModel(false);
  }, [challenge.id]);

  const assignChip = (payload: EqChipPayload, zoneId: string) => {
    if (disabled) return;
    if (payload.kind === 'num') {
      if (zoneId === 'eq-left') {
        playTone('coin', soundEnabled);
        if (rightIdx === payload.idx) setRightIdx(null);
        setLeftIdx(payload.idx);
        setSelectedChip(null);
      } else if (zoneId === 'eq-right') {
        playTone('coin', soundEnabled);
        if (leftIdx === payload.idx) setLeftIdx(null);
        setRightIdx(payload.idx);
        setSelectedChip(null);
      }
    } else if (payload.kind === 'op' && zoneId === 'eq-op') {
      playTone('coin', soundEnabled);
      setOp(payload.op);
      setSelectedChip(null);
    }
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } =
    usePointerDrag<EqChipPayload>({
      disabled,
      onDrop: assignChip,
      onTap: (payload) => {
        playTone('click', soundEnabled);
        if (payload.kind === 'op') {
          setOp(payload.op);
          setSelectedChip(null);
          return;
        }
        if (leftIdx === null) {
          setLeftIdx(payload.idx);
        } else if (rightIdx === null && leftIdx !== payload.idx) {
          setRightIdx(payload.idx);
        } else {
          setSelectedChip(payload);
        }
      },
    });

  const leftVal = leftIdx !== null ? spec.numberChoices[leftIdx] : null;
  const rightVal = rightIdx !== null ? spec.numberChoices[rightIdx] : null;
  const eqComplete = leftVal !== null && rightVal !== null && op !== null;

  const handleCheck = () => {
    if (leftVal === null || rightVal === null || op === null) return;
    const opOk = op === spec.operator;
    const numsOk =
      (leftVal === spec.left && rightVal === spec.right) ||
      (Boolean(spec.commutative) && leftVal === spec.right && rightVal === spec.left);
    const ansOk = Number(answerText) === challenge.correctAnswer;
    onSubmit(opOk && numsOk && ansOk);
  };

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

      <StoryBox challenge={challenge} language={language} />

      <BarModelToggle
        challenge={challenge}
        language={language}
        soundEnabled={soundEnabled}
        visible={showModel || forceShowModel}
        onToggle={() => setShowModel((v) => !v)}
      />

      {/* Equation Drop Slots */}
      <div className="bg-indigo-50/70 border-2 border-indigo-200 rounded-2xl p-4 space-y-4">
        <div className="text-xs sm:text-sm font-extrabold text-indigo-950">
          ✋ {pickText(UI_TEXT.paevDragEquationHint, language)}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {/* Left Operand Slot */}
          <div
            ref={registerDropZone('eq-left')}
            onClick={() => {
              if (disabled) return;
              if (selectedChip?.kind === 'num') assignChip(selectedChip, 'eq-left');
              else if (leftIdx !== null) {
                playTone('click', soundEnabled);
                setLeftIdx(null);
              }
            }}
            className={`min-w-20 h-14 px-3 rounded-2xl border-2 flex items-center justify-center font-display text-2xl font-bold cursor-pointer transition ${
              hoveredZoneId === 'eq-left'
                ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-200'
                : leftVal !== null
                  ? 'border-sky-500 bg-white text-sky-950 shadow-xs'
                  : 'border-dashed border-sky-400 bg-white/60 text-slate-400'
            }`}
          >
            {leftVal !== null ? leftVal : '?'}
          </div>

          {/* Operator Slot */}
          <div
            ref={registerDropZone('eq-op')}
            onClick={() => {
              if (disabled) return;
              if (selectedChip?.kind === 'op') assignChip(selectedChip, 'eq-op');
              else if (op !== null) {
                playTone('click', soundEnabled);
                setOp(null);
              }
            }}
            className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-display text-2xl font-bold cursor-pointer transition ${
              hoveredZoneId === 'eq-op'
                ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-200'
                : op !== null
                  ? 'border-amber-500 bg-amber-300 text-amber-950 shadow-xs'
                  : 'border-dashed border-amber-400 bg-white/60 text-slate-400'
            }`}
          >
            {op ?? '○'}
          </div>

          {/* Right Operand Slot */}
          <div
            ref={registerDropZone('eq-right')}
            onClick={() => {
              if (disabled) return;
              if (selectedChip?.kind === 'num') assignChip(selectedChip, 'eq-right');
              else if (rightIdx !== null) {
                playTone('click', soundEnabled);
                setRightIdx(null);
              }
            }}
            className={`min-w-20 h-14 px-3 rounded-2xl border-2 flex items-center justify-center font-display text-2xl font-bold cursor-pointer transition ${
              hoveredZoneId === 'eq-right'
                ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-200'
                : rightVal !== null
                  ? 'border-sky-500 bg-white text-sky-950 shadow-xs'
                  : 'border-dashed border-sky-400 bg-white/60 text-slate-400'
            }`}
          >
            {rightVal !== null ? rightVal : '?'}
          </div>

          <span className="font-display text-2xl font-bold text-indigo-700">=</span>

          <div className="min-w-20 h-14 px-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 flex items-center justify-center font-display text-2xl font-bold text-emerald-900">
            {answerText || '?'}
          </div>
        </div>

        {/* Draggable Numbers & Operators */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <div className="flex flex-wrap gap-2">
            {spec.numberChoices.map((num, idx) => {
              const used = leftIdx === idx || rightIdx === idx;
              return (
                <div
                  key={`${num}-${idx}`}
                  role="button"
                  tabIndex={disabled || used ? -1 : 0}
                  onPointerDown={(e) => {
                    if (used) return;
                    beginPointerDrag(
                      e,
                      { kind: 'num', idx, value: num },
                      String(num),
                      'bg-sky-500 border-sky-700 text-white'
                    );
                  }}
                  className={`touch-none select-none btn-tactile px-4 py-2 rounded-xl border-2 border-b-4 font-display text-xl font-bold ${
                    used
                      ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed'
                      : 'bg-white hover:bg-sky-50 border-sky-300 text-sky-950 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  {num}
                </div>
              );
            })}
          </div>

          <div className="h-6 w-px bg-indigo-200 hidden sm:block" />

          <div className="flex flex-wrap gap-2">
            {spec.operatorChoices.map((symbol) => (
              <div
                key={symbol}
                role="button"
                tabIndex={disabled ? -1 : 0}
                onPointerDown={(e) =>
                  beginPointerDrag(
                    e,
                    { kind: 'op', op: symbol },
                    symbol,
                    'bg-amber-400 border-amber-600 text-amber-950'
                  )
                }
                className="touch-none select-none btn-tactile w-12 h-12 rounded-full border-2 border-b-4 bg-amber-100 hover:bg-amber-200 border-amber-400 font-display text-2xl font-bold text-amber-950 flex items-center justify-center cursor-grab active:cursor-grabbing"
              >
                {symbol}
              </div>
            ))}
          </div>
        </div>
      </div>

      <NumericKeypad
        value={answerText}
        onChange={setAnswerText}
        onSubmit={handleCheck}
        disabled={disabled}
        canSubmit={eqComplete}
        unitLabel={pickText(challenge.unit, language)}
        language={language}
        soundEnabled={soundEnabled}
      />
    </div>
  );
}

/* ============================================================================
 * 3) Direct Numeric Keypad Mode
 * ========================================================================== */
function PaevKeypadMode({
  challenge,
  language,
  soundEnabled,
  disabled,
  forceShowModel,
  onSubmit,
}: PaevGameProps) {
  const [showModel, setShowModel] = useState(false);
  const [answerText, setAnswerText] = useState('');

  useEffect(() => {
    setShowModel(false);
    setAnswerText('');
  }, [challenge.id]);

  return (
    <div className="space-y-4">
      <StoryBox challenge={challenge} language={language} />

      <BarModelToggle
        challenge={challenge}
        language={language}
        soundEnabled={soundEnabled}
        visible={showModel || forceShowModel}
        onToggle={() => setShowModel((v) => !v)}
      />

      <NumericKeypad
        value={answerText}
        onChange={setAnswerText}
        onSubmit={() => onSubmit(Number(answerText) === challenge.correctAnswer)}
        disabled={disabled}
        unitLabel={pickText(challenge.unit, language)}
        language={language}
        soundEnabled={soundEnabled}
      />
    </div>
  );
}

/* ============================================================================
 * 4) Classic Multiple Choice Mode (occasional variety)
 * ========================================================================== */
function PaevChoiceMode({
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
      <StoryBox challenge={challenge} language={language} />

      <BarModelToggle
        challenge={challenge}
        language={language}
        soundEnabled={soundEnabled}
        visible={showModel || forceShowModel}
        onToggle={() => setShowModel((v) => !v)}
      />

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

/* ============================================================================
 * Shared PAEV subcomponents
 * ========================================================================== */
function StoryBox({ challenge, language }: { challenge: PaevChallenge; language: Language }) {
  return (
    <div className="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-2">
      <p className="text-slate-800 text-base sm:text-lg font-bold leading-relaxed">
        {pickText(challenge.story, language)}
      </p>
      <p className="font-display text-lg sm:text-xl font-bold text-emerald-900">
        ❓ {pickText(challenge.question, language)}
      </p>
    </div>
  );
}

function BarModelToggle({
  challenge,
  language,
  soundEnabled,
  visible,
  onToggle,
}: {
  challenge: PaevChallenge;
  language: Language;
  soundEnabled: boolean;
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={() => {
          playTone('click', soundEnabled);
          onToggle();
        }}
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-sky-800 bg-sky-100 hover:bg-sky-200 px-3.5 py-2 rounded-full cursor-pointer"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        {visible
          ? pickText(UI_TEXT.paevHideModel, language)
          : pickText(UI_TEXT.paevShowModel, language)}
      </button>

      {visible && (
        <div className="mt-3 p-4 rounded-2xl bg-white border-2 border-sky-200 shadow-xs space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wide text-sky-700">
            📊 {pickText(UI_TEXT.paevBarModelTitle, language)}
          </div>

          <div className="w-full rounded-xl bg-slate-800 text-white px-4 py-2 flex items-center justify-between font-bold text-sm">
            <span>{pickText(challenge.barModel.topLabel, language)}</span>
            <span className="font-display text-lg text-amber-300">
              {challenge.barModel.topValue}
            </span>
          </div>

          <div className="flex gap-2">
            {challenge.barModel.parts.map((part, idx) => (
              <div
                key={idx}
                className={`flex-1 rounded-xl border-2 px-3 py-2.5 text-center ${
                  PART_COLORS[part.color]
                } ${part.isUnknown ? 'ring-2 ring-offset-1 ring-amber-400 animate-pulse' : ''}`}
              >
                <div className="text-xs font-bold opacity-90">{pickText(part.label, language)}</div>
                <div className="font-display text-xl font-bold mt-0.5">{part.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
