import styles from './Hero.module.scss';

export function Hero() {
  return (
    <div className={styles.hero}>
      <h1 className={styles['hero__title']}>Из встречи в задачи.</h1>
      <p className={styles['hero__subtitle']}>
        Вставьте текст разговора и получите резюме и календарь задач.
      </p>
    </div>
  );
}
