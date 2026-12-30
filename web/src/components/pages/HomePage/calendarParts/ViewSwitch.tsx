import styles from '../TaskCalendar.module.scss';
import Button from '../../../ui/Button/Button';

export type CalendarView = 'month' | 'week' | 'day';

const VIEWS: readonly [CalendarView, string][] = [
  ['month', 'Месяц'],
  ['week', 'Неделя'],
  ['day', 'День'],
];

export function ViewSwitch({
  view,
  onChange,
}: {
  view: CalendarView;
  onChange: (view: CalendarView) => void;
}) {
  return (
    <div
      className={styles['view-switch']}
      role='group'
      aria-label='Вид календаря'
    >
      {VIEWS.map(([key, label]) => (
        <Button
          key={key}
          className={[
            styles['view-switch__button'],
            view === key ? styles['view-switch__button--active'] : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-pressed={view === key}
          onClick={() => onChange(key)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
