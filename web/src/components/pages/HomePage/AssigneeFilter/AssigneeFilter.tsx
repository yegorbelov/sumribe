import { useMemo } from 'react';
import { Check, Minus } from 'lucide-react';
import { COLORS } from '../calendarHelpers';
import styles from './AssigneeFilter.module.scss';

export function AssigneeFilter({
  assignees,
  selected,
  onToggle,
  onToggleAll,
}: {
  assignees: string[];
  selected: ReadonlySet<string>;
  onToggle: (name: string) => void;
  onToggleAll: () => void;
}) {
  const allChecked =
    assignees.length > 0 && assignees.every((name) => selected.has(name));
  const someChecked = assignees.some((name) => selected.has(name));
  const indeterminate = someChecked && !allChecked;

  const colorFor = useMemo(() => {
    const map = new Map<string, string>();
    for (let i = 0; i < assignees.length; i++) {
      const name = assignees[i];
      if (!name) continue;
      map.set(name, COLORS[i % COLORS.length]!);
    }
    return map;
  }, [assignees]);

  return (
    <div className={styles['assignee-filter']}>
      <AssigneeRow
        label='Все'
        checked={allChecked}
        indeterminate={indeterminate}
        onChange={onToggleAll}
        all
      />
      {assignees.length > 0 && (
        <span
          className={styles['assignee-filter__divider']}
          aria-hidden='true'
        />
      )}
      {assignees.map((name) => (
        <AssigneeRow
          key={name}
          label={name}
          checked={selected.has(name)}
          onChange={() => onToggle(name)}
          color={colorFor.get(name) ?? '#d6d6d6'}
        />
      ))}
    </div>
  );
}

function AssigneeRow({
  label,
  checked,
  indeterminate,
  onChange,
  color,
  all = false,
}: {
  label: string;
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  color?: string;
  all?: boolean;
}) {
  const rowClassName = [
    styles['assignee-filter__row'],
    all && styles['assignee-filter__row--all'],
    checked && styles['assignee-filter__row--checked'],
    indeterminate && styles['assignee-filter__row--indeterminate'],
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <label className={rowClassName} title={label}>
      <input
        className={styles['assignee-filter__input']}
        type='checkbox'
        checked={checked}
        onChange={onChange}
      />
      {!all && color && (
        <span
          className={styles['assignee-filter__dot']}
          style={{ backgroundColor: color }}
          aria-hidden='true'
        />
      )}
      <span className={styles['assignee-filter__label']}>{label}</span>
      <span className={styles['assignee-filter__box']} aria-hidden='true'>
        {checked || indeterminate ? (
          <span className={styles['assignee-filter__icon']} aria-hidden='true'>
            {indeterminate ? (
              <Minus size={12} strokeWidth={2.4} />
            ) : (
              <Check size={12} strokeWidth={2.8} />
            )}
          </span>
        ) : null}
      </span>
    </label>
  );
}
