import styles from '../TaskCalendar.module.scss';
import { PanelLeftClose } from 'lucide-react';
import Button from '../../../ui/Button/Button';
import { AssigneeFilter } from '../AssigneeFilter/AssigneeFilter';

export function AssigneeSidebar({
  open,
  assignees,
  hasUnassigned,
  selected,
  colors,
  onToggle,
  onToggleAll,
  onHide,
}: {
  open: boolean;
  assignees: string[];
  hasUnassigned: boolean;
  selected: ReadonlySet<string>;
  colors: Map<string, string>;
  onToggle: (name: string) => void;
  onToggleAll: () => void;
  onHide: () => void;
}) {
  const total = assignees.length + (hasUnassigned ? 1 : 0);
  return (
    <div
      className={[
        styles['assignee-sidebar__slot'],
        open ? styles['assignee-sidebar__slot--open'] : '',
      ]
        .filter(Boolean)
        .join(' ')}
      inert={!open}
      aria-hidden={!open}
    >
      <aside
        id='assignee-sidebar'
        className={styles['assignee-sidebar']}
        aria-labelledby='assignee-title'
      >
        <div className={styles['assignee-sidebar__header']}>
          <h3 id='assignee-title' className={styles['assignee-sidebar__title']}>
            Исполнители
          </h3>
          <span className={styles['assignee-sidebar__count']}>
            {selected.size} из {total}
          </span>
          <Button
            className={[styles['icon-button'], styles['assignee-sidebar__close']]
              .filter(Boolean)
              .join(' ')}
            onClick={onHide}
            aria-label='Скрыть панель'
          >
            <PanelLeftClose size={20} aria-hidden='true' />
          </Button>
        </div>
        <AssigneeFilter
          assignees={assignees}
          hasUnassigned={hasUnassigned}
          selected={selected}
          colors={colors}
          onToggle={onToggle}
          onToggleAll={onToggleAll}
        />
      </aside>
    </div>
  );
}
