import React from 'react';
import { PlatformPageBackground } from '../types';
import { resolveBackgroundConfig } from '../utils/backgrounds';

export const PageBackgroundLayer: React.FC<{
  background?: PlatformPageBackground;
  className?: string;
}> = ({ background, className = '' }) => {
  const resolved = resolveBackgroundConfig(background);
  if (!resolved.imageUrl && !resolved.cssBackground) return null;

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${className}`}
      aria-hidden="true"
    >
      {resolved.cssBackground && (
        <div
          className="absolute inset-0"
          style={{ background: resolved.cssBackground, opacity: resolved.opacity }}
        />
      )}
      {resolved.imageUrl && (
        <img
          src={resolved.imageUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none"
          style={{ opacity: resolved.opacity }}
        />
      )}
    </div>
  );
};
