import type { RefObject } from 'react';
import styles from '../TaskCalendar.module.scss';
import { createPortal } from 'react-dom';
import { slotOf, type Entry } from '../calendarHelpers';
import { TaskCard } from './TaskCard';

export function DragPreview({
  floating,
  preview,
  entry,
  colors,
  view,
}: {
  floating: RefObject<HTMLDivElement | null>;
  preview: { id: number; width: number; x: number; y: number };
  entry: Entry;
  colors: Map<string, string>;
  view: 'month' | 'week' | 'day';
}) {
  return createPortal(
    <div
      ref={floating}
      className={styles['drag-preview']}
      aria-hidden='true'
      inert
      style={{
        width: preview.width,
        transform: 'translate3d(' + preview.x + 'px,' + preview.y + 'px,0)',
      }}
    >
      <ul className={styles['task-list']}>
        <TaskCard
          entry={entry}
          slot={slotOf(entry.task)}
          siblings={[entry]}
          colors={colors}
          drop={null}
          floatingCard
          compact={view === 'month'}
        />
      </ul>
    </div>,
    document.body,
  );
}
