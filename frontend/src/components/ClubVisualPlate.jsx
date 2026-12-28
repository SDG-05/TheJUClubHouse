import React, { useState } from 'react';
import ImagePlaceholder from './ImagePlaceholder';

const CATEGORY_META = {
  TECHNOLOGY: { label: 'Technology', fullLabel: 'Technology and Engineering' },
  ACADEMIC: { label: 'Academic', fullLabel: 'Academic and Rhetoric' },
  ARTS: { label: 'Arts', fullLabel: 'Visual and Performing Arts' },
  SPORTS: { label: 'Sports', fullLabel: 'Athletics and Field Sports' },
  COMMUNITY: { label: 'Community', fullLabel: 'Community and Service' },
};

export function formatCategory(category) {
  return CATEGORY_META[category]?.fullLabel || 'University Society';
}

export function getCategoryShort(category) {
  return CATEGORY_META[category]?.label || 'Society';
}

export function resolveLogoUrl(logo) {
  if (!logo) return null;
  if (
    logo.startsWith('http://') ||
    logo.startsWith('https://') ||
    logo.startsWith('blob:') ||
    logo.startsWith('data:')
  ) {
    return logo;
  }
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
  const origin = apiBase.replace(/\/api\/?$/, '');
  return `${origin}${logo.startsWith('/') ? '' : '/'}${logo}`;
}

export default function ClubVisualPlate({ club, className = 'w-full h-56' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const logoSrc = resolveLogoUrl(club?.logo);

  if (logoSrc && !imgFailed) {
    return (
      <div className={`overflow-hidden rounded-well border border-rule bg-paper-2 ${className}`}>
        <img
          src={logoSrc}
          alt={`${club.name} emblem`}
          className="w-full h-full object-cover"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <ImagePlaceholder
      label={club?.name ? `${club.name} image` : 'Club image placeholder'}
      hint="Upload logo or banner (recommended 1200 by 750 px)"
      className={className}
    />
  );
}
