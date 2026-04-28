/**
 * Anonymizes resume text by removing personally identifiable information
 * and mapping institutions to tiers to reduce bias
 */

const UNIVERSITY_TIERS: Record<string, string> = {
  // Tier 1: Elite universities
  harvard: 'T1-Elite',
  yale: 'T1-Elite',
  stanford: 'T1-Elite',
  mit: 'T1-Elite',
  princeton: 'T1-Elite',
  cambridge: 'T1-Elite',
  oxford: 'T1-Elite',
  
  // Tier 2: Top research universities
  'uc berkeley': 'T2-Top',
  'caltech': 'T2-Top',
  'carnegie mellon': 'T2-Top',
  'penn': 'T2-Top',
  'duke': 'T2-Top',
  'northwestern': 'T2-Top',
  'cornell': 'T2-Top',
  'johns hopkins': 'T2-Top',
  
  // Tier 3: Good state schools and well-known universities
  'michigan': 'T3-Good',
  'california': 'T3-Good',
  'texas': 'T3-Good',
  'illinois': 'T3-Good',
  'virginia': 'T3-Good',
  'georgia tech': 'T3-Good',
  'boston college': 'T3-Good',
  'nyu': 'T3-Good',
};

function getUniversityTier(text: string): string {
  const lower = text.toLowerCase();
  for (const [university, tier] of Object.entries(UNIVERSITY_TIERS)) {
    if (lower.includes(university)) {
      return tier;
    }
  }
  return 'University';
}

export interface AnonymizedResume {
  anonymizedText: string;
  candidateId: string;
  removedInfo: {
    foundNames: string[];
    foundPhones: string[];
    foundEmails: string[];
    foundAges: string[];
  };
}

export function anonymizeResume(resumeText: string, candidateIndex: number): AnonymizedResume {
  const candidateId = generateCandidateId(candidateIndex);
  const removedInfo = {
    foundNames: [] as string[],
    foundPhones: [] as string[],
    foundEmails: [] as string[],
    foundAges: [] as string[],
  };

  let anonymized = resumeText;

  // Remove email addresses
  const emailRegex = /[\w\.-]+@[\w\.-]+\.\w+/g;
  const emails = anonymized.match(emailRegex) || [];
  removedInfo.foundEmails = emails;
  anonymized = anonymized.replace(emailRegex, '[EMAIL]');

  // Remove phone numbers (various formats)
  const phoneRegex = /(?:\+?1[-.\s]?)?\(?(?:\d{3})\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  const phones = anonymized.match(phoneRegex) || [];
  removedInfo.foundPhones = phones;
  anonymized = anonymized.replace(phoneRegex, '[PHONE]');

  // Remove common age patterns (e.g., "Age: 28", "28 years old")
  const ageRegex = /(?:age|aged|years?[\s-]*old)?\s*(?:\d{1,2})[\s-]*(?:years?[\s-]*old)?/gi;
  const ages = anonymized.match(ageRegex) || [];
  removedInfo.foundAges = ages;
  anonymized = anonymized.replace(ageRegex, '[AGE]');

  // Remove location/city/state information (heuristic)
  const locationRegex = /(?:location|city|state|based in|from)[\s:]*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/g;
  anonymized = anonymized.replace(locationRegex, '[LOCATION]');

  // Remove gender indicators
  const genderIndicators = ['Mr.', 'Ms.', 'Mrs.', 'Dr.', 'Miss', 'Sir', 'Madam'];
  genderIndicators.forEach((indicator) => {
    anonymized = anonymized.replace(new RegExp(`\\b${indicator}\\b`, 'g'), '[TITLE]');
  });

  // Replace university names with tier
  let modifiedText = anonymized;
  Object.keys(UNIVERSITY_TIERS).forEach((university) => {
    const regex = new RegExp(`\\b${university}\\b`, 'gi');
    modifiedText = modifiedText.replace(regex, (match) => {
      removedInfo.foundNames.push(match);
      return UNIVERSITY_TIERS[university.toLowerCase()] || 'University';
    });
  });
  anonymized = modifiedText;

  // Replace "Name:" or similar with candidate ID
  anonymized = anonymized.replace(/(?:name|applicant|candidate)[\s:]*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/gi, (match) => {
    removedInfo.foundNames.push(match);
    return `Candidate: ${candidateId}`;
  });

  // Remove LinkedIn/social profile URLs
  anonymized = anonymized.replace(/(?:https?:\/\/)?(?:www\.)?(?:linkedin|github|twitter|facebook)[\S]*/gi, '[PROFILE]');

  return {
    anonymizedText: anonymized,
    candidateId,
    removedInfo,
  };
}

export function generateCandidateId(index: number): string {
  const letters = String.fromCharCode(65 + Math.floor(Math.random() * 26)) +
                  String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const numbers = String(index).padStart(3, '0');
  return `${letters}-${numbers}`;
}
