import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronDown, FiList } from 'react-icons/fi';
import { useDisclosure } from '../hooks/useDisclosure';

export interface ArticleSection {
  id: string;
  title: string;
}

const introduction = { id: 'introduction', title: 'Introduction' };

export default function ArticleOutline({ sections }: { sections: ArticleSection[] }) {
  const { open, setOpen, root, trigger } = useDisclosure<HTMLElement>();
  const [active, setActive] = useState(introduction);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const headings = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;
    let threshold = 0;
    const update = () => {
      frame = 0;
      // Short final sections may never reach the top of the viewport.
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
        setActive(sections[sections.length - 1]);
        return;
      }
      let current = introduction;
      for (const [index, heading] of headings.entries()) {
        if (!heading || heading.getBoundingClientRect().top > threshold) break;
        current = sections[index];
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      // Match CSS anchor offsets, including the compact menu on phones.
      const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      const margin = headings[0] ? parseFloat(getComputedStyle(headings[0]).scrollMarginTop) : 0;
      threshold = Math.max(top + margin + 2, Math.min(window.innerHeight * .25, 220));
      schedule();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
    };
  }, [sections]);

  // Keep the current link visible in a long outline without scrolling the page.
  useEffect(() => {
    const menu = list.current;
    const link = menu?.querySelector<HTMLElement>('[aria-current]');
    if (!menu || !link || menu.scrollHeight <= menu.clientHeight) return;
    const { top, bottom } = link.getBoundingClientRect();
    const bounds = menu.getBoundingClientRect();
    if (top < bounds.top) menu.scrollTop += top - bounds.top;
    if (bottom > bounds.bottom) menu.scrollTop += bottom - bounds.bottom;
  }, [active, open]);

  return (
    <nav className="article-outline" aria-label="On this page" ref={root}>
      <span className="eyebrow">On this page</span>
      <button
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls="article-sections"
        onClick={event => {
          // Make space below the trigger when the article header is still visible.
          if (!open && event.currentTarget.getBoundingClientRect().bottom > innerHeight * .4) {
            event.currentTarget.scrollIntoView({ block: 'start' });
          }
          setOpen(!open);
        }}
      >
        <FiList size={18} aria-hidden="true" />
        {active === introduction ? 'On this page' : (
          <span className="truncate"><span className="sr-only">On this page, </span>{active.title}</span>
        )}
        <FiChevronDown size={18} className="ml-auto" aria-hidden="true" />
      </button>
      <ol id="article-sections" ref={list}>
        {[introduction, ...sections].map(section => (
          <li key={section.id}>
            <Link to={'#' + section.id} aria-current={active === section ? 'location' : undefined}
              onClick={() => setOpen(false)}>
              {section.title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
