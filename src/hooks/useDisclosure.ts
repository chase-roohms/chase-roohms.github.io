import { useEffect, useRef, useState } from 'react';

// Shared behavior for the site menu, article outline and sharing controls.
export function useDisclosure<T extends HTMLElement>() {
  const [open, setOpen] = useState(false);
  const root = useRef<T>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) close();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        trigger.current?.focus({ preventScroll: true });
      }
    };
    // A responsive layout can replace the expanded menu with inline links.
    const resize = new ResizeObserver(() => {
      if (!trigger.current?.offsetWidth) close();
    });
    if (trigger.current) resize.observe(trigger.current);
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    window.addEventListener('popstate', close);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      window.removeEventListener('popstate', close);
      resize.disconnect();
    };
  }, [open]);

  return { open, setOpen, root, trigger };
}
