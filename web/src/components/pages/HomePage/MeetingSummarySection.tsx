import { FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import styles from './HomePage.module.scss';

export type MeetingSummary = {
  summary: string;
  tasks: import('./calendarHelpers').MeetingTask[];
};

export function MeetingSummarySection({
  result,
}: {
  result: MeetingSummary;
}) {
  return (
    <section className={styles['home-page__summary-section']}>
      <h2 className={styles['home-page__summary-title']}>
        <FileText size={28} strokeWidth={1.8} aria-hidden='true' /> Краткое
        резюме встречи
      </h2>
      <div className={styles['home-page__markdown']}>
        <ReactMarkdown>{result.summary || ''}</ReactMarkdown>
        {!result.tasks?.length && <p>На встрече не обсуждали задачи.</p>}
      </div>
    </section>
  );
}
