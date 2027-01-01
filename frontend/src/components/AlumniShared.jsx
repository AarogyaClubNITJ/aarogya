import { useState } from 'react';
import { resolveMediaUrl } from '../utils/alumniApi';

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'A';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const AlumniPortrait = ({ src, alt, className = '', textClassName = 'text-xl' }) => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(src);

  if (!resolved || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#F7F9F8] font-semibold tracking-wide text-[#173B70] select-none ${textClassName} ${className}`}
        role="img"
        aria-label={alt || 'Alumni portrait'}
      >
        {getInitials(alt)}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt || 'Alumni portrait'}
      className={`object-cover object-top ${className}`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};

export const CompanyLogo = ({ src, companyName, className = 'h-6 w-6' }) => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(src);

  if (!resolved || failed) return null;

  return (
    <img
      src={resolved}
      alt={`${companyName || 'Company'} logo`}
      className={`shrink-0 rounded-[6px] border border-[#E5E7EB] bg-white object-contain p-0.5 ${className}`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};
