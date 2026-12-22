import { useEffect, useRef } from 'react';
import styles from './Textarea.module.scss';

export default function Textarea({ onChange, value }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current && ref.current.innerText !== value) {
      ref.current.innerText = value;
    }
  }, [value]);
  return (
    <div
      ref={ref}
      contentEditable
      className={styles['textarea']}
      onInput={(e) => onChange(e.currentTarget.innerText)}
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

        onChange(e.currentTarget.innerText);
      }}
    ></div>
  );
}
