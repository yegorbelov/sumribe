import { LogoIcon } from '@/components/icons/LogoIcon';
import styles from './Header.module.scss';

type HeaderProps = {
  onLogoClick: () => void;
};

export function Header({ onLogoClick }: HeaderProps) {
  return (
    <header className={styles.header}>
      <button type='button' onClick={onLogoClick} className={styles['header__logo']}>
        <LogoIcon className={styles['header__mark']} />
        <span className={styles['header__name']}>sumribe</span>
      </button>
      {/* <p className={styles['header__tagline']}>после разговора</p> */}
    </header>
  );
}
