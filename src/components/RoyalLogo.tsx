import React from 'react';
import { useCms } from '../context/CmsContext';
import { getSafeMediaUrl } from '../utils/safeUrl';

interface RoyalLogoProps {
  className?: string;
}

export const RoyalLogo: React.FC<RoyalLogoProps> = ({ className = 'w-10 h-10' }) => {
  const { config } = useCms();
  const customLogo = config.brand.useCustomLogo
    ? getSafeMediaUrl(config.brand.logoUrl)
    : '';

  if (customLogo) {
    return (
      <img
        src={customLogo}
        alt={`${config.brand.nameFirst} ${config.brand.nameAccent} logo`}
        className={`${className} object-contain rounded-sm`}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Shield Crest Frame */}
      <path
        d="M32 4L56 12V31C56 45.2 45.6 55.6 32 60C18.4 55.6 8 45.2 8 31V12L32 4Z"
        fill="var(--rf-bg)"
        stroke="var(--rf-gold)"
        strokeWidth="2.5"
      />
      <path
        d="M32 8.5L51.5 15V31C51.5 42.6 42.9 51.3 32 55.2C21.1 51.3 12.5 42.6 12.5 31V15L32 8.5Z"
        fill="var(--rf-surface)"
        stroke="var(--rf-crimson)"
        strokeWidth="1.5"
      />
      {/* Royal Crown */}
      <path
        d="M21 25L24.5 16.5L32 21.5L39.5 16.5L43 25H21Z"
        fill="var(--rf-gold)"
      />
      <rect x="21" y="26.5" width="22" height="2.5" rx="1" fill="var(--rf-gold)" />
      {/* Barbell Silhouette */}
      <rect x="16" y="34" width="3.5" height="10" rx="1" fill="var(--rf-crimson)" />
      <rect x="20.5" y="32" width="3" height="14" rx="1" fill="var(--rf-text)" />
      <rect x="23.5" y="37.5" width="17" height="3" fill="var(--rf-gold)" />
      <rect x="40.5" y="32" width="3" height="14" rx="1" fill="var(--rf-text)" />
      <rect x="44.5" y="34" width="3.5" height="10" rx="1" fill="var(--rf-crimson)" />
    </svg>
  );
};
