import { FiArrowUp, FiArrowUpRight } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="border-t border-gray-800">
      <div className="section-container flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6 text-sm text-gray-400 md:py-8">
        <p className="max-sm:order-last max-sm:w-full">© {new Date().getFullYear()} Chase Roohms. All rights reserved.</p>
        <div className="flex items-center gap-6 sm:ml-auto">
          <a href="https://github.com/chase-roohms" target="_blank" rel="noopener noreferrer" className="text-link">
            GitHub <FiArrowUpRight aria-hidden="true" />
          </a>
          <a href="https://www.linkedin.com/in/chaseroohms" target="_blank" rel="noopener noreferrer" className="text-link">
            LinkedIn <FiArrowUpRight aria-hidden="true" />
          </a>
        </div>
        <a href="#top" className="icon-button border border-gray-700 text-gray-100" aria-label="Back to top">
          <FiArrowUp size={18} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
