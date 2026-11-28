import React from 'react';

interface SilhouetteAvatarProps {
  gender?: 'ذكر' | 'أنثى';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const SilhouetteAvatar: React.FC<SilhouetteAvatarProps> = ({
  gender = 'ذكر',
  className = '',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
    xl: 'w-32 h-32'
  };

  const isFemale = gender === 'أنثى';

  return (
    <div 
      className={`relative rounded-2xl overflow-hidden bg-gradient-to-b from-slate-800 to-slate-900 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-inner group ${sizeClasses[size]} ${className}`}
    >
      {/* Subtle Islamic Geometric Radial Aura */}
      <div className="absolute inset-0 bg-radial from-amber-500/15 via-transparent to-transparent pointer-events-none" />

      {/* SVG Silhouette Graphic */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full text-slate-300 dark:text-slate-400 group-hover:scale-105 transition-transform duration-300"
      >
        {/* Academic Backdrop Halo */}
        <circle cx="50" cy="50" r="44" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1.5" />
        <circle cx="50" cy="50" r="38" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" strokeDasharray="3 3" />
        
        {isFemale ? (
          // Female Academic Silhouette with modest scholarly veil/hijab
          <g fill="currentColor" fillOpacity="0.85">
            {/* Hijab / Head Contour */}
            <path d="M50 16C36 16 33 28 33 39C33 50 38 56 42 59C38 65 24 71 22 86H78C76 71 62 65 58 59C62 56 67 50 67 39C67 28 64 16 50 16Z" />
            {/* Subtle Inner Face Oval Cutout */}
            <ellipse cx="50" cy="38" rx="10" ry="13" fill="#0f172a" fillOpacity="0.4" />
          </g>
        ) : (
          // Male Academic Silhouette
          <g fill="currentColor" fillOpacity="0.85">
            {/* Head Contour */}
            <circle cx="50" cy="34" r="16" />
            {/* Shoulders & Suit/Robe Contour */}
            <path d="M50 56C36 56 22 64 20 86H80C78 64 64 56 50 56Z" />
          </g>
        )}
      </svg>
      
      {/* Corner Academic Tag */}
      <div className="absolute bottom-1 inset-x-0 text-center">
        <span className="text-[8px] font-mono tracking-widest text-amber-400/80 uppercase font-semibold">
          SDI
        </span>
      </div>
    </div>
  );
};
