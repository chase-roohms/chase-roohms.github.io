import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FiArrowLeft } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { getPageTitle } from '../utils/pageTitle';

const funMessages = [
  {
    title: "Beep Boop!",
    message: "My automation scripts couldn't find this page. Looks like it's a manual intervention situation!",
  },
  {
    title: "Houston, we have a problem",
    message: "This page escaped the deployment pipeline. Even my CI/CD skills can't bring it back!",
  },
  {
    title: "Coffee Not Found",
    message: "This page is like my coffee on a Monday morning... nowhere to be found. But unlike coffee, it doesn't actually exist.",
  },
  {
    title: "It's Not a Bug...",
    message: "...it's a feature! Just kidding, this page genuinely doesn't exist. Not everything can be solved with DevOps.",
  },
  {
    title: "Infrastructure Error",
    message: "Looks like this page wasn't provisioned. Even Infrastructure as Code has its limits!",
  },
  {
    title: "Container Not Found",
    message: "This page isn't in any of my Docker containers. Trust me, I checked all the layers!",
  },
];

export default function NotFound() {
  const [message] = useState(() => 
    funMessages[Math.floor(Math.random() * funMessages.length)]
  );

  return (
    <>
      <Helmet>
        <title>{getPageTitle('Page Not Found')}</title>
        <meta name="description" content="The page you're looking for doesn't exist." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="section-container page-body flex min-h-[65vh] flex-col items-center justify-center text-center">
        <h1 className="page-title text-8xl sm:text-9xl">404</h1>
        <h2 className="mt-6 text-3xl font-semibold">{message.title}</h2>
        <p className="mb-8 mt-3 max-w-lg text-lg leading-relaxed text-gray-300">{message.message}</p>
        <Link to="/" className="btn-primary back-link"><FiArrowLeft aria-hidden="true" /> Back home</Link>
      </div>
    </>
  );
}
