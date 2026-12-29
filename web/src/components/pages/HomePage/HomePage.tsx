import { summarize } from '@/api/summarize';
import Button from '@/components/ui/Button/Button';
import Toast, { type ToastMessage } from '@/components/ui/Toast/Toast';
import Textarea from '@/components/ui/Textarea/Textarea';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { readMeetingFile } from '@/utils/meetingFile';
import ReactMarkdown from 'react-markdown';
import { FileText, ListCollapse } from 'lucide-react';
import { TaskCalendar, type MeetingTask } from './TaskCalendar';
import Checkbox from '@/components/ui/Checkbox/Checkbox';
import styles from './HomePage.module.scss';
import { Hero } from './Hero/Hero';

type MeetingSummary = { summary: string; tasks: MeetingTask[] };

export default function HomePage() {
  const [text, setText] = useState('');
  const [messages, setMessages] = useState<ToastMessage[]>([]);
  const nextId = useRef(0);
  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    const id = nextId.current++;
    setMessages((current) => [...current, { id, type, text }]);
  }, []);
  const dismiss = useCallback((id: number) => {
    setMessages((current) => current.filter((message) => message.id !== id));
  }, []);
  const [result, setResult] = useState<MeetingSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [selectedAssignees, setSelectedAssignees] = useState<Set<string>>(
    new Set(),
  );
  const allAssignees = useMemo(
    () =>
      [
        ...new Set(
          (result?.tasks ?? []).map((task) => task.assignee).filter(Boolean),
        ),
      ],
    [result],
  );

  useEffect(() => {
    if (result?.tasks?.length) {
      const assignees = [
        ...new Set(result.tasks.map((task) => task.assignee).filter(Boolean)),
      ];
      setSelectedAssignees(new Set(assignees));
    } else if (!result) {
      setSelectedAssignees(new Set());
    }
  }, [result]);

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
    if (text.length < 40) {
      notify('error', 'Текст слишком короткий. Минимум 40 символов.');
      return;
    }
    if (text.length > 24000) {
      notify('error', 'Текст слишком длинный. Максимум 24 000 символов.');
      return;
    }
    setLoading(true);
    try {
      setResult(await summarize(text));
    } catch {
      notify('error', 'Не удалось обработать встречу. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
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

  const toggleAssignee = (name: string) => {
    setSelectedAssignees((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const toggleAll = () => {
    setSelectedAssignees((prev) => {
      if (prev.size === allAssignees.length && allAssignees.length > 0) {
        return new Set();
      }
      return new Set(allAssignees);
    });
  };

  const filteredTasks = (result?.tasks ?? []).filter(
    (task) => !task.assignee || selectedAssignees.has(task.assignee),
  );

  return (
    <main className={styles.homepage}>
      <Hero pending={loading} />
      <Toast messages={messages} onDismiss={dismiss} />
      <section className={styles.inputSection} aria-label='Текст встречи'>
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
        />
        <span
          className={`${styles.charCounter} ${
            text.length > 0 && (text.length < 40 || text.length > 24000)
              ? styles.charCounterInvalid
              : ''
          }`}
        >
          {text.length} / 24 000 символов
        </span>
        <Button
          onClick={handleSubmit}
          disabled={loading || !text.trim() || text.length < 40 || text.length > 24000}
          aria-label={loading ? 'Обработка встречи' : 'Сжать'}
          className={styles.submit}
        >
          {loading ? (
            <span className={styles.loader} aria-label='Обработка' />
          ) : (
            <>
              <ListCollapse size={22} strokeWidth={1.8} aria-hidden='true' />{' '}
              Сжать
            </>
          )}
        </Button>
      </section>
      {result && (
        <>
          <section className={styles.summarySection}>
            <h2 className={styles.summaryTitle}>
              <FileText size={28} strokeWidth={1.8} aria-hidden='true' />{' '}
              Краткое резюме встречи
            </h2>
            <div className={styles.markdown}>
              <ReactMarkdown>{result.summary || ''}</ReactMarkdown>
              {!result.tasks?.length && <p>На встрече не обсуждали задачи.</p>}
            </div>
          </section>
          {result?.tasks?.length !== 0 && (
            <>
              <section className={styles.assigneeFilter}>
                <span className={styles.assigneeFilterLabel}>
                  Показывать в календаре:
                </span>
                <Checkbox
                  checked={
                    selectedAssignees.size === allAssignees.length &&
                    allAssignees.length > 0
                  }
                  onChange={toggleAll}
                  label='Все'
                />
                {allAssignees.map((name) => (
                  <Checkbox
                    key={name}
                    checked={selectedAssignees.has(name)}
                    onChange={() => toggleAssignee(name)}
                    label={name}
                  />
                ))}
              </section>
              <TaskCalendar
                key={JSON.stringify(result.tasks)}
                tasks={filteredTasks}
              />
            </>
          )}
        </>
      )}
    </main>
  );
}
