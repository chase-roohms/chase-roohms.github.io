import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useSyncExternalStore } from 'react';
import { FiArrowRight, FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import FeaturedPost from '../components/FeaturedPost';
import FeatureCard from '../components/FeatureCard';
import Portrait from '../components/Portrait';
import { getFeaturedProject } from '../utils/projectsData';
import ProjectStats from '../components/ProjectStats';
import { profileData } from '../utils/profileData';
import { getPageTitle } from '../utils/pageTitle';
import { getAllBlogPostsSync } from '../utils/blogLoader';
import TransmuteCover from '../components/TransmuteCover';
import './home.css';

const austinClock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
});

function subscribeToClock(update: () => void) {
  const timer = window.setInterval(update, 1000);
  return () => window.clearInterval(timer);
}

function LocalTime() {
  const time = useSyncExternalStore(subscribeToClock, () => austinClock.format(Date.now()), () => null);

  return (
    <div className="eyebrow local-time">
      <FiMapPin size={16} className="text-accent" aria-hidden="true" />
      Austin, TX
      {time && <span>{time}</span>}
    </div>
  );
}

function HighlightHeading({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="highlight-heading">
      <h2 className="section-heading">{title}</h2>
      <Link to={href} className="text-link shrink-0">{link} <FiArrowRight aria-hidden="true" /></Link>
    </div>
  );
}

export default function Home() {
  const [firstName, lastName] = profileData.name.split(' ');
  const recentPost = getAllBlogPostsSync()[0];
  const featuredProject = getFeaturedProject();

  return (
    <>
      <Helmet>
        <title>{getPageTitle()}</title>
        <meta name="description" content="Senior Software Engineer on the AI Developer Platform team at SolarWinds, building enterprise AI infrastructure and developer tooling. Explore my projects, blog posts, and professional journey." />
        <meta name="author" content="Chase Roohms" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://chaseroohms.com/" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Chase Roohms" />
        <meta property="og:title" content="Chase Roohms - Senior Software Engineer" />
        <meta property="og:description" content="Senior Software Engineer on the AI Developer Platform team at SolarWinds, building enterprise AI infrastructure and developer tooling." />
        <meta property="og:image" content="https://chaseroohms.com/social-preview.webp" />
        <meta property="og:image:type" content="image/webp" />
        <meta property="og:image:alt" content="Chase Roohms - Software Engineer Portfolio" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Chase Roohms - Senior Software Engineer" />
        <meta name="twitter:description" content="Senior Software Engineer on the AI Developer Platform team at SolarWinds, building enterprise AI infrastructure and developer tooling." />
        <meta name="twitter:image" content="https://chaseroohms.com/social-preview.webp" />
        <link rel="canonical" href="https://chaseroohms.com/" />
      </Helmet>

      <section className="hero" aria-labelledby="hero-title">
        <div className="section-container hero-body">
          <div className="hero-intro">
            <LocalTime />
            <h1 id="hero-title" className="hero-name">
              {firstName}<br />{lastName}
            </h1>
            <p className="hero-role">Senior Software Engineer</p>
            <p className="hero-bio">
              Building the AI Developer Platform at SolarWinds.{' '}<br />
              Founder of{' '}
              <a href="https://transmute.sh" target="_blank" rel="noopener noreferrer">Transmute</a>.
            </p>
            <div className="hero-actions">
              <Link to="/about/" className="btn-primary">
                About me <FiArrowRight aria-hidden="true" />
              </Link>
              <a href="https://www.google.com/search?q=Chase+Roohms" target="_blank" rel="noopener noreferrer" className="btn-secondary">
                Google me <FiArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
          <Portrait />
        </div>
      </section>

      <div className="section-container home-highlights">
        {featuredProject && (
          <section>
            <HighlightHeading title="Featured project" href="/projects/" link="All projects" />
            <FeatureCard
              href={featuredProject.link ?? '/projects/'}
              external
              cover={featuredProject.id === 'transmute' ? <TransmuteCover /> : <img src={featuredProject.image} alt="" />}
              category="Open source · Self-hosted"
              title={featuredProject.title}
              description={featuredProject.description}
              footer={<ProjectStats project={featuredProject} />}
              action="transmute.sh"
            />
          </section>
        )}
        {recentPost && (
          <section>
            <HighlightHeading title="Latest writing" href="/blog/" link="All posts" />
            <FeaturedPost post={recentPost} />
          </section>
        )}
      </div>
    </>
  );
}
