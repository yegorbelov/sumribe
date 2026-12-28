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
};

export default function Textarea({
  onChange,
  value,
  placeholder,
  onUpload,
  onPaste,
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

  return (
    <div
      className={styles.wrapper}
      data-filled={Boolean(value)}
      data-clipped={overflow && !expanded}
      data-expanded={expanded}
    >
      <div className={styles.grid}>
        <div className={styles.field}>
          <div ref={mirror} className={styles.mirror} aria-hidden='true'>
            {value}
            {'\u200b'}
          </div>
          <textarea
            ref={ref}
            className={styles.textarea}
            aria-label={placeholder}
            placeholder={placeholder}
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
              if (!event.target.value) setExpanded(false);
            }}
          />
        </div>
      </div>
      {!value && (
        <Button
          className={styles.pasteButton}
          onClick={onPaste}
          aria-label='Загрузить файл TXT или CSV'
          title='Загрузить TXT / CSV'
        >
          Вставить
        </Button>
      )}
      <Button
        className={styles.uploadButton}
        onClick={onUpload}
        aria-label='Загрузить файл TXT или CSV'
        title='Загрузить TXT / CSV'
      >
        <Paperclip size={18} strokeWidth={1.8} aria-hidden='true' />
      </Button>
      <span className={styles.placeholder} aria-hidden='true'>
        {placeholder}
      </span>
      {(overflow || expanded) && (
        <div className={styles.toggleArea}>
          <Button
            className={styles.toggleButton}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Свернуть' : 'Раскрыть'}{' '}
            <ChevronDown
              className={`${styles['chevron']} ${expanded ? styles['chevron--up'] : ''}`}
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
