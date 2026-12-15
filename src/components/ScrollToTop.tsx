import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

interface Position {
  y: number;
  focus?: { selector: string; index: number };
}

function hashTarget(hash: string) {
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

export default function ScrollToTop() {
  const location = useLocation();
  const navigation = useNavigationType();
  const previous = useRef(location);
  const positions = useRef(new Map<string, Position>());

  useLayoutEffect(() => {
    const original = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = original; };
  }, []);

  useLayoutEffect(() => {
    const { key, pathname, hash, search } = location;
    const changedPage = previous.current.pathname !== pathname;
    const entries = positions.current;
    const saved = navigation === 'POP' && entries.get(key);
    const target = hash && hashTarget(hash);
    const main = document.getElementById('main');

    if (saved) {
      window.scrollTo(0, saved.y);
      const control = saved.focus && main?.querySelectorAll<HTMLElement>(saved.focus.selector)[saved.focus.index];
      const bounds = control?.getBoundingClientRect();
      if (bounds && bounds.bottom > 0 && bounds.top < window.innerHeight) control?.focus({ preventScroll: true });
      else if (changedPage) main?.focus({ preventScroll: true });
    } else if (target) {
      target.scrollIntoView();
      target.focus({ preventScroll: true });
    } else if (changedPage || previous.current.hash || previous.current.search === search) {
      // Search and pagination own their focus, including while typing.
      window.scrollTo(0, 0);
      if (changedPage) main?.focus({ preventScroll: true });
    }
    previous.current = location;

    // Remember the outgoing page before React replaces it with a shorter one.
    const position: Position = { y: window.scrollY };
    const url = window.location.href;
    const rememberScroll = () => {
      // The URL can change before the new route commits and moves focus.
      if (window.location.href === url) position.y = window.scrollY;
    };
    const rememberControl = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest('a[href], button[aria-label]');
      position.focus = undefined;
      if (!main || !control) return;
      const attribute = control.hasAttribute('href') ? 'href' : 'aria-label';
      const selector = `${control.localName}[${attribute}="${CSS.escape(control.getAttribute(attribute)!)}"]`;
      // Several cards can have the same tag, or link to the same post.
      position.focus = { selector, index: Array.from(main.querySelectorAll(selector)).indexOf(control) };
    };
    window.addEventListener('scroll', rememberScroll, { passive: true });
    main?.addEventListener('click', rememberControl, true);
    return () => {
      window.removeEventListener('scroll', rememberScroll);
      main?.removeEventListener('click', rememberControl, true);
      if (entries.size >= 50) entries.delete(entries.keys().next().value!);
      entries.set(key, position);
    };
  }, [location, navigation]);

  return null;
}
