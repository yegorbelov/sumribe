import type { PointerEvent } from 'react';
import styles from '../TaskCalendar.module.scss';
import Button from '../../../ui/Button/Button';
import {
  dateKey,
  shortDate,
  slotOf,
  type Drop,
  type Entry,
  type Slot,
} from '../calendarHelpers';
import { TaskList } from './TaskList';

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function MonthView({
  monthDates,
  shown,
  today,
  draggedId,
  colors,
  drop,
  onSelectDay,
  onPointerStart,
  onShift,
}: {
  monthDates: Date[];
  shown: Entry[];
  today: string;
  draggedId: number | null;
  colors: Map<string, string>;
  drop: Drop | null;
  onSelectDay: (date: Date) => void;
  onPointerStart: (event: PointerEvent<HTMLElement>, id: number) => void;
  onShift: (id: number, slot: Slot, siblings: Entry[], dir: -1 | 1) => void;
}) {
  const firstDate = monthDates[0];
  const blanks = firstDate ? (firstDate.getDay() + 6) % 7 : 0;
  return (
    <div className={styles['month-grid']}>
      {WEEKDAYS.map((d) => (
        <div key={d} className={styles['month-grid__weekday']}>
          {d}
        </div>
      ))}
      {Array.from({ length: blanks }, (_, i) => (
        <div key={'blank' + i} className={styles['month-grid__blank-day']} />
      ))}
      {monthDates.map((date) => {
        const day = dateKey(date);
        const items = shown.filter((e) => slotOf(e.task).day === day);
        const isToday = day === today;
        const isDropTarget = Boolean(
          drop && !drop.direction && drop.day === day,
        );
        return (
          <div
            key={day}
            className={[
              styles['month-grid__day'],
              isToday ? styles['month-grid__day--today'] : '',
              isDropTarget ? styles['month-grid__day--drop-target'] : '',
            ]
              .filter(Boolean)
              .join(' ')}
            data-drop-day={day}
            data-date-only='true'
          >
            <Button
              className={styles['month-grid__day-select']}
              onClick={() => onSelectDay(date)}
              aria-label={'Открыть день: ' + shortDate.format(date)}
            >
              <time
                dateTime={day}
                aria-current={isToday ? 'date' : undefined}
              >
                {date.getDate()}
              </time>
            </Button>
            {items.map((e) => (
              <div key={e.id} className={styles['month-grid__entry']}>
                <TaskList
                  items={[e]}
                  slot={slotOf(e.task)}
                  draggedId={draggedId}
                  colors={colors}
                  drop={drop}
                  onPointerStart={onPointerStart}
                  onShift={onShift}
                  compact
                />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
