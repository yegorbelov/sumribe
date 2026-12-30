import type { PointerEvent } from 'react';
import styles from '../TaskCalendar.module.scss';
import type { Drop, Entry, Slot } from '../calendarHelpers';
import { TaskCard } from './TaskCard';

export function TaskList({
  items,
  slot,
  draggedId,
  colors,
  drop,
  onPointerStart,
  onShift,
  compact = false,
}: {
  items: Entry[];
  slot: Slot;
  draggedId: number | null;
  colors: Map<string, string>;
  drop: Drop | null;
  onPointerStart: (event: PointerEvent<HTMLElement>, id: number) => void;
  onShift: (id: number, slot: Slot, siblings: Entry[], dir: -1 | 1) => void;
  compact?: boolean;
}) {
  const visible = items.filter((item) => item.id !== draggedId);
  if (!visible.length) return null;
  return (
    <ul
      className={styles['task-list']}
      aria-label={slot.day ? 'Задачи на это время' : 'Задачи без даты'}
    >
      {visible.map((entry) => (
        <TaskCard
          key={entry.id}
          entry={entry}
          slot={slot}
          siblings={visible}
          colors={colors}
          drop={drop}
          onPointerStart={onPointerStart}
          onShift={onShift}
          compact={compact}
        />
      ))}
    </ul>
  );
}
