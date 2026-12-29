export const JU_CHESS_CLUB = {
  id: 'frontend-ju-chess-club',
  name: 'JU Chess Club',
  slug: 'ju-chess-club',
  description:
    'Weekly classical, rapid, and blitz tournaments, endgame study circles, and inter-university chess fixtures across campus.',
  category: 'SPORTS',
  logo: null,
  contact_email: 'chess@university.edu',
  website: 'https://chess.university.edu',
  social_links: {},
  manager: null,
  manager_details: null,
  member_count: 0,
  is_published: true,
  is_frontend_only: true,
};

export const FRONTEND_CLUBS = [JU_CHESS_CLUB];

export function mergeFrontendClubs(clubs = [], { search = '', category = 'ALL' } = {}) {
  const list = Array.isArray(clubs) ? [...clubs] : [];
  const existingSlugs = new Set(list.map((c) => c.slug));
  const q = String(search || '').trim().toLowerCase();
  const cat = String(category || 'ALL').trim().toUpperCase();

  FRONTEND_CLUBS.forEach((club) => {
    if (existingSlugs.has(club.slug)) return;
    const matchesCategory = !cat || cat === 'ALL' || club.category === cat;
    const matchesSearch =
      !q ||
      club.name.toLowerCase().includes(q) ||
      club.description.toLowerCase().includes(q) ||
      club.category.toLowerCase().includes(q);
    if (matchesCategory && matchesSearch) {
      list.push(club);
    }
  });

  return list;
}

export function findFrontendClub(slug) {
  return FRONTEND_CLUBS.find((c) => c.slug === slug) || null;
}
