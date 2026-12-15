import { useState } from 'react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { FiArrowUpRight, FiCheckCircle, FiMail, FiSend } from 'react-icons/fi';
import { Helmet } from 'react-helmet-async';
import { getPageTitle } from '../utils/pageTitle';

export default function Contact() {
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const submitting = formState === 'submitting';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormState('submitting');

    try {
      const response = await fetch('https://formspree.io/f/xblnezrg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setFormState('success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setFormState('error');
      }
    } catch {
      setFormState('error');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (formState !== 'idle') setFormState('idle');
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  const contactLinks = [
    {
      name: 'Email',
      href: 'mailto:chaseroohms@gmail.com',
      icon: FiMail,
      handle: 'chaseroohms@gmail.com',
    },
    {
      name: 'GitHub',
      href: 'https://github.com/chase-roohms',
      icon: FaGithub,
      handle: '@chase-roohms',
    },
    {
      name: 'LinkedIn',
      href: 'https://www.linkedin.com/in/chaseroohms',
      icon: FaLinkedin,
      handle: 'Chase Roohms',
    },
  ];

  return (
    <>
      <Helmet>
        <title>{getPageTitle('Contact')}</title>
        <meta name="description" content="Get in touch with Chase Roohms via email, GitHub, or LinkedIn. Let's connect!" />
        <meta name="author" content="Chase Roohms" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://chaseroohms.com/contact/" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Chase Roohms" />
        <meta property="og:title" content="Contact - Chase Roohms" />
        <meta property="og:description" content="Get in touch with Chase Roohms via email, GitHub, or LinkedIn. Let's connect!" />
        <meta property="og:image" content="https://chaseroohms.com/social-preview.webp" />
        <meta property="og:image:type" content="image/webp" />
        <meta property="og:image:alt" content="Chase Roohms - Software Engineer Portfolio" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Contact - Chase Roohms" />
        <meta name="twitter:description" content="Get in touch with Chase Roohms via email, GitHub, or LinkedIn. Let's connect!" />
        <meta name="twitter:image" content="https://chaseroohms.com/social-preview.webp" />
        <link rel="canonical" href="https://chaseroohms.com/contact/" />
      </Helmet>
      <div className="section-container page-body contact-page">
        <div className="md:pt-5">
          <h1 className="page-title">Get in touch</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-gray-300 sm:text-xl">
            Have a question about a project or something I wrote? Send me a note.
          </p>
          <ul className="mt-8 max-w-md divide-y divide-gray-800 border-y border-gray-800 sm:mt-10">
            {contactLinks.map(({ name, href, icon: Icon, handle }) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer"
                  className="group flex items-center gap-4 py-4 hover:text-primary-400 sm:py-5">
                  <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-sm text-gray-400">{handle}</span>
                  </span>
                  <FiArrowUpRight aria-hidden="true" className="ml-auto h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="md:surface flex min-w-0 flex-col gap-5 md:rounded-2xl md:p-7 lg:p-10"
          aria-labelledby="form-title" aria-busy={submitting}>
          <h2 id="form-title" className="section-heading mb-2">Send a message</h2>
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-semibold">Name</label>
            <input type="text" id="name" name="name" autoComplete="name" className="field"
              value={formData.name} onChange={handleChange} readOnly={submitting} required placeholder="Your name" />
          </div>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email</label>
            <input type="email" id="email" name="email" autoComplete="email" className="field"
              value={formData.email} onChange={handleChange} readOnly={submitting} required placeholder="you@example.com" />
          </div>
          <div>
            <label htmlFor="message" className="mb-2 block text-sm font-semibold">Message</label>
            <textarea id="message" name="message" className="field min-h-32 resize-y" rows={5}
              value={formData.message} onChange={handleChange} readOnly={submitting} required placeholder="What’s on your mind?" />
          </div>

          {formState === 'success' && (
            <p role="status" className="flex items-start gap-2 font-medium text-green-800 dark:text-green-300">
              <FiCheckCircle className="mt-1 shrink-0" aria-hidden="true" />
              Thanks for reaching out! Your message was sent.
            </p>
          )}
          {formState === 'error' && (
            <p role="alert" className="text-red-800 dark:text-red-300">
              I couldn’t receive your message. Please try again or{' '}
              <a className="font-semibold underline underline-offset-4" href="mailto:chaseroohms@gmail.com">email me directly</a>.
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary mt-1">
            {submitting ? 'Sending…' : <>Send message <FiSend aria-hidden="true" /></>}
          </button>
        </form>
      </div>
    </>
  );
}
