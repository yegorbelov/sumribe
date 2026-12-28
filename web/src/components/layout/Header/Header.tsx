import { LogoIcon } from '@/components/icons/LogoIcon';
import styles from './Header.module.scss';

type HeaderProps = {
  onLogoClick: () => void;
};

export function Header({ onLogoClick }: HeaderProps) {
  return (
    <header className={styles.header}>
      <button type='button' onClick={onLogoClick} className={styles.logo}>
        <LogoIcon className={styles.mark} />
        <span className={styles.name}>sumribe</span>
      </button>
      {/* <p className={styles.tagline}>после разговора</p> */}
    </header>
  );
}
