import { useEffect, useRef } from 'react';
import { AlertCircle, Info, X } from 'lucide-react';
import Button from '../Button/Button';
import styles from './Toast.module.scss';

export type ToastMessage = { id: number; type: 'error' | 'info'; text: string };

export default function Toast({
  messages,
  onDismiss,
}: {
  messages: ToastMessage[];
  onDismiss: (id: number) => void;
}) {
  const timers = useRef(new Map<number, number>());

  useEffect(() => {
    for (const [id, timer] of timers.current) {
      if (!messages.some((message) => message.id === id)) {
        window.clearTimeout(timer);
        timers.current.delete(id);
      }
    }
    for (const { id, type } of messages) {
      if (timers.current.has(id)) continue;
      timers.current.set(
        id,
        window.setTimeout(
          () => {
            timers.current.delete(id);
            onDismiss(id);
          },
          type === 'error' ? 8000 : 4500,
        ),
      );
    }
  }, [messages, onDismiss]);

  useEffect(
    () => () => {
      for (const timer of timers.current.values()) window.clearTimeout(timer);
      timers.current.clear();
    },
    [],
  );

  return (
    <div className={styles['toast-stack']}>
      {messages.map(({ id, type, text }) => (
        <div
          key={id}
          className={[styles.toast, styles[`toast--${type}`]].join(' ')}
          role={type === 'error' ? 'alert' : 'status'}
        >
          {type === 'error' ? (
            <AlertCircle className={styles['toast__icon']} size={21} />
          ) : (
            <Info className={styles['toast__icon']} size={21} />
          )}
          <span className={styles['toast__text']}>{text}</span>
          <Button
            className={styles['toast__close']}
            aria-label='Закрыть уведомление'
            onClick={() => onDismiss(id)}
          >
            <X size={18} />
          </Button>
        </div>
      ))}
    </div>
  );
}
