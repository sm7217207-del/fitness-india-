import React, { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel = 'Royal Fitness',
  loading = 'lazy',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className="w-full h-full min-h-[200px] bg-gradient-to-br from-[#181818] via-[#0e0e0e] to-[#260b0b] flex flex-col items-center justify-center p-6 text-center border border-white/10"
        role="img"
        aria-label={alt}
      >
        <Dumbbell className="w-10 h-10 text-[#FFC928] mb-3" />
        <span className="font-display text-lg tracking-wide text-white uppercase">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
