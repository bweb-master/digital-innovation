/**
 * Utility to parse and format multimedia URLs
 * Robust support for Google Drive (audio & video), YouTube, Vimeo, and direct media files
 */

export function extractGoogleDriveId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  // Handle multi-account or standard /file/d/ or /file/u/0/d/
  const fileDMatch = trimmed.match(/\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/i);
  if (fileDMatch && fileDMatch[1]) return fileDMatch[1];

  // Match /d/ID
  const dMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{20,})/i);
  if (dMatch && dMatch[1]) return dMatch[1];

  // Match id=ID or &id=ID or ?id=ID
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/i);
  if (idMatch && idMatch[1]) return idMatch[1];

  // Match drive.google.com/open?id= or uc?id=
  const openMatch = trimmed.match(/(?:drive|docs)\.google\.com\/[^"'\s]*?[?&]id=([a-zA-Z0-9_-]+)/i);
  if (openMatch && openMatch[1]) return openMatch[1];

  // General fallback for google drive links with an ID segment
  if (trimmed.includes('drive.google.com') || trimmed.includes('docs.google.com')) {
    const fallbackMatch = trimmed.match(/([a-zA-Z0-9_-]{25,})/);
    if (fallbackMatch && fallbackMatch[1]) return fallbackMatch[1];
  }

  return null;
}

export interface VideoResolution {
  embedUrl: string;
  sourceType: 'youtube' | 'google-drive' | 'vimeo' | 'direct';
  driveId?: string;
}

/**
 * Normalize local media path or web URL:
 * Converts Windows backslashes (\) to standard web slashes (/)
 * Ensures local media paths starting with 'media/' are prefixed with '/'
 */
export function normalizeMediaPath(pathOrUrl?: string): string {
  if (!pathOrUrl) return '';
  let clean = pathOrUrl.trim().replace(/\\/g, '/');
  // If user entered media/..., make it /media/...
  if (clean.startsWith('media/')) {
    clean = '/' + clean;
  }
  return clean;
}

export function resolveVideoEmbedUrl(url: string): VideoResolution {
  if (!url) {
    return {
      embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      sourceType: 'youtube'
    };
  }

  const normalized = normalizeMediaPath(url);

  const cleanPathOnly = normalized.split('?')[0].split('#')[0].toLowerCase();

  // 1. Check local media folder path or direct video URL (e.g. media\videos\example.mp4 or https://.../video.mp4?token=...)
  if (
    normalized.startsWith('/media/') ||
    /\.(mp4|webm|ogg|mov|m4v)$/.test(cleanPathOnly)
  ) {
    return {
      embedUrl: normalized,
      sourceType: 'direct'
    };
  }

  const clean = normalized;

  // Check Google Drive
  const driveId = extractGoogleDriveId(clean);
  if (driveId) {
    return {
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      sourceType: 'google-drive',
      driveId
    };
  }

  // Check YouTube
  if (clean.includes('watch?v=')) {
    const vidId = clean.split('watch?v=')[1]?.split('&')[0];
    return {
      embedUrl: `https://www.youtube.com/embed/${vidId}`,
      sourceType: 'youtube'
    };
  }

  if (clean.includes('youtu.be/')) {
    const vidId = clean.split('youtu.be/')[1]?.split('?')[0];
    return {
      embedUrl: `https://www.youtube.com/embed/${vidId}`,
      sourceType: 'youtube'
    };
  }

  if (clean.includes('youtube.com/shorts/')) {
    const vidId = clean.split('youtube.com/shorts/')[1]?.split(/[?&/]/)[0];
    return {
      embedUrl: `https://www.youtube.com/embed/${vidId}`,
      sourceType: 'youtube'
    };
  }

  if (clean.includes('youtube.com/embed/')) {
    return {
      embedUrl: clean,
      sourceType: 'youtube'
    };
  }

  // Check Vimeo
  const vimeoMatch = clean.match(/vimeo\.com\/([0-9]+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      sourceType: 'vimeo'
    };
  }

  // Direct video link or generic embed
  return {
    embedUrl: clean,
    sourceType: 'direct'
  };
}

export interface AudioResolution {
  streamUrl: string;
  embedUrl: string;
  directDownloadUrl?: string;
  viewUrl?: string;
  isGoogleDrive: boolean;
  driveId?: string;
}

export function resolveAudioSource(url: string): AudioResolution {
  if (!url) {
    return {
      streamUrl: '',
      embedUrl: '',
      isGoogleDrive: false
    };
  }

  const normalized = normalizeMediaPath(url);
  const cleanPathOnly = normalized.split('?')[0].split('#')[0].toLowerCase();

  // Check local media folder path or direct audio link
  if (
    normalized.startsWith('/media/') ||
    /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/.test(cleanPathOnly)
  ) {
    return {
      streamUrl: normalized,
      embedUrl: normalized,
      directDownloadUrl: normalized,
      isGoogleDrive: false
    };
  }

  const clean = normalized;

  // Check Google Drive
  const driveId = extractGoogleDriveId(clean);
  if (driveId) {
    return {
      // Direct stream URL attempt
      streamUrl: `https://docs.google.com/uc?export=download&id=${driveId}`,
      // 100% reliable preview embed URL inside iframe with official Drive player
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      directDownloadUrl: `https://drive.google.com/uc?export=download&id=${driveId}`,
      viewUrl: `https://drive.google.com/file/d/${driveId}/view?usp=sharing`,
      isGoogleDrive: true,
      driveId
    };
  }

  return {
    streamUrl: clean,
    embedUrl: clean,
    directDownloadUrl: clean,
    isGoogleDrive: false
  };
}

export function resolvePdfEmbedUrl(url: string): { embedUrl: string; isGoogleDrive: boolean; isLocalMedia?: boolean; driveId?: string } {
  if (!url) {
    return { embedUrl: '', isGoogleDrive: false };
  }
  const normalized = normalizeMediaPath(url);

  // Local media relative path e.g. media/pdf/example.pdf or /media/pdf/example.pdf
  if (normalized.startsWith('/media/') || normalized.endsWith('.pdf')) {
    if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
      return {
        embedUrl: normalized,
        isGoogleDrive: false,
        isLocalMedia: true
      };
    }
  }

  const clean = normalized;
  const driveId = extractGoogleDriveId(clean);
  if (driveId) {
    return {
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      isGoogleDrive: true,
      driveId
    };
  }
  return {
    embedUrl: clean.startsWith('http') ? `https://docs.google.com/viewer?url=${encodeURIComponent(clean)}&embedded=true` : clean,
    isGoogleDrive: false
  };
}

