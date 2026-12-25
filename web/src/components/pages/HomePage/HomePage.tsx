import { summarize } from '@/api/summarize';
import Button from '@/components/ui/Button/Button';
import Textarea from '@/components/ui/Textarea/Textarea';
import { useRef, useState, type ChangeEvent } from 'react';
import { readMeetingFile } from '@/utils/meetingFile';
import ReactMarkdown from 'react-markdown';
import { FileText, ListCollapse } from 'lucide-react';
import { TaskCalendar, type MeetingTask } from './TaskCalendar';
import styles from './HomePage.module.scss';

type MeetingSummary = { summary: string; tasks: MeetingTask[] };

export default function HomePage() {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<MeetingSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [fileMessage, setFileMessage] = useState('');
  const [fileError, setFileError] = useState('');

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    setFileError('');
    setFileMessage('');
    try {
      const content = await readMeetingFile(file);
      setText((current) =>
        current.trim() ? `${current}\n\n${content}` : content,
      );
      setFileMessage(`${file.name}`);
    } catch (error) {
      setFileError(
        error instanceof Error ? error.message : 'Не удалось прочитать файл.',
      );
    }
  }

  const handleSubmit = async () => {
    if (!text.trim()) {
      setError('Вставьте текст встречи');
      return;
    }
    setError('');
    setLoading(true);
    try {
      setResult(await summarize(text));
    } catch {
      setError('Не удалось обработать встречу. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.homepage}>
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
        />
        <Button
          onClick={handleSubmit}
          disabled={loading}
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
        {fileMessage && (
          <p className={styles.fileMessage} role='status'>
            {fileMessage}
          </p>
        )}
        {fileError && (
          <p className={styles.error} role='alert'>
            {fileError}
          </p>
        )}
        {error && (
          <p className={styles.error} role='alert'>
            {error}
          </p>
        )}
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
            </div>
          </section>
          {result.tasks?.length ? (
            <TaskCalendar
              key={JSON.stringify(result.tasks)}
              tasks={result.tasks}
            />
          ) : (
            <section className={styles.summarySection} aria-labelledby='tasks-title'>
              <h2 id='tasks-title'>Задачи</h2>
              <p role='status'>На встрече не обсуждали задачи.</p>
            </section>
          )}
        </>
      )}
    </main>
  );
}
