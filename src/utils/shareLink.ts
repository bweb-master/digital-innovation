/**
 * Helper utilities for Clean URLs and Direct Deep-Link Sharing
 */

export function getCleanSemesterPath(semesterIdOrCode: string): string {
  const normalized = semesterIdOrCode.toLowerCase().trim();
  if (normalized.includes('1') || normalized === 's1' || normalized === 'sem-1') return '/semestre1';
  if (normalized.includes('2') || normalized === 's2' || normalized === 'sem-2') return '/semestre2';
  if (normalized.includes('3') || normalized === 's3' || normalized === 'sem-3') return '/semestre3';
  if (normalized.includes('4') || normalized === 's4' || normalized === 'sem-4') return '/semestre4';
  return '/semestre1';
}

export function getFullShareUrl(path: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${origin}${cleanPath}`;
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
