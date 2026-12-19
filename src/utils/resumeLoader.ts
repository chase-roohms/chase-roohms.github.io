import yaml from 'js-yaml';
import resumeYaml from '../content/resume/resume.yaml?raw';

interface SocialNetwork {
  network: string;
  username: string;
}

interface Experience {
  company: string;
  position: string;
  start_date: string;
  end_date: string;
  location?: string;
  highlights?: string[];
}

interface HonorAward {
  name: string;
  location: string;
  date: string;
  summary: string;
}

interface Education {
  institution: string;
  area: string;
  degree: string;
  start_date: string;
  end_date: string;
  location: string;
  certifications?: string;
}

interface ResumeData {
  locale: { month_abbreviations: string[] };
  cv: {
    name: string;
    headline: string;
    location: string;
    phone: string;
    email: string;
    social_networks: SocialNetwork[];
    sections: {
      summary?: string[];
      technical_skills?: Array<{ label: string; details: string }>;
      professional_experience?: Experience[];
      honors_and_awards?: HonorAward[];
      education_and_certifications?: Education[];
    };
  };
}

// Parse the YAML content
const resumeData = yaml.load(resumeYaml) as ResumeData;
const resumeSections = resumeData.cv.sections;

function formatDate(dateStr: string): string {
  if (dateStr === 'present') return 'Present';
  const [year, month] = dateStr.split('-');
  return `${resumeData.locale.month_abbreviations[Number(month) - 1]} ${year}`;
}

function formatDateRange(startDate: string, endDate: string): string {
  return `${formatDate(startDate)} - ${formatDate(endDate)}`;
}

// Export transformed data for use in components
export const getExperiences = () => {
  const experiences = resumeSections.professional_experience ?? [];

  return experiences.map((exp, index) => ({
    id: experiences.length - index, // Reverse order for display
    title: exp.position,
    company: exp.company,
    period: formatDateRange(exp.start_date, exp.end_date),
    achievements: exp.highlights ?? [],
  }));
};

export const getCertifications = () => {
  const certifications = (resumeSections.education_and_certifications ?? []).flatMap(
    entry => entry.certifications?.split(', ') ?? [],
  );

  return certifications.map((title, index) => ({
    id: certifications.length - index,
    title,
    period: 'Aug 2025',
    link: '',
  }));
};

export const getHonorsAndAwards = () => {
  const honorsAndAwards = resumeSections.honors_and_awards ?? [];

  return honorsAndAwards.map((honor, index) => ({
    id: honorsAndAwards.length - index,
    title: honor.name,
    institution: honor.location,
    period: formatDate(honor.date),
    details: honor.summary,
  }));
};

export const getEducation = () => {
  const education = resumeSections.education_and_certifications ?? [];

  return education.map((edu, index) => ({
    id: index + 1,
    title: `${edu.degree} in ${edu.area}`,
    institution: edu.institution,
    period: formatDateRange(edu.start_date, edu.end_date),
  }));
};

export const getSkillGroups = () => {
  return (resumeSections.technical_skills ?? []).map((group) => ({
    label: group.label,
    items: group.details.split(',').map((item) => item.trim()).filter(Boolean),
  }));
};

export const getSummary = () => {
  return resumeSections.summary?.[0] ?? '';
};

export const getContactInfo = () => ({
  name: resumeData.cv.name,
  email: resumeData.cv.email,
  phone: resumeData.cv.phone,
  location: resumeData.cv.location,
  socialNetworks: resumeData.cv.social_networks,
});
