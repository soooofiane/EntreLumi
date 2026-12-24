export const UNIVERSITY_EMAIL_ERROR = 'Use your @univ-lyon2.fr university email address.';

export function isUniversityEmail(email: string | undefined): boolean {
  return /^[^\s@]+@univ-lyon2\.fr$/i.test(email?.trim() ?? '');
}
