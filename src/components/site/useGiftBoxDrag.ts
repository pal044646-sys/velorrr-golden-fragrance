import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type DragState = {
  slug: string;
  x: number;
  y: number;
  showDock: boolean;
  slot: number | null;
};

type DragSession = {
  slug: string;
  pointerId: number;
  startX: number;
  startY: number;
  showDock: boolean | null;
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
  const [dragging, setDragging] = useState<DragState | null>(null);

  useEffect(() => () => session.current?.events.abort(), []);

  function start(event: ReactPointerEvent<HTMLElement>, slug: string) {
    if (!event.isPrimary || event.button !== 0 || session.current) return;
    const events = new AbortController();
    session.current = {
      slug,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      showDock: null,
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

    if (current.showDock === null) {
      if (Math.hypot(x - current.startX, y - current.startY) < 6) return;
      const firstSlot = document.querySelector('[data-gift-box-main] [data-gift-box-slot="0"]');
      const bounds = firstSlot?.getBoundingClientRect();
      current.showDock = !bounds || bounds.top < 96 || bounds.bottom > window.innerHeight - 64;
    }

    setDragging({
      slug: current.slug,
      x,
      y,
      showDock: current.showDock,
      slot: targetSlot(x, y, activeSlot),
    });
  }

  function finish(event: PointerEvent) {
    const current = session.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const slot = current.showDock === null ? null : targetSlot(event.clientX, event.clientY, activeSlot);
    reset();
    if (slot !== null) onDrop(current.slug, slot);
  }

  function cancel(event: PointerEvent) {
    if (session.current?.pointerId === event.pointerId) reset();
  }

  function reset() {
    session.current?.events.abort();
    session.current = null;
    setDragging(null);
  }

  return { dragging, start };
}
