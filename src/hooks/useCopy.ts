import { useEffect, useRef, useState } from 'react';

// Clipboard access can be denied even when the API is available.
export function useCopy() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy(value: string) {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
      timer.current = window.setTimeout(() => setStatus('idle'), 2400);
    } catch {
      setStatus('error');
    }
  }

  return { status, copy, reset: () => setStatus('idle') };
}
