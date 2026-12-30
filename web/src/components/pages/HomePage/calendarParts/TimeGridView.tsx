import type { PointerEvent } from 'react';
import styles from '../TaskCalendar.module.scss';
import {
  dateKey,
  weekday,
  type Drop,
  type Entry,
  type Slot,
} from '../calendarHelpers';
import { TaskList } from './TaskList';

export function TimeGridView({
  dates,
  timeRows,
  groups,
  today,
  view,
  draggedId,
  colors,
  drop,
  onPointerStart,
  onShift,
}: {
  dates: Date[];
  timeRows: string[];
  groups: Map<string, Entry[]>;
  today: string;
  view: 'month' | 'week' | 'day';
  draggedId: number | null;
  colors: Map<string, string>;
  drop: Drop | null;
  onPointerStart: (event: PointerEvent<HTMLElement>, id: number) => void;
  onShift: (id: number, slot: Slot, siblings: Entry[], dir: -1 | 1) => void;
}) {
  return (
    <table
      className={styles['calendar__table']}
      style={{ width: view === 'day' ? '100%' : 76 + dates.length * 300 }}
    >
      <caption className={styles['calendar__sr-only']}>
        Задачи по датам и времени
      </caption>
      <colgroup>
        <col style={{ width: 100 }} />
        {dates.map((date) => (
          <col
            key={dateKey(date)}
            style={{ width: view === 'day' ? undefined : 300 }}
          />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th
            scope='col'
            className={[
              styles['calendar__table__cell'],
              styles['calendar__table__cell--header'],
              styles['calendar__table__cell--corner'],
            ]
              .filter(Boolean)
              .join(' ')}
          >
            Время
          </th>
          {dates.map((date) => {
            const isToday = dateKey(date) === today;
            return (
              <th
                key={dateKey(date)}
                scope='col'
                data-day={date.getDate()}
                aria-current={isToday ? 'date' : undefined}
                className={[
                  styles['calendar__table__cell'],
                  styles['calendar__table__cell--header'],
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <div className={styles['calendar__table__date-header']}>
                  <time
                    className={[
                      styles['calendar__table__date-header__time'],
                      isToday
                        ? styles['calendar__table__date-header__time--today']
                        : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    dateTime={dateKey(date)}
                  >
                    {date.getDate()}
                  </time>
                  <span className={styles['calendar__table__date-header__weekday']}>
                    {weekday.format(date)}
                  </span>
                </div>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {timeRows.map((time) => (
          <tr key={time || 'none'} data-time-row={time}>
            <th
              scope='row'
              className={[
                styles['calendar__table__cell'],
                styles['calendar__table__cell--time-header'],
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {time ? <time dateTime={time}>{time}</time> : 'Весь день'}
            </th>
            {dates.map((date) => {
              const day = dateKey(date);
              const items = groups.get(day + '|' + time) ?? [];
              const active =
                !drop?.direction &&
                drop?.day === day &&
                drop.time === (time || null);
              return (
                <td
                  key={day}
                  data-drop-day={day}
                  data-drop-time={time}
                  className={[
                    styles['calendar__table__cell'],
                    styles['calendar__table__cell--body'],
                    active ? styles['calendar__table__cell--drop-target'] : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <TaskList
                    items={items}
                    slot={{ day, time: time || null }}
                    draggedId={draggedId}
                    colors={colors}
                    drop={drop}
                    onPointerStart={onPointerStart}
                    onShift={onShift}
                  />
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
