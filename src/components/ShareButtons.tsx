import { useDisclosure } from '../hooks/useDisclosure';
import { FaLinkedin, FaReddit } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { FiLink, FiCheck, FiShare2 } from 'react-icons/fi';
import { useCopy } from '../hooks/useCopy';

interface ShareButtonsProps {
  url: string;
  title: string;
  description?: string;
}

export default function ShareButtons({ url, title, description }: ShareButtonsProps) {
  const { open, setOpen, root, trigger } = useDisclosure<HTMLDivElement>();
  const { status, copy } = useCopy();
  const twitterText = description ? `${title} - ${description}` : title;
  const shareLinks = [
    {
      name: 'Twitter',
      icon: FaXTwitter,
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(twitterText)}`,
    },
    {
      name: 'LinkedIn',
      icon: FaLinkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
    {
      name: 'Reddit',
      icon: FaReddit,
      href: `https://reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}${description ? `&text=${encodeURIComponent(description)}` : ''}`,
    },
  ];

  return (
    <div className="relative ml-auto shrink-0" ref={root}>
      <button ref={trigger} type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="text-link" aria-label="Share post">
        <FiShare2 aria-hidden="true" /> <span>Share</span>
      </button>
      {open && (
        <div className="share-menu surface absolute right-0 z-10 mt-2 rounded-2xl shadow-lg">
          <div className="flex justify-between">
            {shareLinks.map(({ name, icon: Icon, href }) => (
              <a className="icon-button" key={name} href={href} target="_blank" rel="noopener noreferrer"
                aria-label={`Share on ${name}`} title={`Share on ${name}`}>
                <Icon size={19} aria-hidden="true" />
              </a>
            ))}
            <button type="button" className="icon-button" onClick={() => copy(url)} aria-label="Copy link" title="Copy link">
              {status === 'copied' ? <FiCheck size={19} className="text-primary-400" /> : <FiLink size={19} />}
            </button>
          </div>
          <div role="status" className="text-center text-sm">
            {status === 'copied' && 'Link copied'}
            {status === 'error' && <p>Copy the link manually <span className="block select-all break-all">{url}</span></p>}
          </div>
        </div>
      )}
    </div>
  );
}
