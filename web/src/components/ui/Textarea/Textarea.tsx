import { useEffect, useRef } from 'react';
import styles from './Textarea.module.scss';

type TextareaProps = {
  onChange: (value: string) => void;
  value: string;
  placeholder: string;
};

export default function Textarea({
  onChange,
  value,
  placeholder,
}: TextareaProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && ref.current.innerText !== value) {
      ref.current.innerText = value;
    }
  }, [value]);

  return (
    <div className={styles['textarea-wrapper']}>
      <div
        ref={ref}
        contentEditable
        role='textbox'
        aria-multiline='true'
        data-empty={!value}
        data-placeholder={placeholder}
        className={styles.textarea}
        suppressContentEditableWarning
        onInput={(e) => {
          const value = e.currentTarget.innerText;

          if (!value.trim()) {
            e.currentTarget.innerHTML = '';
          }

          e.currentTarget.dataset.empty = String(!value.trim());
          onChange(value.trim() ? value : '');
        }}
        onPaste={(e) => {
          e.preventDefault();

          const text = e.clipboardData.getData('text/plain');
          const selection = window.getSelection();

          if (!selection || !selection.rangeCount) return;

          const range = selection.getRangeAt(0);
          range.deleteContents();

          const node = document.createTextNode(text);
          range.insertNode(node);

          range.setStartAfter(node);
          range.collapse(true);

          selection.removeAllRanges();
          selection.addRange(range);

          const value = e.currentTarget.innerText;
          e.currentTarget.dataset.empty = String(!value);
          onChange(value);
        }}
      />
    </div>
  );
}
