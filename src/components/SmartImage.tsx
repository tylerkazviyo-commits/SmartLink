import React, { useState } from 'react';

interface SmartImageProps {
  src: string;
  fallbackType?: 'logo' | 'receipt' | 'school' | 'tshirt' | 'graphics' | 'office' | 'generic';
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
}

// Map types to premium generated assets or search-friendly Unsplash URLs
const FALLBACK_MAP = {
  logo: 'https://images.unsplash.com/photo-1561070791-26c113006238?auto=format&fit=crop&w=600&q=80', // professional sleek logo base
  receipt: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80', // invoice notebook setup
  school: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80', // notebooks books stack
  tshirt: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80', // custom printed apparel shirt
  graphics: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80', // graphics designers screen
  office: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80', // stationery and paper reams
  generic: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80' // modern studio workspace
};

export default function SmartImage({ src, fallbackType = 'generic', alt, className, ...props }: SmartImageProps) {
  const [imgSrc, setImgSrc] = useState<string>(src);
  const [hasFailed, setHasFailed] = useState<boolean>(false);

  // If the src changes, reset state
  React.useEffect(() => {
    setImgSrc(src);
    setHasFailed(false);
  }, [src]);

  const handleError = () => {
    if (!hasFailed) {
      setHasFailed(true);
      // Fallback strategy:
      // Try resolving local path to generated fallback assets if available,
      // otherwise fallback to a majestic unsplash URL
      let fallbackUrl = FALLBACK_MAP[fallbackType] || FALLBACK_MAP.generic;
      setImgSrc(fallbackUrl);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={handleError}
      referrerPolicy="no-referrer"
      {...props}
    />
  );
}
