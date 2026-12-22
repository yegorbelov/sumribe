import { summarize } from '@/api/summarize';
import Button from '@/components/ui/Button/Button';
import Textarea from '@/components/ui/Textarea/Textarea';
import { useState } from 'react';
import styles from './HomePage.module.scss';

export default function HomePage() {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState('');

  const handleSubmit = async () => {
    if (!text.trim()) {
      setError('Put down some stuff');
    }
    setError(null);
    try {
      const data = await summarize(text);
      console.log(data);
      setResult(data);
    } catch (err) {
      setError('123');
    }
  };

  return (
    <div className={styles['homepage']}>
      <Textarea value={text} onChange={(val) => setText(val)}></Textarea>
      <Button onClick={handleSubmit} />
      {result && (
        <>
          {result.summary}
          {result.tasks.map((task, i) => (
            <div>
              <span>{task.assignee}</span> <span>{task.title}</span>
              <span>{task.deadline}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
