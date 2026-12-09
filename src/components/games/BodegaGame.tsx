import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import type { BodegaCatalogItem, BodegaChallenge, Language } from '../../types/curriculum';
import { formatSoles, pickText, UI_TEXT } from '../../i18n/translations';
import { playTone } from '../../utils/speech';
import { usePointerDrag } from './dnd/usePointerDrag';
import { DragOverlay } from './dnd/DragOverlay';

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

export function BodegaGame(props: BodegaGameProps) {
  if (props.challenge.mode === 'price_sort') {
    return <PriceSortBoard {...props} />;
  }
  if (props.challenge.mode === 'cart_budget') {
    return <CartBudgetBoard {...props} />;
  }
  return <MoneyTrayBoard {...props} />;
}

/* ============================================================================
 * 1) Draggable Peruvian Bills & Coins Board (pay_exact & give_change)
 * ========================================================================== */
function MoneyTrayBoard({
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

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } =
    usePointerDrag<Denomination>({
      disabled,
      onDrop: (denom, zoneId) => {
        if (zoneId === 'money-tray') {
          addMoney(denom);
        }
      },
      onTap: (denom) => {
        addMoney(denom);
      },
    });

  const isHoveringTray = hoveredZoneId === 'money-tray';

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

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

      {/* Money Tray (Drop Zone) */}
      <div
        ref={registerDropZone('money-tray')}
        className={`bg-white rounded-2xl border-2 p-4 transition-all ${
          isHoveringTray
            ? 'border-emerald-500 ring-4 ring-emerald-200 bg-emerald-50/30 scale-[1.01]'
            : 'border-sky-200'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="font-bold text-sm text-sky-900">
            🧺 {pickText(UI_TEXT.bodegaTrayTitle, language)}
          </span>
          <span className="font-display text-2xl font-bold text-sky-950 bg-sky-50 px-3.5 py-1 rounded-xl border border-sky-200">
            {formatSoles(trayCents)}
          </span>
        </div>

        <div
          className={`min-h-24 p-3 rounded-xl border-2 border-dashed flex flex-wrap items-center gap-2 transition ${
            isHoveringTray
              ? 'bg-emerald-50 border-emerald-400'
              : 'bg-sky-50/60 border-sky-300'
          }`}
        >
          {tray.length === 0 ? (
            <span className="text-xs font-bold text-slate-400 mx-auto">
              ✋ {pickText(UI_TEXT.bodegaDropHere, language)}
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
                  item.kind === 'bill'
                    ? 'px-3 py-1.5 rounded-lg'
                    : 'w-11 h-11 rounded-full flex items-center justify-center'
                }`}
              >
                {item.label}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Cash Register Denominations (Draggable + Tappable) */}
      <div>
        <div className="text-xs font-extrabold text-slate-500 uppercase tracking-wide mb-2">
          ✋ {pickText(UI_TEXT.bodegaTapToAdd, language)}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {denominations.map((d) => (
            <div
              key={d.label}
              role="button"
              tabIndex={disabled ? -1 : 0}
              onPointerDown={(e) => beginPointerDrag(e, d, d.label, d.style)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  addMoney(d);
                }
              }}
              className={`touch-none select-none btn-tactile font-display font-bold border-2 border-b-4 shadow-xs ${
                d.style
              } ${
                d.kind === 'bill'
                  ? 'px-4 py-3 rounded-xl text-base min-w-20 text-center'
                  : 'w-14 h-14 rounded-full text-sm flex items-center justify-center'
              } ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}
            >
              {d.label}
            </div>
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

/* ============================================================================
 * 2) Drag & Drop Price Ordering (price_sort — ideal for Soles & decimals!)
 * ========================================================================== */
function PriceSortBoard({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: BodegaGameProps) {
  const items = useMemo(() => challenge.catalogItems || [], [challenge.catalogItems]);
  const [slots, setSlots] = useState<Array<string | null>>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    setSlots(Array(items.length).fill(null));
    setSelectedId(null);
  }, [challenge.id, items.length]);

  const placedIds = new Set(slots.filter((id): id is string => Boolean(id)));

  const placeInSlot = (itemId: string, slotIdx: number) => {
    if (disabled) return;
    playTone('coin', soundEnabled);
    setSlots((prev) => {
      const next = prev.map((v) => (v === itemId ? null : v));
      next[slotIdx] = itemId;
      return next;
    });
    setSelectedId(null);
  };

  const removeFromSlot = (slotIdx: number) => {
    if (disabled) return;
    playTone('click', soundEnabled);
    setSlots((prev) => prev.map((v, i) => (i === slotIdx ? null : v)));
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } =
    usePointerDrag<BodegaCatalogItem>({
      disabled,
      onDrop: (item, zoneId) => {
        if (zoneId.startsWith('sort-')) {
          const idx = Number(zoneId.replace('sort-', ''));
          if (!Number.isNaN(idx)) placeInSlot(item.id, idx);
        }
      },
      onTap: (item) => {
        if (placedIds.has(item.id)) return;
        playTone('click', soundEnabled);
        // Quick-place into first empty slot if none selected, or select
        const firstEmpty = slots.findIndex((s) => s === null);
        if (selectedId === item.id) {
          setSelectedId(null);
        } else if (firstEmpty !== -1) {
          setSelectedId(item.id);
        }
      },
    });

  const allFilled = slots.length > 0 && slots.every((s) => s !== null);

  const handleCheck = () => {
    const placedItems = slots.map((id) => items.find((it) => it.id === id)!);
    let ascending = true;
    for (let i = 1; i < placedItems.length; i++) {
      if (placedItems[i].priceCents < placedItems[i - 1].priceCents) {
        ascending = false;
        break;
      }
    }
    onSubmit(ascending);
  };

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

      <div className="text-xs sm:text-sm font-extrabold text-amber-950 flex items-center justify-between flex-wrap gap-2">
        <span>✋ {pickText(UI_TEXT.bodegaSortHint, language)}</span>
        <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
          {pickText(UI_TEXT.bodegaLowest, language)}
          <ArrowRight className="w-3.5 h-3.5" />
          {pickText(UI_TEXT.bodegaHighest, language)}
        </span>
      </div>

      {/* Ordered Drop Slots */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {slots.map((itemId, idx) => {
          const item = items.find((i) => i.id === itemId);
          const isHovered = hoveredZoneId === `sort-${idx}`;
          return (
            <div
              key={idx}
              ref={registerDropZone(`sort-${idx}`)}
              onClick={() => {
                if (disabled) return;
                if (selectedId) {
                  placeInSlot(selectedId, idx);
                } else if (item) {
                  removeFromSlot(idx);
                }
              }}
              className={`min-h-28 rounded-2xl border-2 p-3 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                isHovered
                  ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-200 scale-[1.03]'
                  : item
                    ? 'border-sky-400 bg-sky-50 shadow-xs'
                    : selectedId
                      ? 'border-amber-400 bg-amber-50/50 border-dashed animate-pulse'
                      : 'border-slate-300 bg-slate-50 border-dashed'
              }`}
            >
              <span className="text-[11px] font-extrabold uppercase text-slate-400 mb-1">
                #{idx + 1}
              </span>
              {item ? (
                <>
                  <span className="text-3xl">{item.emoji}</span>
                  <span className="font-display text-lg font-bold text-sky-950 mt-1">
                    {formatSoles(item.priceCents)}
                  </span>
                  <span className="text-[11px] font-bold text-slate-600 line-clamp-1">
                    {pickText(item.name, language)}
                  </span>
                </>
              ) : (
                <span className="text-xs font-bold text-slate-400">?</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Draggable Product Price Cards */}
      <div className="bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-4">
        <div className="flex flex-wrap justify-center gap-3">
          {items.map((item) => {
            const isPlaced = placedIds.has(item.id);
            const isSelected = selectedId === item.id;
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={disabled || isPlaced ? -1 : 0}
                onPointerDown={(e) => {
                  if (isPlaced) return;
                  beginPointerDrag(
                    e,
                    item,
                    `${item.emoji} ${formatSoles(item.priceCents)}`,
                    'bg-amber-300 border-amber-600 text-amber-950'
                  );
                }}
                className={`touch-none select-none btn-tactile px-4 py-3 rounded-2xl border-2 border-b-4 flex flex-col items-center min-w-28 transition ${
                  isPlaced
                    ? 'bg-slate-100 border-slate-200 opacity-35 cursor-not-allowed'
                    : isSelected
                      ? 'bg-amber-300 border-amber-600 ring-2 ring-amber-400 cursor-pointer'
                      : 'bg-white hover:bg-amber-50 border-amber-300 cursor-grab active:cursor-grabbing'
                }`}
              >
                <span className="text-3xl">{item.emoji}</span>
                <span className="font-display text-lg font-bold text-amber-950">
                  {formatSoles(item.priceCents)}
                </span>
                <span className="text-[11px] font-bold text-slate-600 text-center">
                  {pickText(item.name, language)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            playTone('click', soundEnabled);
            setSlots(Array(items.length).fill(null));
            setSelectedId(null);
          }}
          className="btn-tactile inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-sm cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          {pickText(UI_TEXT.base10Clear, language)}
        </button>
        <button
          type="button"
          disabled={disabled || !allFilled}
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
 * 3) Drag & Drop Budget Shopping Cart (cart_budget)
 * ========================================================================== */
function CartBudgetBoard({
  challenge,
  language,
  soundEnabled,
  disabled,
  onSubmit,
}: BodegaGameProps) {
  const catalog = useMemo(() => challenge.catalogItems || [], [challenge.catalogItems]);
  const [cartIds, setCartIds] = useState<string[]>([]);

  useEffect(() => {
    setCartIds([]);
  }, [challenge.id]);

  const cartItems = cartIds
    .map((id) => catalog.find((it) => it.id === id))
    .filter((it): it is BodegaCatalogItem => Boolean(it));

  const cartTotalCents = cartItems.reduce((acc, it) => acc + it.priceCents, 0);

  const toggleItem = (item: BodegaCatalogItem) => {
    if (disabled) return;
    if (cartIds.includes(item.id)) {
      playTone('click', soundEnabled);
      setCartIds((prev) => prev.filter((id) => id !== item.id));
    } else {
      playTone('coin', soundEnabled);
      setCartIds((prev) => [...prev, item.id]);
    }
  };

  const { dragState, hoveredZoneId, registerDropZone, beginPointerDrag } =
    usePointerDrag<BodegaCatalogItem>({
      disabled,
      onDrop: (item, zoneId) => {
        if (zoneId === 'shopping-cart' && !cartIds.includes(item.id)) {
          playTone('coin', soundEnabled);
          setCartIds((prev) => [...prev, item.id]);
        }
      },
      onTap: (item) => {
        toggleItem(item);
      },
    });

  const isHoveringCart = hoveredZoneId === 'shopping-cart';

  return (
    <div className="space-y-4">
      <DragOverlay dragState={dragState} />

      {/* Target Budget Banner */}
      <div className="bg-gradient-to-r from-emerald-50 to-sky-50 border-2 border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-extrabold text-emerald-950">
          ✋ {pickText(UI_TEXT.bodegaCartHint, language)}
        </div>
        <span className="px-4 py-1.5 rounded-full bg-emerald-600 text-white font-display text-lg font-bold">
          {pickText(UI_TEXT.bodegaBudgetTarget, language)} {formatSoles(challenge.targetCents)}
        </span>
      </div>

      {/* Shopping Cart Drop Zone */}
      <div
        ref={registerDropZone('shopping-cart')}
        className={`rounded-2xl border-2 p-4 transition-all ${
          isHoveringCart
            ? 'border-emerald-500 ring-4 ring-emerald-200 bg-emerald-50/40'
            : 'border-sky-200 bg-white'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="inline-flex items-center gap-1.5 font-bold text-sm text-sky-900">
            <ShoppingCart className="w-4 h-4 text-sky-600" />
            {pickText(UI_TEXT.bodegaCartTitle, language)}
          </span>
          <span className="font-display text-2xl font-bold text-sky-950 bg-sky-50 px-3.5 py-1 rounded-xl border border-sky-200">
            {formatSoles(cartTotalCents)}
          </span>
        </div>

        <div className="min-h-20 p-3 rounded-xl border-2 border-dashed border-sky-300 bg-sky-50/60 flex flex-wrap items-center gap-2">
          {cartItems.length === 0 ? (
            <span className="text-xs font-bold text-slate-400 mx-auto">
              🛒 {pickText(UI_TEXT.bodegaDropHere, language)}
            </span>
          ) : (
            cartItems.map((it) => (
              <button
                key={it.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleItem(it)}
                className="btn-tactile inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border-2 border-sky-300 font-bold text-sm text-sky-950 cursor-pointer"
              >
                <span className="text-xl">{it.emoji}</span>
                <span>{pickText(it.name, language)}</span>
                <span className="font-display text-emerald-700">{formatSoles(it.priceCents)}</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Product Shelf (Draggable) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {catalog.map((item) => {
          const inCart = cartIds.includes(item.id);
          return (
            <div
              key={item.id}
              role="button"
              tabIndex={disabled ? -1 : 0}
              onPointerDown={(e) => {
                if (inCart) return;
                beginPointerDrag(
                  e,
                  item,
                  `${item.emoji} ${formatSoles(item.priceCents)}`,
                  'bg-emerald-500 border-emerald-700 text-white'
                );
              }}
              onClick={() => {
                if (inCart) toggleItem(item);
              }}
              className={`touch-none select-none btn-tactile p-3 rounded-2xl border-2 border-b-4 flex flex-col items-center text-center transition ${
                inCart
                  ? 'bg-emerald-50 border-emerald-400 opacity-50 cursor-pointer'
                  : 'bg-white hover:bg-amber-50 border-amber-300 cursor-grab active:cursor-grabbing'
              }`}
            >
              <span className="text-3xl">{item.emoji}</span>
              <span className="text-xs font-bold text-slate-700 mt-1 line-clamp-2">
                {pickText(item.name, language)}
              </span>
              <span className="mt-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 font-display font-bold text-sm">
                {formatSoles(item.priceCents)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={disabled || cartIds.length === 0}
          onClick={() => {
            playTone('click', soundEnabled);
            setCartIds([]);
          }}
          className="btn-tactile inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-700 font-bold text-sm cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          {pickText(UI_TEXT.bodegaClearTray, language)}
        </button>
        <button
          type="button"
          disabled={disabled || cartTotalCents === 0}
          onClick={() => onSubmit(cartTotalCents === challenge.targetCents)}
          className="btn-tactile px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-lg border-b-4 border-emerald-700 cursor-pointer"
        >
          {pickText(UI_TEXT.checkAnswer, language)}
        </button>
      </div>
    </div>
  );
}
