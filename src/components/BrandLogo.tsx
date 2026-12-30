import React, {useState} from 'react';

interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  priority?: boolean;
  alt?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  xs: 'h-9 w-9',
  sm: 'h-10 w-10',
  md: 'h-14 w-14',
  lg: 'h-24 w-24 sm:h-28 sm:w-28',
  xl: 'h-40 w-40 sm:h-52 sm:w-52 lg:h-60 lg:w-60',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'sm',
  className = '',
  priority = false,
  alt = 'Tasbeeh Counter Official Logo',
}) => {
  const [failed, setFailed] = useState(false);
  const useLarge = size === 'lg' || size === 'xl';
  const webpSrc = useLarge ? '/logo-512.webp' : '/logo-256.webp';
  const pngSrc = useLarge ? '/logo-512.png' : '/logo-256.png';

  if (failed) {
    return (
      <div
        className={`brand-logo-wrap relative flex aspect-square shrink-0 items-center justify-center overflow-hidden rounded-[22%] bg-[#04120C] ring-1 ring-[#D8B66A]/45 ${SIZE_CLASSES[size]} ${className}`}
        aria-label={alt}
      >
        <span className="font-display text-lg font-bold text-[#D8B66A]">TC</span>
      </div>
    );
  }

  return (
    <div
      className={`brand-logo-wrap relative shrink-0 aspect-square overflow-hidden rounded-[22%] bg-[#020801] ${SIZE_CLASSES[size]} ${className}`}
    >
      <picture>
        <source srcSet={webpSrc} type="image/webp" />
        <img
          src={pngSrc}
          alt={alt}
          width={useLarge ? 512 : 256}
          height={useLarge ? 512 : 256}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain select-none"
        />
      </picture>
    </div>
  );
};
