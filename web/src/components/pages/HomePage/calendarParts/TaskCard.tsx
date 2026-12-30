import type { PointerEvent } from 'react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import Button from '../../../ui/Button/Button';
import styles from '../TaskCalendar.module.scss';
import type { Drop, Entry, Slot } from '../calendarHelpers';

export function TaskCard({
  entry,
  slot,
  siblings,
  colors,
  drop,
  floatingCard = false,
  compact = false,
  onPointerStart,
  onShift,
}: {
  entry: Entry;
  slot: Slot;
  siblings: Entry[];
  colors: Map<string, string>;
  drop: Drop | null;
  floatingCard?: boolean;
  compact?: boolean;
  onPointerStart?: (event: PointerEvent<HTMLElement>, id: number) => void;
  onShift?: (id: number, slot: Slot, siblings: Entry[], dir: -1 | 1) => void;
}) {
  const { id, task } = entry;
  const index = siblings.findIndex((item) => item.id === id);
  const marked = drop?.target === id;
  const itemClassName = [
    styles['task-list__item'],
    marked
      ? drop?.after
        ? styles['task-list__item--insert-after']
        : styles['task-list__item--insert-before']
      : '',
  ]
    .filter(Boolean)
    .join(' ');
  const cardClassName = [
    styles['task-card'],
    floatingCard && styles['task-card--floating'],
    compact && styles['task-card--compact'],
  ]
    .filter(Boolean)
    .join(' ');
  const iconClassName = [
    styles['icon-button'],
    styles['icon-button--card'],
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li
      key={id}
      data-task-id={floatingCard ? undefined : id}
      className={itemClassName}
    >
      <article
        className={cardClassName}
        onPointerDown={
          floatingCard ? undefined : (event) => onPointerStart?.(event, id)
        }
      >
        <div className={styles['task-card__header']}>
          <span
            className={styles['task-card__assignee']}
            style={{
              backgroundColor: colors.get(task.assignee ?? '') ?? '#d6d6d6',
            }}
          >
            {task.assignee || 'Без исполнителя'}
          </span>
          <div className={styles['task-card__actions']}>
            <Button
              className={iconClassName}
              aria-disabled={index <= 0}
              onClick={() => onShift?.(id, slot, siblings, -1)}
              aria-label={'Выше: ' + task.title}
              title='Выше'
            >
              <ArrowUp size={16} aria-hidden='true' />
            </Button>
            <Button
              className={iconClassName}
              aria-disabled={index >= siblings.length - 1}
              onClick={() => onShift?.(id, slot, siblings, 1)}
              aria-label={'Ниже: ' + task.title}
              title='Ниже'
            >
              <ArrowDown size={16} aria-hidden='true' />
            </Button>
            <span
              className={styles['task-card__grip']}
              data-drag-handle
              aria-hidden='true'
            >
              <GripVertical size={19} />
            </span>
          </div>
        </div>
        <h4 className={styles['task-card__title']}>{task.title}</h4>
      </article>
    </li>
  );
}
