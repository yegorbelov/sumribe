import { LogoIcon } from '@/components/icons/LogoIcon';
import styles from './Hero.module.scss';

type HeroProps = {
  pending?: boolean;
};

export function Hero({ pending = false }: HeroProps) {
  return (
    <div className={styles.hero}>
      {/* <LogoIcon
        className={`${styles.logo} ${pending ? styles.settling : ''}`}
      /> */}
      <h1 className={styles.title}>Из встречи в задачи.</h1>
      <p className={styles.subtitle}>
        Вставьте текст разговора и получите резюме и список дел.
      </p>
    </div>
  );
}
