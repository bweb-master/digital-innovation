import React from 'react';
import { BookOpen, Cpu, FileText, Sparkles, Scale, Binary, Network, Compass, ShieldCheck } from 'lucide-react';
import { resolveImageUrl, getGoogleDriveImageFallbackUrl } from '../utils/mediaUrl';

interface IslamicTechThumbnailProps {
  code?: string;
  title?: string;
  index?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  imageUrl?: string;
}

export const IslamicTechThumbnail: React.FC<IslamicTechThumbnailProps> = ({
  code,
  title,
  index = 0,
  className = '',
  size = 'md',
  imageUrl
}) => {
  const [imageError, setImageError] = React.useState(false);
  const [useDriveFallback, setUseDriveFallback] = React.useState(false);

  const primarySrc = React.useMemo(() => resolveImageUrl(imageUrl), [imageUrl]);
  const driveFallbackSrc = React.useMemo(() => getGoogleDriveImageFallbackUrl(imageUrl), [imageUrl]);
  const resolvedSrc = useDriveFallback && driveFallbackSrc ? driveFallbackSrc : primarySrc;

  React.useEffect(() => {
    setImageError(false);
    setUseDriveFallback(false);
  }, [imageUrl, primarySrc]);

  // If a valid custom/imported image exists and hasn't errored
  if (resolvedSrc && !imageError) {
    return (
      <div 
        className={`relative w-full h-full overflow-hidden bg-slate-950 select-none flex items-center justify-center ${className}`}
        dir="rtl"
      >
        <img 
          src={resolvedSrc} 
          alt={title || 'صورة الدرس'} 
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          onError={() => {
            if (!useDriveFallback && driveFallbackSrc && driveFallbackSrc !== resolvedSrc) {
              setUseDriveFallback(true);
            } else {
              setImageError(true);
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />
        {code && (
          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-xs text-[10px] font-mono text-amber-300 font-bold border border-amber-500/30 shadow-xs">
            {code}
          </div>
        )}
      </div>
    );
  }

  // Deterministic pattern variation based on index or code
  const variant = Math.abs((index || 0) + (code ? code.length : 0)) % 4;

  const icons = [BookOpen, Cpu, Scale, Network, Binary, Compass, Sparkles, ShieldCheck];
  const IconComponent = icons[Math.abs(index) % icons.length];

  return (
    <div 
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-[#071324] via-[#0c1f38] to-[#122846] select-none flex items-center justify-center ${className}`}
      dir="rtl"
    >
      {/* Background Islamic Geometric Pattern SVG */}
      <svg 
        className="absolute inset-0 w-full h-full opacity-25 text-amber-400" 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 200 200" 
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id={`pattern-islamic-${variant}`} width="40" height="40" patternUnits="userSpaceOnUse">
            {/* Islamic 8-Point Star and Girih Tessellation */}
            {variant === 0 && (
              <g stroke="currentColor" strokeWidth="0.8" fill="none">
                <rect x="0" y="0" width="40" height="40" stroke="currentColor" strokeWidth="0.3" strokeDasharray="1,3" />
                <polygon points="20,4 25,15 36,20 25,25 20,36 15,25 4,20 15,15" stroke="currentColor" />
                <circle cx="20" cy="20" r="3" fill="currentColor" fillOpacity="0.3" />
                <circle cx="0" cy="0" r="6" stroke="currentColor" />
                <circle cx="40" cy="0" r="6" stroke="currentColor" />
                <circle cx="0" cy="40" r="6" stroke="currentColor" />
                <circle cx="40" cy="40" r="6" stroke="currentColor" />
              </g>
            )}

            {variant === 1 && (
              <g stroke="currentColor" strokeWidth="0.75" fill="none">
                {/* Islamic Arch & Hexagonal Matrix */}
                <polygon points="20,2 38,11 38,29 20,38 2,29 2,11" stroke="currentColor" />
                <line x1="20" y1="2" x2="20" y2="38" stroke="currentColor" strokeDasharray="2,2" strokeWidth="0.4" />
                <line x1="2" y1="20" x2="38" y2="20" stroke="currentColor" strokeDasharray="2,2" strokeWidth="0.4" />
                <circle cx="20" cy="20" r="6" stroke="currentColor" />
                <circle cx="20" cy="2" r="1.5" fill="currentColor" />
                <circle cx="20" cy="38" r="1.5" fill="currentColor" />
                <circle cx="2" cy="20" r="1.5" fill="currentColor" />
                <circle cx="38" cy="20" r="1.5" fill="currentColor" />
              </g>
            )}

            {variant === 2 && (
              <g stroke="currentColor" strokeWidth="0.8" fill="none">
                {/* Islamic Diamond & Neural Circuit Nodes */}
                <rect x="6" y="6" width="28" height="28" transform="rotate(45 20 20)" stroke="currentColor" />
                <circle cx="20" cy="20" r="4" stroke="currentColor" strokeWidth="0.5" />
                <line x1="0" y1="20" x2="40" y2="20" stroke="currentColor" strokeWidth="0.5" />
                <line x1="20" y1="0" x2="20" y2="40" stroke="currentColor" strokeWidth="0.5" />
                <circle cx="0" cy="20" r="2" fill="currentColor" fillOpacity="0.5" />
                <circle cx="40" cy="20" r="2" fill="currentColor" fillOpacity="0.5" />
                <circle cx="20" cy="0" r="2" fill="currentColor" fillOpacity="0.5" />
                <circle cx="20" cy="40" r="2" fill="currentColor" fillOpacity="0.5" />
              </g>
            )}

            {variant === 3 && (
              <g stroke="currentColor" strokeWidth="0.8" fill="none">
                {/* Interlocking Arabesque Rosette */}
                <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="0.6" />
                <circle cx="20" cy="6" r="8" stroke="currentColor" strokeWidth="0.5" />
                <circle cx="20" cy="34" r="8" stroke="currentColor" strokeWidth="0.5" />
                <circle cx="6" cy="20" r="8" stroke="currentColor" strokeWidth="0.5" />
                <circle cx="34" cy="20" r="8" stroke="currentColor" strokeWidth="0.5" />
                <polygon points="20,12 28,20 20,28 12,20" fill="currentColor" fillOpacity="0.2" />
              </g>
            )}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#pattern-islamic-${variant})`} />
      </svg>

      {/* Subtle Digital Grid Mesh & Ambient Radial Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/15 via-sky-500/5 to-transparent pointer-events-none" />

      {/* Subtle Golden Corner Islamic Arch Accents */}
      <div className="absolute top-2 right-2 w-5 h-5 border-t border-r border-amber-400/40 rounded-tr-md pointer-events-none" />
      <div className="absolute top-2 left-2 w-5 h-5 border-t border-l border-amber-400/40 rounded-tl-md pointer-events-none" />
      <div className="absolute bottom-2 right-2 w-5 h-5 border-b border-r border-amber-400/40 rounded-br-md pointer-events-none" />
      <div className="absolute bottom-2 left-2 w-5 h-5 border-b border-l border-amber-400/40 rounded-bl-md pointer-events-none" />

      {/* Centerpiece Emblem: Geometric Islamic Star with Digital Tech Badge */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center p-4 space-y-2">
        <div className="relative flex items-center justify-center">
          {/* Animated/Glowing 8-point geometric frame */}
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-amber-400/10 to-amber-600/30 border border-amber-400/50 backdrop-blur-sm shadow-lg flex items-center justify-center transform rotate-45 transition-transform duration-500 group-hover:rotate-90">
            <div className="w-10 h-10 rounded-xl bg-slate-950/80 border border-amber-500/30 flex items-center justify-center transform -rotate-45">
              <IconComponent className="w-5 h-5 text-amber-400" />
            </div>
          </div>
        </div>

        {/* Course Code or Title Motif */}
        {code && (
          <div className="px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-amber-500/40 text-[11px] font-mono font-bold text-amber-300 shadow-sm">
            {code}
          </div>
        )}

        {title && size !== 'sm' && (
          <div className="max-w-[200px] truncate text-[11px] font-bold text-slate-200/90 font-serif-islamic">
            {title}
          </div>
        )}
      </div>

      {/* Modern High-tech Bottom Binary/Node Line */}
      <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
    </div>
  );
};
