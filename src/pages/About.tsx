import type { ReactNode } from 'react';
import { FiLayers, FiArrowUpRight, FiBookOpen, FiBriefcase, FiDownload, FiMapPin } from 'react-icons/fi';
import { Helmet } from 'react-helmet-async';
import Skills from '../components/Skills';
import BiographyText from '../components/BiographyText';
import { getExperiences, getHonorsAndAwards, getEducation, getContactInfo } from '../utils/resumeLoader';
import { profileData } from '../utils/profileData';
import { getPageTitle } from '../utils/pageTitle';
import headshot from '../assets/images/headshot.webp';

function ResumeSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="resume-section">
      <h2 className="section-heading">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export default function About() {
  const { name, biography } = profileData;
  const { location } = getContactInfo();
  const experiences = getExperiences();

  // Certifications with links - these aren't in the YAML, so we maintain them here
  const certifications = [
    {
      id: 2,
      title: 'GitHub Actions (GH-200)',
      period: 'Aug 2025',
      link: 'https://learn.microsoft.com/en-us/users/chaseroohms-6404/credentials/d9a24be84c644268',
    },
    {
      id: 1,
      title: 'GitHub Copilot (GH-300)',
      period: 'Aug 2025',
      link: 'https://learn.microsoft.com/en-us/users/chaseroohms-6404/credentials/74d82a397bfdb509',
    },
  ];
  
  const honors = getHonorsAndAwards();
  const education = getEducation();

  return (
    <>
      <Helmet>
        <title>{getPageTitle('About')}</title>
        <meta name="description" content="Senior Software Engineer on the AI Developer Platform team at SolarWinds, building enterprise AI infrastructure and developer tooling." />
        <meta name="author" content="Chase Roohms" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://chaseroohms.com/about/" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Chase Roohms" />
        <meta property="og:title" content="About - Chase Roohms" />
        <meta property="og:description" content="Senior Software Engineer on the AI Developer Platform team at SolarWinds, building enterprise AI infrastructure and developer tooling." />
        <meta property="og:image" content="https://chaseroohms.com/social-preview.webp" />
        <meta property="og:image:type" content="image/webp" />
        <meta property="og:image:alt" content="Chase Roohms - Software Engineer Portfolio" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="About Chase Roohms" />
        <meta name="twitter:description" content="Senior Software Engineer on the AI Developer Platform team at SolarWinds, building enterprise AI infrastructure and developer tooling." />
        <meta name="twitter:image" content="https://chaseroohms.com/social-preview.webp" />
        <link rel="canonical" href="https://chaseroohms.com/about/" />
      </Helmet>
      <div className="section-container page-body">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-8 lg:pb-12">
          <h1 className="page-title max-sm:text-[clamp(2rem,10vw,3.125rem)]">About me</h1>
          <a href="/resume.pdf" download="Chase-Roohms-Resume.pdf" className="btn-primary max-sm:gap-2 max-sm:px-3.5">
            <FiDownload aria-hidden="true" /> <span><span className="max-sm:sr-only">Download </span>Résumé</span>
          </a>
        </div>

        <section aria-label="Background" className="resume-section">
          <aside aria-label="Quick facts" className="grid items-center gap-5 max-sm:relative sm:grid-cols-[auto_1fr] lg:grid-cols-1">
            <img src={headshot} width={1474} height={1475} alt={name} className="aspect-square rounded-2xl object-cover max-sm:absolute max-sm:right-0 max-sm:top-0 max-sm:w-[24%] max-sm:rounded-full sm:w-40 lg:w-64" />
            <div>
              <h2 className="mb-4 text-2xl font-semibold max-sm:pr-[26%]">{name}</h2>
              <ul className="space-y-2.5 text-gray-300">
                <li className="flex items-center gap-3"><FiMapPin aria-hidden="true" />{location}</li>
                <li className="flex items-center gap-3"><FiBriefcase aria-hidden="true" />Senior Software Engineer</li>
                <li className="flex items-center gap-3"><FiBookOpen aria-hidden="true" />BS in Computer Science</li>
                <li className="flex items-center gap-3">
                  <FiLayers aria-hidden="true" />
                  <a href="https://transmute.sh" target="_blank" rel="noopener noreferrer" className="text-link -my-2 text-base">
                    Founder of Transmute <FiArrowUpRight aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </aside>
          <div className="space-y-5">
            <BiographyText
              paragraphs={biography}
              className="text-[1.0625rem] leading-[1.7] text-gray-300 sm:text-lg/[1.7] xl:text-xl/[1.7]"
            />
          </div>
        </section>

        {experiences.length > 0 && (
          <ResumeSection title="Experience">
            <ol className="ml-1">
              {experiences.map(experience => (
                <li key={experience.id} className="relative border-l border-gray-700 pb-10 pl-6 last:border-transparent last:pb-0 md:pl-9">
                  <span aria-hidden="true" className={`absolute -left-[6px] top-[5px] block h-[11px] w-[11px] rounded-full ring-4 ring-gray-950 ${experience.period.includes('Present') ? 'bg-accent' : 'bg-gray-600'}`} />
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-400">
                    <span className="font-medium text-gray-200">{experience.company}</span>
                    <span aria-hidden="true" className="h-3 w-px bg-gray-700" />
                    {experience.period}
                  </div>
                  <h3 className="mt-2 text-[1.375rem] font-semibold leading-tight tracking-[-.025em] sm:text-2xl">
                    {experience.title}
                  </h3>
                  {experience.achievements.length > 0 && (
                    <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-gray-300 marker:text-gray-600">
                      {experience.achievements.map(achievement => <li key={achievement} className="pl-1">{achievement}</li>)}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </ResumeSection>
        )}

        <ResumeSection title="Skills &amp; technologies">
          <Skills />
        </ResumeSection>

        <ResumeSection title="Certifications">
          <ul className="divide-y divide-gray-800">
            {certifications.map(cert => (
              <li key={cert.id} className="py-4 first:pt-0 last:pb-0">
                <a href={cert.link} target="_blank" rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-5 hover:text-primary-400">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">{cert.title}</h3>
                    <p className="mt-1 text-sm text-gray-400">{cert.period}</p>
                  </div>
                  <FiArrowUpRight aria-hidden="true" className="shrink-0 text-xl" />
                </a>
              </li>
            ))}
          </ul>
        </ResumeSection>

        {honors.length > 0 && (
          <ResumeSection title="Honors &amp; awards">
            {honors.map(honor => (
              <div key={honor.id} className="mb-6 last:mb-0">
                <h3 className="text-xl font-semibold tracking-tight">{honor.title}</h3>
                <p className="mt-1 text-gray-400">{honor.institution} · {honor.period}</p>
                <p className="mt-3 text-gray-300">{honor.details}</p>
              </div>
            ))}
          </ResumeSection>
        )}

        {education.length > 0 && (
          <ResumeSection title="Education">
            {education.map(edu => (
              <div key={edu.id} className="mb-6 last:mb-0">
                <h3 className="text-xl font-semibold tracking-tight">{edu.title}</h3>
                <p className="mt-1 text-gray-300">{edu.institution}</p>
                <p className="mt-1 text-sm text-gray-400">{edu.period}</p>
              </div>
            ))}
          </ResumeSection>
        )}
      </div>
    </>
  );
}
