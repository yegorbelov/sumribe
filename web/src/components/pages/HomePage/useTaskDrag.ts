import {
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from 'react';
import { type Drop, type Entry, type Slot } from './calendarHelpers';

type Preview = { id: number; width: number; x: number; y: number };

type DragState = {
  id: number;
  pointerId: number;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
  width: number;
  active: boolean;
  drop: Drop | null;
};

export function useTaskDrag({
  root,
  scroller,
  entries,
  slotOfEntry,
  placeTask,
  onDirectionDrop,
}: {
  root: RefObject<HTMLElement | null>;
  scroller: RefObject<HTMLDivElement | null>;
  entries: Entry[];
  slotOfEntry: (entry: Entry) => Slot;
  placeTask: (id: number, slot: Slot, target?: number, after?: boolean) => void;
  onDirectionDrop: (direction: -1 | 1, id: number) => void;
}) {
  const floating = useRef<HTMLDivElement>(null);
  const positions = useRef<Map<number, DOMRect> | null>(null);
  const drag = useRef<DragState | null>(null);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [drop, setDrop] = useState<Drop | null>(null);
  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  function capturePositions() {
    if (
      !root.current ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const rects = new Map<number, DOMRect>();
    root.current
      .querySelectorAll<HTMLElement>('[data-task-id]')
      .forEach((item) => {
        rects.set(Number(item.dataset.taskId), item.getBoundingClientRect());
      });
    if (drag.current?.active && floating.current) {
      rects.set(drag.current.id, floating.current.getBoundingClientRect());
    }
    positions.current = rects;
  }

  useLayoutEffect(() => {
    const previous = positions.current;
    positions.current = null;
    if (!previous || !root.current) return;
    root.current
      .querySelectorAll<HTMLElement>('[data-task-id]')
      .forEach((item) => {
        const before = previous.get(Number(item.dataset.taskId));
        if (!before) return;
        const after = item.getBoundingClientRect();
        const x = before.left - after.left;
        const y = before.top - after.top;
        if (Math.abs(x) + Math.abs(y) > 1) {
          item.animate(
            [
              { transform: 'translate(' + x + 'px, ' + y + 'px)' },
              { transform: 'translate(0, 0)' },
            ],
            { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' },
          );
        }
      });
  }, [entries, root]);

  function pointerStart(event: PointerEvent<HTMLElement>, id: number) {
    if (event.button !== 0 || drag.current) return;
    const target = event.target as Element;
    const handle = target.closest('[data-drag-handle]');
    if (
      !handle &&
      (target.closest('button, input, form, a') ||
        event.pointerType === 'touch')
    )
      return;
    if (!root.current) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    root.current.setPointerCapture(event.pointerId);
    drag.current = {
      id,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      active: false,
      drop: null,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
    };
  }

  function pointerMove(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (
      !current.active &&
      Math.hypot(event.clientX - current.x, event.clientY - current.y) < 4
    )
      return;
    const x = event.clientX - current.offsetX;
    const y = event.clientY - current.offsetY;
    if (!current.active) {
      current.active = true;
      setDraggedId(current.id);
      setPreview({ id: current.id, width: current.width, x, y });
    }
    event.preventDefault();
    if (floating.current)
      floating.current.style.transform =
        'translate3d(' + x + 'px,' + y + 'px,0)';
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    const monthTarget = hit?.closest<HTMLElement>('[data-month-direction]');
    const area = hit?.closest<HTMLElement>('[data-drop-day]');
    const item = hit?.closest<HTMLElement>('[data-task-id]');
    let next: Drop | null = null;
    if (monthTarget) {
      next = {
        day: null,
        time: null,
        after: false,
        direction: Number(monthTarget.dataset.monthDirection) as -1 | 1,
      };
    } else if (area) {
      const rect = item?.getBoundingClientRect();
      const entry = entriesRef.current.find((e) => e.id === current.id);
      next = {
        day:
          area.dataset.dropDay === 'unscheduled' ? null : area.dataset.dropDay!,
        time:
          area.dataset.dateOnly === 'true' && entry
            ? slotOfEntry(entry).time
            : area.dataset.dropTime || null,
        target: item ? Number(item.dataset.taskId) : undefined,
        after: rect ? event.clientY > rect.top + rect.height / 2 : false,
      };
    }
    current.drop = next;
    setDrop(next);
    const scroll = scroller.current;
    if (scroll) {
      const rect = scroll.getBoundingClientRect();
      if (event.clientY >= rect.top && event.clientY <= rect.bottom) {
        if (event.clientX > rect.right - 32 && event.clientX <= rect.right)
          scroll.scrollLeft += 18;
        else if (event.clientX < rect.left + 32 && event.clientX >= rect.left)
          scroll.scrollLeft -= 18;
      }
      if (event.clientX >= rect.left && event.clientX <= rect.right) {
        if (event.clientY > rect.bottom - 32 && event.clientY <= rect.bottom)
          scroll.scrollTop += 18;
        else if (event.clientY < rect.top + 32 && event.clientY >= rect.top)
          scroll.scrollTop -= 18;
      }
    }
  }

  function finishDrag(cancel = false) {
    const current = drag.current;
    if (!current) return;
    if (!cancel && current.active && current.drop) {
      if (current.drop.direction) {
        onDirectionDrop(current.drop.direction, current.id);
      } else
        placeTask(
          current.id,
          current.drop,
          current.drop.target,
          current.drop.after,
        );
    }
    drag.current = null;
    setPreview(null);
    setDraggedId(null);
    setDrop(null);
    if (root.current?.hasPointerCapture(current.pointerId))
      root.current.releasePointerCapture(current.pointerId);
  }

  function onKeyDown(event: { key: string }) {
    if (event.key === 'Escape' && drag.current) finishDrag(true);
  }

  return {
    floating,
    draggedId,
    preview,
    drop,
    capturePositions,
    pointerStart,
    pointerMove,
    onPointerUp: () => finishDrag(),
    onPointerCancel: () => finishDrag(true),
    onLostPointerCapture: () => {
      if (drag.current) finishDrag(true);
    },
    onKeyDown,
  };
}
