'use client';

import React from 'react';

type SmartImageProps = {
  src: string;
  alt: string;
  className?: string;
};

/**
 * Plain <img> that gracefully removes itself if the remote source fails to load,
 * letting the parent's gradient fallback show through. Avoids broken-image icons.
 */
export function SmartImage({ src, alt, className = '' }: SmartImageProps) {
  const [ok, setOk] = React.useState(true);
  if (!ok) return null;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setOk(false)}
    />
  );
}
