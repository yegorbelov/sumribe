import type { ComponentPropsWithRef } from 'react';
import styles from './Button.module.scss';

export default function Button({ children, className, ...props }: ComponentPropsWithRef<'button'>) {
  return (
    <button type="button" {...props} className={`${styles.button} ${className ?? ''}`}>
      {children}
    </button>
  );
}