/**
 * Resolves an image URL supporting:
 * - Local media relative paths (e.g. media\images\example.jpg, /media/images/example.jpg)
 * - Google Drive shared links (converts to direct image view via lh3.googleusercontent.com/d/{id})
 * - Base64 data URLs (data:image/...)
 * - Standard direct web URLs (Unsplash, Wikimedia, external servers)
 */
export function resolveImageUrl(url?: string): string {
  if (!url) return '';
  const normalized = normalizeMediaPath(url);
  if (!normalized) return '';

  if (normalized.startsWith('data:image/')) {
    return normalized;
  }

  // Local media path
  if (normalized.startsWith('/media/') || normalized.startsWith('/assets/')) {
    return normalized;
  }

  const driveId = extractGoogleDriveId(normalized);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}`;
  }

  return normalized;
}

export function getGoogleDriveImageFallbackUrl(url?: string): string {
  if (!url) return '';
  const driveId = extractGoogleDriveId(url);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1200`;
  }
  return '';
}

export function detectMediaSourceBadge(url?: string): { label: string; tone: 'drive' | 'youtube' | 'local' | 'direct' | 'empty' } {
  if (!url || !url.trim()) return { label: 'فارغ', tone: 'empty' };
  const clean = normalizeMediaPath(url);
  if (extractGoogleDriveId(clean)) return { label: 'Google Drive مدعوم', tone: 'drive' };
  if (clean.includes('youtube.com') || clean.includes('youtu.be')) return { label: 'YouTube مدمج', tone: 'youtube' };
  if (clean.startsWith('/media/') || clean.startsWith('/assets/')) return { label: 'ملف محلي (media)', tone: 'local' };
  return { label: 'رابط مباشر', tone: 'direct' };
}

/**
 * Extracts high-quality thumbnail image URL from YouTube, Google Drive, or custom video sources
 */
export function getVideoThumbnailUrl(videoUrl?: string, manualThumbnail?: string): string {
  if (manualThumbnail && manualThumbnail.trim()) {
    return resolveImageUrl(manualThumbnail);
  }
  if (!videoUrl) return '';

  const normalized = normalizeMediaPath(videoUrl);

  // 1. YouTube links (embed, watch, youtu.be, nocookie)
  let ytId: string | null = null;
  if (normalized.includes('watch?v=')) {
    ytId = normalized.split('watch?v=')[1]?.split('&')[0];
  } else if (normalized.includes('youtu.be/')) {
    ytId = normalized.split('youtu.be/')[1]?.split('?')[0];
  } else if (normalized.includes('/embed/')) {
    ytId = normalized.split('/embed/')[1]?.split('?')[0];
  }

  if (ytId) {
    ytId = ytId.replace(/[^a-zA-Z0-9_-]/g, '');
    if (ytId) {
      return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    }
  }

  // 2. Google Drive links
  const driveId = extractGoogleDriveId(normalized);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w800`;
  }

  // 3. Direct local media image or standard picture
  if (
    normalized.startsWith('/media/images/') || 
    normalized.endsWith('.jpg') || 
    normalized.endsWith('.jpeg') || 
    normalized.endsWith('.png') || 
    normalized.endsWith('.webp')
  ) {
    return resolveImageUrl(normalized);
  }

  return '';
}

/**
 * Gets the best thumbnail for a lesson, falling back to its first video thumbnail if not set
 */
export function getLessonThumbnailUrl(lesson?: { thumbnail?: string; videos?: { youtubeUrl?: string; thumbnail?: string }[] }): string {
  if (!lesson) return '';
  if (lesson.thumbnail && lesson.thumbnail.trim()) {
    return resolveImageUrl(lesson.thumbnail);
  }
  if (lesson.videos && lesson.videos.length > 0) {
    for (const vid of lesson.videos) {
      const vidThumb = getVideoThumbnailUrl(vid.youtubeUrl, vid.thumbnail);
      if (vidThumb) return vidThumb;
    }
  }
  return '';
}

