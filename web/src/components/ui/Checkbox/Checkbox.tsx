import { Check } from 'lucide-react';
import styles from './Checkbox.module.scss';

type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
};

export default function Checkbox({
  checked,
  onChange,
  label,
  disabled,
  className,
}: CheckboxProps) {
  const modifierClasses = [
    styles.checkbox,
    checked && styles['checkbox--checked'],
    disabled && styles['checkbox--disabled'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <label className={modifierClasses}>
      <input
        className={styles['checkbox__input']}
        type='checkbox'
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
      />
      <span className={styles['checkbox__box']}>
        {checked && (
          <Check
            className={styles['checkbox__check']}
            size={12}
            strokeWidth={2}
            aria-hidden='true'
          />
        )}
      </span>
      <span className={styles['checkbox__text']}>{label}</span>
    </label>
  );
}
