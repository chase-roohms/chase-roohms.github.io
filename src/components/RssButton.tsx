import { useRef } from 'react';
import { FiArrowUpRight, FiCheck, FiCopy, FiRss, FiX } from 'react-icons/fi';
import { useCopy } from '../hooks/useCopy';

const rssUrl = 'https://chaseroohms.com/blog-rss.xml';

export default function RssButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { status, copy, reset } = useCopy();

  return (
    <>
      <button type="button" className="text-link" aria-label="Subscribe to RSS feed" aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        <FiRss className="text-primary-400" aria-hidden="true" /> RSS
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="rss-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-gray-950 text-gray-100 shadow-xl backdrop:bg-black/50"
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onClose={reset}
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="section-heading" id="rss-title">RSS feed</h2>
            <button type="button" className="icon-button -mr-2" aria-label="Close dialog" onClick={() => dialog.current?.close()}>
              <FiX size={22} aria-hidden="true" />
            </button>
          </div>
          <p className="mb-5 mt-3 text-gray-300">Add this URL to your feed reader to get new posts as I publish them.</p>
          <code className="surface block select-all break-words rounded-xl px-3 py-4 text-xs sm:text-sm">{rssUrl}</code>
          {status === 'error' && <p className="mt-3 text-sm text-primary-400" role="alert">Copy failed. Select the URL above to copy it manually.</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn-primary flex-1 whitespace-nowrap px-4" onClick={() => copy(rssUrl)}>
              {status === 'copied' ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
              <span aria-live="polite">{status === 'copied' ? 'Copied' : 'Copy URL'}</span>
            </button>
            <a href={rssUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary flex-1 whitespace-nowrap px-4">
              Open feed <FiArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
