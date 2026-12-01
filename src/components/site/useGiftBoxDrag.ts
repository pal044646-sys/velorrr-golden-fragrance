import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type DragState = {
  slug: string;
  x: number;
  y: number;
  slot: number | null;
};

type DragSession = {
  slug: string;
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
  events: AbortController;
};

function targetSlot(x: number, y: number, activeSlot: number) {
  const target = document.elementFromPoint(x, y);
  const slot = target?.closest<HTMLElement>("[data-gift-box-slot]");
  if (slot) return Number(slot.dataset.giftBoxSlot);
  return target?.closest("[data-gift-box-drop]") ? activeSlot : null;
}

export function useGiftBoxDrag(activeSlot: number, onDrop: (slug: string, slot: number) => void) {
  const session = useRef<DragSession | null>(null);
  const ignoreClick = useRef(false);
  const [dragging, setDragging] = useState<DragState | null>(null);

  useEffect(() => () => session.current?.events.abort(), []);

  function start(event: ReactPointerEvent<HTMLElement>, slug: string) {
    if (!event.isPrimary || event.button !== 0 || session.current) return;
    ignoreClick.current = false;
    const events = new AbortController();
    session.current = {
      slug,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      events,
    };
    if (event.pointerType === "touch") event.currentTarget.setPointerCapture(event.pointerId);
    // A mouse can release over a different element even when the drag started on a photo.
    const options = { capture: true, signal: events.signal };
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerup", finish, options);
    window.addEventListener("pointercancel", cancel, options);
    window.addEventListener("blur", reset, { signal: events.signal });
  }

  function move(event: PointerEvent) {
    const current = session.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const { clientX: x, clientY: y } = event;

    if (!current.moved) {
      if (Math.hypot(x - current.startX, y - current.startY) < 6) return;
      current.moved = true;
    }

    setDragging({
      slug: current.slug,
      x,
      y,
      slot: targetSlot(x, y, activeSlot),
    });
  }

  function finish(event: PointerEvent) {
    const current = session.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const slot = current.moved ? targetSlot(event.clientX, event.clientY, activeSlot) : null;
    ignoreClick.current = current.moved;
    reset();
    if (slot !== null) onDrop(current.slug, slot);
  }

  function cancel(event: PointerEvent) {
    if (session.current?.pointerId !== event.pointerId) return;
    ignoreClick.current = session.current.moved;
    reset();
  }

  function reset() {
    session.current?.events.abort();
    session.current = null;
    setDragging(null);
  }

  function consumeDragClick() {
    const consumed = ignoreClick.current;
    ignoreClick.current = false;
    return consumed;
  }

  return { dragging, start, consumeDragClick };
}
