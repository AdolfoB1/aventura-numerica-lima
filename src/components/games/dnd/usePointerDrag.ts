import { useCallback, useEffect, useRef, useState } from 'react';

export interface ActiveDragState<T> {
  payload: T;
  label: string;
  badgeClass?: string;
  x: number;
  y: number;
  isDragging: boolean;
}

interface UsePointerDragOptions<T> {
  disabled?: boolean;
  onDrop: (payload: T, dropZoneId: string) => void;
  onTap?: (payload: T) => void;
  hitPadding?: number;
}

/**
 * Touch + mouse Pointer Events drag-and-drop hook.
 * Distinguishes clean taps (< 6px travel -> onTap) from drags (>= 6px travel -> onDrop on matching zone).
 */
export function usePointerDrag<T>({
  disabled = false,
  onDrop,
  onTap,
  hitPadding = 12,
}: UsePointerDragOptions<T>) {
  const dropZonesRef = useRef<Map<string, HTMLElement>>(new Map());
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const dragRef = useRef<ActiveDragState<T> | null>(null);
  const onDropRef = useRef(onDrop);
  const onTapRef = useRef(onTap);

  onDropRef.current = onDrop;
  onTapRef.current = onTap;

  const [dragState, setDragState] = useState<ActiveDragState<T> | null>(null);
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);

  const registerDropZone = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      if (el) {
        dropZonesRef.current.set(id, el);
      } else {
        dropZonesRef.current.delete(id);
      }
    },
    []
  );

  const findDropZoneAt = useCallback(
    (clientX: number, clientY: number): string | null => {
      for (const [id, el] of dropZonesRef.current.entries()) {
        const rect = el.getBoundingClientRect();
        if (
          clientX >= rect.left - hitPadding &&
          clientX <= rect.right + hitPadding &&
          clientY >= rect.top - hitPadding &&
          clientY <= rect.bottom + hitPadding
        ) {
          return id;
        }
      }
      return null;
    },
    [hitPadding]
  );

  const beginPointerDrag = useCallback(
    (
      e: React.PointerEvent,
      payload: T,
      label: string,
      badgeClass?: string
    ) => {
      if (disabled) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      e.preventDefault();
      startPosRef.current = { x: e.clientX, y: e.clientY };
      const initial: ActiveDragState<T> = {
        payload,
        label,
        badgeClass,
        x: e.clientX,
        y: e.clientY,
        isDragging: false,
      };
      dragRef.current = initial;
      setDragState(initial);
    },
    [disabled]
  );

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const current = dragRef.current;
      const start = startPosRef.current;
      if (!current || !start) return;

      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const movedEnough = current.isDragging || Math.hypot(dx, dy) >= 6;

      const next: ActiveDragState<T> = {
        ...current,
        x: e.clientX,
        y: e.clientY,
        isDragging: movedEnough,
      };
      dragRef.current = next;
      setDragState(next);

      if (movedEnough) {
        setHoveredZoneId(findDropZoneAt(e.clientX, e.clientY));
      }
    };

    const handleUp = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;

      if (current.isDragging) {
        const hit = findDropZoneAt(e.clientX, e.clientY);
        if (hit) {
          onDropRef.current(current.payload, hit);
        }
      } else if (onTapRef.current) {
        onTapRef.current(current.payload);
      }

      dragRef.current = null;
      startPosRef.current = null;
      setDragState(null);
      setHoveredZoneId(null);
    };

    const handleCancel = () => {
      if (!dragRef.current) return;
      dragRef.current = null;
      startPosRef.current = null;
      setDragState(null);
      setHoveredZoneId(null);
    };

    window.addEventListener('pointermove', handleMove, { passive: false });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
    };
  }, [findDropZoneAt]);

  return {
    dragState,
    hoveredZoneId,
    registerDropZone,
    beginPointerDrag,
  };
}
