import { memo } from "react";
import { SITE_URL, SOCIAL_LINKS } from "@/lib/constants";
import { currentEmployment } from "@/lib/employment";
import masterCV from "@/lib/professional-profile.json";

// JSON-LD Structured Data for SEO
function StructuredData() {
  // Only a job without an end date counts as current, so the data stays correct
  // when a position ends without a new deploy.
  const current = currentEmployment().find((job) => !job.end);
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: masterCV.profile.name,
    description: masterCV.profile.headline,
    ...(current ? { jobTitle: current.title } : {}),
    ...(current && current.employer !== 'Self-employed'
      ? { worksFor: { '@type': 'Organization', name: current.employer } }
      : {}),
    homeLocation: { '@type': 'Place', name: masterCV.profile.location },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'FH Technikum Wien' },
    url: SITE_URL,
    sameAs: [
      SOCIAL_LINKS.linkedin,
      SOCIAL_LINKS.github,
      SOCIAL_LINKS.instagram,
      SOCIAL_LINKS.facebook,
    ],
    email: SOCIAL_LINKS.email,
    ...(SOCIAL_LINKS.phone ? { telephone: SOCIAL_LINKS.phone } : {}),
    knowsAbout: [
      'Web Development',
      'React',
      'Next.js',
      'TypeScript',
      'JavaScript',
      'WordPress',
      'Frontend Development',
      'Full Stack Development',
      'Workflow Automation',
      'LLM Integration',
      'AI Code Review',
      'Identity Automation',
      'IT Training',
      'API Integrations',
    ],
    hasCredential: [
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'Bachelor of Science in Engineering (BSc)',
        description: 'Smart Homes and Assistive Technologies',
        credentialCategory: 'Degree',
        educationalLevel: 'Bachelor',
        recognizedBy: { '@type': 'CollegeOrUniversity', name: 'FH Technikum Wien' },
      },
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'Meta Front-End Developer',
        credentialCategory: 'Certificate',
        educationalLevel: 'Professional',
        recognizedBy: {
          '@type': 'Organization',
          name: 'Meta',
        },
      },
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'AWS Cloud Solutions Architect',
        credentialCategory: 'Certificate',
        educationalLevel: 'Professional',
        recognizedBy: {
          '@type': 'Organization',
          name: 'Amazon Web Services',
        },
      },
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'Google IT Automation with Python',
        credentialCategory: 'Certificate',
        educationalLevel: 'Professional',
        recognizedBy: {
          '@type': 'Organization',
          name: 'Google',
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
    />
  );
}

export default memo(StructuredData);
