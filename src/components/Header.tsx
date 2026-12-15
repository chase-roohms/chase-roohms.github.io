import { Link, useLocation } from 'react-router-dom';
import { useDisclosure } from '../hooks/useDisclosure';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { FiMenu, FiX } from 'react-icons/fi';
import ThemeToggle from './ThemeToggle';

const navItems = [
  { path: '/', label: 'Home' },
  { path: '/about/', label: 'About' },
  { path: '/projects/', label: 'Projects' },
  { path: '/blog/', label: 'Blog' },
  { path: '/contact/', label: 'Contact' },
];

function Brand() {
  return (
    <Link to="/" aria-label="Chase Roohms, home" className="brand">
      <svg viewBox="0 0 72 36" width="62" height="31" fill="currentColor" aria-hidden="true">
        <path d="M33.7 12.7H24.4C23.4 10 21.2 8.4 17.5 8.4C12.3 8.4 9.5 12.5 9.5 18S12.3 27.6 17.5 27.6C21.1 27.6 23.4 26 24.5 22.8H33.8C32.5 30.7 26.5 35.5 17.5 35.5C7.2 35.5.3 28.2.3 18S7.2.5 17.5.5C26.3.5 32.4 5.2 33.7 12.7Z"/>
        <path fillRule="evenodd" d="M35 1H50C58.4 1 63 5.4 63 12.4C63 17.4 60.5 21 56.1 22.7L63.6 35H53.3L47 24H44V35H35V1ZM44 8.4V17H49.2C52.1 17 53.9 15.6 53.9 12.7C53.9 9.9 52.1 8.4 49.2 8.4H44Z"/>
        <circle cx="67.5" cy="30.8" r="4.4" className="text-accent" />
      </svg>
    </Link>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const { open, setOpen, root, trigger } = useDisclosure<HTMLElement>();

  const links = navItems.map(({ path, label }) => {
    const active = path === '/' ? pathname === '/' : `${pathname}/`.startsWith(path);
    return (
      <li key={path}>
        <Link to={path} aria-current={active ? 'page' : undefined}>{label}</Link>
      </li>
    );
  });

  return (
    <header className="site-header">
      <nav className="section-container site-nav" aria-label="Main" ref={root} onClick={event => {
        if (event.target instanceof Element && event.target.closest('a')) setOpen(false);
      }}>
        <Brand />
        <ul className="nav-links">{links}</ul>
        <div className="nav-tools">
          <a
            className="icon-button"
            href="https://github.com/chase-roohms"
            target="_blank" rel="noopener noreferrer" aria-label="GitHub"
          >
            <FaGithub aria-hidden="true" size={21} />
          </a>
          <a
            className="icon-button"
            href="https://www.linkedin.com/in/chaseroohms"
            target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"
          >
            <FaLinkedin aria-hidden="true" size={20} />
          </a>
          <span className="h-5 w-px bg-gray-700" aria-hidden="true" />
          <ThemeToggle />
          <button
            type="button"
            ref={trigger}
            className="icon-button menu-toggle"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-controls={open ? 'site-links' : undefined}
            aria-expanded={open}
          >
            {open ? <FiX aria-hidden="true" size={23} /> : <FiMenu aria-hidden="true" size={23} />}
          </button>
        </div>
        {open && <ul id="site-links" className="nav-links is-open">{links}</ul>}
      </nav>
    </header>
  );
}
