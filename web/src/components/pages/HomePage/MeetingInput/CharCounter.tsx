import { MAX_LENGTH, MIN_LENGTH } from './MeetingInput';
import styles from './MeetingInput.module.scss';

export function CharCounter({ value }: { value: number }) {
  const state =
    value === 0 ? 'empty' : value < MIN_LENGTH || value > MAX_LENGTH ? 'invalid' : 'valid';
  return (
    <span
      className={[
        styles['meeting-input__counter'],
        state === 'invalid' ? styles['meeting-input__counter--invalid'] : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-live='polite'
    >
      <span className={styles['meeting-input__counter-value']}>
        {value.toLocaleString('ru-RU')}
      </span>
      <span className={styles['meeting-input__counter-limit']}>
        / {MAX_LENGTH.toLocaleString('ru-RU')}
      </span>
    </span>
  );
}
