import type { PointerEvent, RefObject } from 'react';
import styles from '../TaskCalendar.module.scss';
import { PanelLeftClose } from 'lucide-react';
import Button from '../../../ui/Button/Button';
import type { Drop, Entry, Slot } from '../calendarHelpers';
import { TaskList } from './TaskList';

export function UnscheduledSidebar({
  items,
  sidebarOpen,
  drop,
  draggedId,
  colors,
  onHide,
  onPointerStart,
  onShift,
}: {
  items: Entry[];
  sidebarOpen: boolean;
  drop: Drop | null;
  draggedId: number | null;
  colors: Map<string, string>;
  onHide: () => void;
  onPointerStart: (event: PointerEvent<HTMLElement>, id: number) => void;
  onShift: (id: number, slot: Slot, siblings: Entry[], dir: -1 | 1) => void;
}) {
  const dropActive = Boolean(drop && !drop.direction && drop.day === null);
  return (
    <div
      className={[
        styles['unscheduled-sidebar__slot'],
        sidebarOpen ? styles['unscheduled-sidebar__slot--open'] : '',
      ]
        .filter(Boolean)
        .join(' ')}
      inert={!sidebarOpen}
      aria-hidden={!sidebarOpen}
    >
      <aside
        id='unscheduled-sidebar'
        className={[
          styles['unscheduled-sidebar'],
          dropActive ? styles['unscheduled-sidebar--drop-target'] : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-labelledby='unscheduled-title'
        data-drop-day='unscheduled'
      >
        <div className={styles['unscheduled-sidebar__header']}>
          <h3 id='unscheduled-title' className={styles['unscheduled-sidebar__title']}>
            Без даты
          </h3>
          <Button
            className={styles['icon-button']}
            onClick={onHide}
            aria-label='Скрыть панель'
          >
            <PanelLeftClose size={20} aria-hidden='true' />
          </Button>
        </div>
        {items.length ? (
          <TaskList
            items={items}
            slot={{ day: null, time: null }}
            draggedId={draggedId}
            colors={colors}
            drop={drop}
            onPointerStart={onPointerStart}
            onShift={onShift}
          />
        ) : (
          <p className={styles['unscheduled-sidebar__empty']}>
            Перетащите сюда задачу без даты.
          </p>
        )}
      </aside>
    </div>
  );
}
