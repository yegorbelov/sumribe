import {
  MAX_TEXT_LENGTH,
  MIN_TEXT_LENGTH,
  summarize,
  type MeetingSummary,
} from '@/api/summarize';
import Button from '@/components/ui/Button/Button';
import Toast, { type ToastMessage } from '@/components/ui/Toast/Toast';
import Textarea from '@/components/ui/Textarea/Textarea';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { readMeetingFile } from '@/utils/meetingFile';
import { loadStoredState, saveStoredState } from '@/utils/appStorage';
import ReactMarkdown from 'react-markdown';
import { Check, Copy, ListCollapse } from 'lucide-react';
import { TaskCalendar } from './TaskCalendar';
import { useAssigneeFilter } from './useAssigneeFilter';
import { MEETING_EXAMPLE } from './meetingExample';
import styles from './HomePage.module.scss';
import { Hero } from './Hero/Hero';

export default function HomePage({
  onHasDataChange,
}: {
  onHasDataChange: (hasData: boolean) => void;
}) {
  const [stored] = useState(loadStoredState);
  const [text, setText] = useState(stored.text);
  const [messages, setMessages] = useState<ToastMessage[]>([]);
  const nextId = useRef(0);
  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    const id = nextId.current++;
    setMessages((current) => [...current, { id, type, text }]);
  }, []);
  const dismiss = useCallback((id: number) => {
    setMessages((current) => current.filter((message) => message.id !== id));
  }, []);
  const [result, setResult] = useState<MeetingSummary | null>(stored.result);
  const [round, setRound] = useState(0);
  const [loading, setLoading] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const {
    allAssignees,
    hasUnassigned,
    selectedAssignees,
    toggleAssignee,
    toggleAll,
  } = useAssigneeFilter(result, round, stored.selectedAssignees);

  useEffect(() => {
    saveStoredState({
      text,
      result,
      selectedAssignees: [...selectedAssignees],
    });
  }, [text, result, selectedAssignees]);

  const hasData = Boolean(text) || result !== null;

  useEffect(() => {
    onHasDataChange(hasData);
  }, [hasData, onHasDataChange]);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    try {
      const content = await readMeetingFile(file);
      setText((current) =>
        current.trim() ? `${current}\n\n${content}` : content,
      );
      notify('info', 'Добавлен файл: ' + file.name);
    } catch (error) {
      notify(
        'error',
        error instanceof Error ? error.message : 'Не удалось прочитать файл.',
      );
    }
  }

  const handleSubmit = async () => {
    if (!text.trim()) {
      notify('error', 'Вставьте текст встречи');
      return;
    }
    if (text.length < MIN_TEXT_LENGTH) {
      notify('error', 'Текст слишком короткий. Минимум 40 символов.');
      return;
    }
    if (text.length > MAX_TEXT_LENGTH) {
      notify('error', 'Текст слишком длинный. Максимум 24 000 символов.');
      return;
    }
    setSummaryCopied(false);
    setLoading(true);
    try {
      setResult(await summarize(text));
      setRound((value) => value + 1);
    } catch (error) {
      notify(
        'error',
        error instanceof Error && error.message
          ? error.message
          : 'Не удалось обработать встречу. Попробуйте ещё раз.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopySummary = async () => {
    if (!result?.summary) return;
    try {
      await navigator.clipboard.writeText(result.summary);
      setSummaryCopied(true);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(
        () => setSummaryCopied(false),
        2000,
      );
    } catch {
      notify(
        'error',
        'Не удалось скопировать резюме. Проверьте разрешение браузера.',
      );
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setText(text);
    } catch (error) {
      notify(
        'error',
        'Не удалось прочитать буфер обмена. Проверьте разрешение браузера.',
      );
    }
  };

  const tooShort = text.length > 0 && text.length < MIN_TEXT_LENGTH;
  const tooLong = text.length > MAX_TEXT_LENGTH;
  const counterClassName = [
    styles['home-page__char-counter'],
    tooLong ? styles['home-page__char-counter--invalid'] : '',
  ]
    .filter(Boolean)
    .join(' ');

  const hasResult = Boolean(result?.tasks?.length);

  const mainClassName = [
    styles['home-page__main'],
    hasResult ? '' : styles['home-page__main--no-calendar'],
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <main className={styles['home-page']}>
      <Toast messages={messages} onDismiss={dismiss} />
      <div className={styles['home-page__layout']}>
        <div className={mainClassName}>
          <Hero />
          <section
            className={styles['home-page__input-section']}
            aria-label='Текст встречи'
          >
            <input
              ref={fileInput}
              type='file'
              accept='.txt,.csv,text/plain,text/csv'
              hidden
              onChange={handleFile}
            />
            <Textarea
              placeholder='Вставьте текст встречи сюда'
              value={text}
              onChange={setText}
              onUpload={() => fileInput.current?.click()}
              onPaste={handlePaste}
              onExample={() => setText(MEETING_EXAMPLE)}
            />
            {(tooShort || tooLong) && (
              <span className={counterClassName} aria-live='polite'>
                {tooLong
                  ? `${text.length.toLocaleString('ru-RU')} / ${MAX_TEXT_LENGTH.toLocaleString('ru-RU')} символов`
                  : `Минимум ${MIN_TEXT_LENGTH} символов`}
              </span>
            )}
            <Button
              onClick={handleSubmit}
              disabled={
                loading ||
                !text.trim() ||
                text.length < MIN_TEXT_LENGTH ||
                text.length > MAX_TEXT_LENGTH
              }
              aria-label={loading ? 'Обработка встречи' : 'Сжать'}
              className={styles['home-page__submit']}
            >
              {loading ? (
                <span
                  className={styles['home-page__loader']}
                  aria-label='Обработка'
                />
              ) : (
                <>
                  <ListCollapse
                    className={styles['home-page__submit-icon']}
                    size={22}
                    strokeWidth={1.8}
                    aria-hidden='true'
                  />{' '}
                  Сжать
                </>
              )}
            </Button>
          </section>
          {result && (
            <>
              <section className={styles['home-page__summary-section']}>
                <h2 className={styles['home-page__summary-title']}>
                  {/* <FileText size={28} strokeWidth={1.8} aria-hidden='true' />{' '} */}
                  Краткое резюме встречи
                </h2>
                <div className={styles['home-page__markdown']}>
                  <ReactMarkdown>{result.summary || ''}</ReactMarkdown>
                  {!result.tasks?.length && (
                    <p>На встрече не обсуждали задачи.</p>
                  )}
                </div>
                {result.summary.trim() && (
                  <div className={styles['home-page__summary-actions']}>
                    <button
                      type='button'
                      className={styles['home-page__copy']}
                      onClick={handleCopySummary}
                    >
                      {summaryCopied ? (
                        <Check size={16} strokeWidth={2} aria-hidden='true' />
                      ) : (
                        <Copy size={16} strokeWidth={1.8} aria-hidden='true' />
                      )}
                      {summaryCopied ? 'Скопировано' : 'Скопировать'}
                    </button>
                  </div>
                )}
              </section>
              {hasResult && (
                <TaskCalendar
                  key={round}
                  tasks={result.tasks}
                  onTasksChange={(tasks) =>
                    setResult((prev) => (prev ? { ...prev, tasks } : prev))
                  }
                  assignees={allAssignees}
                  hasUnassigned={hasUnassigned}
                  selectedAssignees={selectedAssignees}
                  onToggleAssignee={toggleAssignee}
                  onToggleAllAssignees={toggleAll}
                />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
