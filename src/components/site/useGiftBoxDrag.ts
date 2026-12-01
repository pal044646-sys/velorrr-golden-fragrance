import { useRef, useState, type PointerEvent } from "react";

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

  function start(event: PointerEvent<HTMLElement>, slug: string) {
    if (!event.isPrimary || event.button !== 0 || session.current) return;
    session.current = {
      slug,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      showDock: null,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLElement>) {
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

  function finish(event: PointerEvent<HTMLElement>) {
    const current = session.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const slot = current.showDock === null ? null : targetSlot(event.clientX, event.clientY, activeSlot);
    session.current = null;
    setDragging(null);
    if (slot !== null) onDrop(current.slug, slot);
  }

  function cancel(event: PointerEvent<HTMLElement>) {
    if (session.current?.pointerId !== event.pointerId) return;
    session.current = null;
    setDragging(null);
  }

  return { dragging, start, move, finish, cancel };
}
