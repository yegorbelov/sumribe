import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Paperclip } from 'lucide-react';
import styles from './Textarea.module.scss';
import Button from '../Button/Button';

type TextareaProps = {
  onChange: (value: string) => void;
  value: string;
  placeholder: string;
  onUpload: () => void;
  onPaste: () => Promise<void>;
  onExample?: () => void;
};

export default function Textarea({
  onChange,
  value,
  placeholder,
  onUpload,
  onPaste,
  onExample,
}: TextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const mirror = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflow, setOverflow] = useState(false);

  useLayoutEffect(() => {
    const element = mirror.current;
    if (!element) return;
    const measure = () => setOverflow(element.offsetHeight > 273);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (expanded && ref.current) ref.current.scrollTop = 0;
  }, [expanded]);

  const stateClassName = [
    styles.textarea,
    value && styles['textarea--filled'],
    overflow && !expanded && styles['textarea--clipped'],
    expanded && styles['textarea--expanded'],
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={stateClassName}>
      <div className={styles['textarea__grid']}>
        <div className={styles['textarea__field']}>
          <div ref={mirror} className={styles['textarea__mirror']} aria-hidden='true'>
            {value}
            {'\u200b'}
          </div>
          <textarea
            ref={ref}
            className={styles['textarea__input']}
            aria-label={placeholder}
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
              if (!event.target.value) setExpanded(false);
            }}
          />
        </div>
      </div>
      {!value && (
        <div className={styles['textarea__empty-actions']}>
          <Button
            className={styles['textarea__action']}
            onClick={onPaste}
            title='Вставить текст из буфера обмена'
          >
            Вставить
          </Button>
          {onExample && (
            <Button
              className={styles['textarea__action']}
              onClick={onExample}
              title='Заполнить примером встречи'
            >
              Пример
            </Button>
          )}
        </div>
      )}
      <Button
        className={styles['textarea__upload-button']}
        onClick={onUpload}
        aria-label='Загрузить файл TXT или CSV'
        title='Загрузить TXT / CSV'
      >
        <Paperclip size={18} strokeWidth={1.8} aria-hidden='true' />
      </Button>
      <span className={styles['textarea__placeholder']} aria-hidden='true'>
        {placeholder}
      </span>
      {(overflow || expanded) && (
        <div className={styles['textarea__toggle-area']}>
          <Button
            className={styles['textarea__toggle-button']}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Свернуть' : 'Раскрыть'}{' '}
            <ChevronDown
              className={[
                styles['textarea__chevron'],
                expanded ? styles['textarea__chevron--up'] : '',
              ]
                .filter(Boolean)
                .join(' ')}
              size={24}
              strokeWidth={1.8}
              aria-hidden='true'
            />
          </Button>
        </div>
      )}
    </div>
  );
}
