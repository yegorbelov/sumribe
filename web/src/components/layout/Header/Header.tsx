import { Trash2 } from 'lucide-react';
import { LogoIcon } from '@/components/icons/LogoIcon';
import Button from '@/components/ui/Button/Button';
import styles from './Header.module.scss';

type HeaderProps = {
  onLogoClick: () => void;
  onClearAll: () => void;
  canClear: boolean;
};

export function Header({ onLogoClick, onClearAll, canClear }: HeaderProps) {
  return (
    <header className={styles.header}>
      <button
        type='button'
        onClick={onLogoClick}
        className={styles['header__logo']}
      >
        <LogoIcon className={styles['header__mark']} />
        <span className={styles['header__name']}>sumribe</span>
      </button>
      {canClear && (
        <Button
          className={styles['header__clear']}
          onClick={onClearAll}
          aria-label='Очистить всё'
          title='Очистить всё'
        >
          <Trash2 size={20} strokeWidth={1.8} aria-hidden='true' />
          <span className={styles['header__clear-label']}>Очистить</span>
        </Button>
      )}
    </header>
  );
}
