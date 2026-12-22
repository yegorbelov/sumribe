import { summarize } from '@/api/summarize';
import Button from '@/components/ui/Button/Button';
import Textarea from '@/components/ui/Textarea/Textarea';
import { useState } from 'react';
import styles from './HomePage.module.scss';

const COLORS = ['#98CDF3', '#F3DF98', '#F398E1', '#75EED0'];

export default function HomePage() {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) {
      setError('Put down some stuff');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const data = await summarize(text);
      setResult(data);
    } catch (err) {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles['homepage']}>
      <div className={styles['homepage__inner']}>
        <Textarea
          placeholder='Вставьте текст встречи сюда'
          value={text}
          onChange={(val) => setText(val)}
        ></Textarea>

        <Button onClick={handleSubmit}>
          {loading ? <div className={styles.loader}></div> : 'Выжать'}
        </Button>

        {result && (
          <>
            {result.summary && (
              <div key={result.summary} className={styles['summary']}>
                {result.summary}
              </div>
            )}
            {result.tasks.length > 0 && (
              <div key={result.tasks} className={styles['tasks-wrapper']}>
                {result.tasks.map((task, i) => (
                  <div className={styles['task']}>
                    <div className={styles['task__header']}>
                      <span
                        style={{ backgroundColor: COLORS[i % 4] }}
                        className={styles['task__assignee']}
                      >
                        {task.assignee}
                      </span>
                      <span className={styles['task__deadline']}>
                        {task.deadline || 'Без срока'}
                      </span>
                    </div>
                    <span>{task.title}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
