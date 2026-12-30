import type { ChangeEvent, RefObject } from 'react';
import { ListCollapse } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Textarea from '@/components/ui/Textarea/Textarea';
import { CharCounter } from './CharCounter';
import styles from './MeetingInput.module.scss';

export const MIN_LENGTH = 40;
export const MAX_LENGTH = 24000;

export function MeetingInput({
  text,
  onChange,
  fileInput,
  onFile,
  onPaste,
  onSubmit,
  loading,
}: {
  text: string;
  onChange: (value: string) => void;
  fileInput: RefObject<HTMLInputElement | null>;
  onFile: (event: ChangeEvent<HTMLInputElement>) => void;
  onPaste: () => Promise<void>;
  onSubmit: () => void;
  loading: boolean;
}) {
  const valid = text.length >= MIN_LENGTH && text.length <= MAX_LENGTH;
  return (
    <section className={styles['meeting-input']} aria-label='Текст встречи'>
      <input
        ref={fileInput}
        type='file'
        accept='.txt,.csv,text/plain,text/csv'
        hidden
        onChange={onFile}
      />
      <Textarea
        placeholder='Вставьте текст встречи сюда'
        value={text}
        onChange={onChange}
        onUpload={() => fileInput.current?.click()}
        onPaste={onPaste}
      />
      <CharCounter value={text.length} />
      <Button
        onClick={onSubmit}
        disabled={loading || !text.trim() || !valid}
        aria-label={loading ? 'Обработка встречи' : 'Сжать'}
        className={styles['meeting-input__submit']}
      >
        {loading ? (
          <span
            className={styles['meeting-input__loader']}
            aria-label='Обработка'
          />
        ) : (
          <>
            <ListCollapse
              className={styles['meeting-input__submit-icon']}
              size={22}
              strokeWidth={1.8}
              aria-hidden='true'
            />{' '}
            Сжать
          </>
        )}
      </Button>
    </section>
  );
}
