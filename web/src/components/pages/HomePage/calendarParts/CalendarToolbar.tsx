import type { RefObject } from 'react';
import styles from '../TaskCalendar.module.scss';
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  PanelLeft,
  PanelLeftClose,
} from 'lucide-react';
import Button from '../../../ui/Button/Button';

const titleFormat = new Intl.DateTimeFormat('ru', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const monthTitleFormat = new Intl.DateTimeFormat('ru', {
  month: 'long',
  year: 'numeric',
});

function formatTitle(month: Date, view: 'month' | 'week' | 'day') {
  return (view === 'day' ? titleFormat : monthTitleFormat)
    .format(month)
    .replace(/\s*г\.$/, '');
}

export function CalendarToolbar({
  sidebarOpen,
  onToggleSidebar,
  sidebarToggle,
  assigneeSidebarOpen,
  onToggleAssigneeSidebar,
  assigneeCount,
  unscheduledCount,
  month,
  view,
  onShiftPeriod,
  canExport,
  onExport,
}: {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  sidebarToggle: RefObject<HTMLButtonElement | null>;
  assigneeSidebarOpen: boolean;
  onToggleAssigneeSidebar: () => void;
  assigneeCount: number;
  unscheduledCount: number;
  month: Date;
  view: 'month' | 'week' | 'day';
  onShiftPeriod: (direction: -1 | 1) => void;
  canExport: boolean;
  onExport: () => void;
}) {
  const monthButton = (direction: -1 | 1) => {
    const Icon = direction < 0 ? ChevronLeft : ChevronRight;
    return (
      <Button
        className={styles['icon-button']}
        aria-label={
          (direction < 0 ? 'Назад: ' : 'Вперёд: ') +
          (view === 'month' ? 'месяц' : view === 'week' ? 'неделя' : 'день')
        }
        onClick={() => onShiftPeriod(direction)}
        data-month-direction={direction}
      >
        <Icon size={22} strokeWidth={1.8} aria-hidden='true' />
      </Button>
    );
  };

  return (
    <header className={styles['calendar__header']}>
      <div className={styles['calendar__toolbar']}>
        <div className={styles['calendar__toolbar__panels']}>
          <Button
            ref={sidebarToggle}
            className={styles['calendar__toolbar__panel-toggle']}
            aria-expanded={sidebarOpen}
            aria-controls='unscheduled-sidebar'
            onClick={onToggleSidebar}
            data-drop-day={sidebarOpen ? undefined : 'unscheduled'}
          >
            {sidebarOpen ? (
              <PanelLeftClose size={20} aria-hidden='true' />
            ) : (
              <PanelLeft size={20} aria-hidden='true' />
            )}
            Без даты ({unscheduledCount})
          </Button>
          {assigneeCount > 0 && (
            <Button
              className={styles['calendar__toolbar__panel-toggle']}
              aria-expanded={assigneeSidebarOpen}
              aria-controls='assignee-sidebar'
              onClick={onToggleAssigneeSidebar}
            >
              {assigneeSidebarOpen ? (
                <PanelLeftClose size={20} aria-hidden='true' />
              ) : (
                <PanelLeft size={20} aria-hidden='true' />
              )}
              Исполнители ({assigneeCount})
            </Button>
          )}
        </div>
        <nav
          className={styles['calendar__toolbar__navigation']}
          aria-label='Навигация по календарю'
        >
          {monthButton(-1)}
          <span
            className={styles['calendar__toolbar__navigation-title']}
            aria-live='polite'
          >
            {formatTitle(month, view)}
          </span>
          {monthButton(1)}
        </nav>
        <Button
          className={styles['calendar__toolbar__export-button']}
          disabled={!canExport}
          onClick={onExport}
        >
          <CalendarPlus size={19} aria-hidden='true' /> В календарь
        </Button>
      </div>
    </header>
  );
}
