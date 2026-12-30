import { useCallback, useRef, useState } from 'react';
import type { ToastMessage } from '@/components/ui/Toast/Toast';

export function useToasts() {
  const [messages, setMessages] = useState<ToastMessage[]>([]);
  const nextId = useRef(0);
  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    const id = nextId.current++;
    setMessages((current) => [...current, { id, type, text }]);
  }, []);
  const dismiss = useCallback((id: number) => {
    setMessages((current) => current.filter((message) => message.id !== id));
  }, []);
  return { messages, notify, dismiss };
}
