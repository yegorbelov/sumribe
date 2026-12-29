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
  return (
    <label
      className={`${styles.checkbox} ${className ?? ''}`}
      data-checked={checked}
      data-disabled={disabled}
    >
      <input
        type='checkbox'
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
      />
      <span className={styles.box}>
        {checked && (
          <Check size={12} strokeWidth={2} aria-hidden='true' />
        )}
      </span>
      <span className={styles.text}>{label}</span>
    </label>
  );
}
