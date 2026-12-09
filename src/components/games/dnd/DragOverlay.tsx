import type { ActiveDragState } from './usePointerDrag';

interface DragOverlayProps<T> {
  dragState: ActiveDragState<T> | null;
}

export function DragOverlay<T>({ dragState }: DragOverlayProps<T>) {
  if (!dragState || !dragState.isDragging) return null;

  return (
    <div
      className="fixed pointer-events-none z-50 select-none"
      style={{
        left: dragState.x,
        top: dragState.y,
        transform: 'translate(-50%, -50%) scale(1.08)',
      }}
    >
      <div
        className={`px-4 py-2.5 rounded-2xl border-2 shadow-2xl font-display font-bold text-base whitespace-nowrap ${
          dragState.badgeClass || 'bg-amber-300 border-amber-600 text-amber-950'
        }`}
      >
        {dragState.label}
      </div>
    </div>
  );
}
