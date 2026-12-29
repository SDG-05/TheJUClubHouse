import React, { useEffect, useState } from 'react';
import ImagePlaceholder from './ImagePlaceholder';
import roboticsClubImg from '../assets/clubs/robotics-club.jpg';
import debateSocietyImg from '../assets/clubs/debate-society.jpg';
import photographyClubImg from '../assets/clubs/photography-club.jpg';
import languageClubImg from '../assets/clubs/language-club.jpg';
import journalismClubImg from '../assets/clubs/journalism-club.jpg';
import sportsClubImg from '../assets/clubs/sports-club.jpg';
import danceClubImg from '../assets/clubs/dance-club.jpg';
import musicClubImg from '../assets/clubs/music-club.jpg';
import artAndDramaticsClubImg from '../assets/clubs/art-and-dramatics-club.jpg';
import programmingClubImg from '../assets/clubs/programming-club.jpg';
import juChessClubImg from '../assets/clubs/ju-chess-club.jpg';

const DEFAULT_CLUB_IMAGES = {
  'robotics-club': roboticsClubImg,
  'debate-society': debateSocietyImg,
  'photography-club': photographyClubImg,
  'language-club': languageClubImg,
  'journalism-club': journalismClubImg,
  'sports-club': sportsClubImg,
  'dance-club': danceClubImg,
  'music-club': musicClubImg,
  'art-and-dramatics-club': artAndDramaticsClubImg,
  'programming-club': programmingClubImg,
  'ju-chess-club': juChessClubImg,
};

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
  const fallbackStockSrc = club?.slug ? DEFAULT_CLUB_IMAGES[club.slug] : null;
  const activeSrc = !imgFailed && logoSrc ? logoSrc : fallbackStockSrc;

  useEffect(() => {
    setImgFailed(false);
  }, [club?.logo, club?.slug]);

  if (activeSrc) {
    return (
      <div className={`overflow-hidden rounded-well border border-rule bg-paper-2 ${className}`}>
        <img
          src={activeSrc}
          alt={logoSrc && !imgFailed ? `${club.name} emblem` : club.name}
          className="w-full h-full object-cover"
          onError={() => {
            if (activeSrc === logoSrc) setImgFailed(true);
          }}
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
