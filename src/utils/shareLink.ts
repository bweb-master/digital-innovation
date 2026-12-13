/**
 * Helper utilities for Clean URLs, Custom Lesson Slugs, Professor Labels, and Direct Deep-Link Sharing
 */

export function getCleanSemesterPath(semesterIdOrCode: string): string {
  const normalized = semesterIdOrCode.toLowerCase().trim();
  if (normalized.includes('1') || normalized === 's1' || normalized === 'sem-1') return '/semestre1';
  if (normalized.includes('2') || normalized === 's2' || normalized === 'sem-2') return '/semestre2';
  if (normalized.includes('3') || normalized === 's3' || normalized === 'sem-3') return '/semestre3';
  if (normalized.includes('4') || normalized === 's4' || normalized === 'sem-4') return '/semestre4';
  return '/semestre1';
}

export function safeDecodeUriComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function safeDecodeUri(value: string): string {
  try {
    return decodeURI(value);
  } catch {
    return value;
  }
}

/**
 * Sanitizes a user-provided lesson URL slug while preserving Arabic and Latin characters.
 */
export function sanitizeCustomSlug(raw: string): string {
  return raw
    .trim()
    .replace(/[\s/\\?#%&+=:,"'()[\]{}<>|*!؟،؛«»]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Generates a unique, clean URL slug from a lesson title.
 */
export function slugifyLessonId(
  title: string,
  existingIds: string[] = [],
  fallbackPrefix = 'lesson'
): string {
  let base = sanitizeCustomSlug(title);
  if (!base) {
    base = `${fallbackPrefix}-${Date.now()}`;
  }

  const lowerSet = new Set(existingIds.map(id => id.toLowerCase()));
  if (!lowerSet.has(base.toLowerCase())) {
    return base;
  }

  let counter = 2;
  while (lowerSet.has(`${base}-${counter}`.toLowerCase())) {
    counter++;
  }
  return `${base}-${counter}`;
}

export function getFullShareUrl(path: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const decodedPath = safeDecodeUri(path);
  const cleanPath = decodedPath.startsWith('/') ? decodedPath : `/${decodedPath}`;
  return `${origin}${cleanPath}`;
}

export function getEncodedShareUrl(path: string): string {
  const full = path.startsWith('http') ? safeDecodeUri(path) : getFullShareUrl(path);
  return encodeURI(full);
}

export async function copyShareLinkToClipboard(urlOrPath: string): Promise<boolean> {
  const fullUrl = urlOrPath.startsWith('http') ? urlOrPath : getFullShareUrl(urlOrPath);
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(fullUrl);
      return true;
    }
  } catch {}

  // Fallback
  try {
    const input = document.createElement('textarea');
    input.value = fullUrl;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(input);
    return successful;
  } catch {
    return false;
  }
}

/**
 * Derives the appropriate Arabic academic credit label (e.g., 'إشراف الدكتور:')
 * based on the professor's stored name and academic title.
 */
export function getProfessorCreditLabel(professor?: string, professorTitle?: string): string {
  const prof = (professor || '').trim();
  const title = (professorTitle || '').trim();

  if (/^(لجنة|هيئة|فريق)/.test(prof)) {
    return 'إشراف:';
  }
  if (/^(أ\.د\.?|أستاذ\s+دكتور)/.test(prof) || /أ\.د|أستاذ\s+دكتور/.test(title)) {
    return 'إشراف الأستاذ الدكتور:';
  }
  if (/^(دكتورة|الدكتورة|د\.ة)/.test(prof) || /دكتورة|الدكتورة|أستاذة/.test(title)) {
    return 'إشراف الدكتورة:';
  }
  if (/^(د\s*\.|د\/|دكتور|الدكتور)/.test(prof) || /دكتور|الدكتور/.test(title)) {
    return 'إشراف الدكتور:';
  }
  if (/^(ذة\s*\.|الأستاذة|أستاذة)/.test(prof) || /الأستاذة|أستاذة/.test(title)) {
    return 'إشراف الأستاذة:';
  }
  if (/^(ذ\s*\.|ذ\/|أستاذ|الأستاذ)/.test(prof) || /أستاذ/.test(title)) {
    return 'إشراف الأستاذ:';
  }
  return 'إشراف:';
}

/**
 * Checks whether a researcher name is valid and not the generic placeholder text.
 */
export function hasValidResearcherName(researcher?: string): boolean {
  const clean = (researcher || '').trim();
  return Boolean(clean && clean !== 'الطالب(ة) الباحث(ة)');
}

/**
 * Generates the canonical share path for a lesson based on its clean title slug
 * so shared lesson links display the lesson name cleanly instead of raw numeric IDs.
 */
export function getLessonSharePath(lesson: { id: string; title: string }): string {
  const titleSlug = sanitizeCustomSlug(lesson.title);
  const target = titleSlug || sanitizeCustomSlug(lesson.id) || lesson.id;
  return `/lesson/${target}`;
}

/**
 * Builds an academic citation string appended to copied quotes and research excerpts.
 */
export function buildAcademicCitation(params: {
  excerpt: string;
  lessonTitle: string;
  subjectTitle: string;
  professor: string;
  professorTitle?: string;
  lessonId: string;
}): string {
  const path = getLessonSharePath({ id: params.lessonId, title: params.lessonTitle });
  const link = getEncodedShareUrl(path);
  const profLabel = getProfessorCreditLabel(params.professor, params.professorTitle).replace(/:$/, '');
  return `${params.excerpt.trim()}\n\n— (${params.lessonTitle} – ${params.subjectTitle} – ${profLabel} ${params.professor} – ${link})`;
}

