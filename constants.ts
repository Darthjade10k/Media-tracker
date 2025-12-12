
import { MediaType } from './types';

// --- SVG GENERATOR FOR OFFLINE PLACEHOLDERS ---

/**
 * Generates a data URI for an SVG placeholder image.
 * This ensures images work offline and follow the app's theme.
 */
const createPlaceholder = (label: string, color: string, iconPath: string) => {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
    <rect width="400" height="600" fill="#0f172a"/>
    <rect width="400" height="600" fill="url(#grad)" opacity="0.4"/>
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:${color};stop-opacity:0.1" />
        <stop offset="100%" style="stop-color:${color};stop-opacity:0.6" />
      </linearGradient>
    </defs>
    <circle cx="200" cy="250" r="90" fill="${color}" opacity="0.1" />
    <g transform="translate(125, 175) scale(3)">
       <path fill="#e2e8f0" d="${iconPath}"/>
    </g>
    <text x="200" y="450" font-family="system-ui, -apple-system, sans-serif" font-size="30" fill="#e2e8f0" text-anchor="middle" font-weight="800" letter-spacing="3" opacity="0.9">${label.toUpperCase()}</text>
  </svg>
  `;
  
  // Clean whitespace and encode
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim().replace(/\s+/g, ' '))}`;
};

// Simple 50x50 Icon Paths (Material Design Style)
const ICONS = {
  FILM: "M10 8v24c0 2.21 1.79 4 4 4h22c2.21 0 4-1.79 4-4V8l-10 6-10-6-10 6z M8 6h34v2H8zm0 28h34v2H8z", 
  TV: "M42 12H8c-2.2 0-4 1.8-4 4v18c0 2.2 1.8 4 4 4h34c2.2 0 4-1.8 4-4V16c0-2.2-1.8-4-4-4zm0 22H8V16h34v18z",
  GAME: "M43 16H7c-2.8 0-5 2.2-5 5v8c0 2.8 2.2 5 5 5h36c2.8 0 5-2.2 5-5v-8c0-2.8-2.2-5-5-5zm-28 6h-4v4h-4v-4H3v-4h4v-4h4v4h4v4zm20 4c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z",
  BOOK: "M36 6H12c-2.2 0-4 1.8-4 4v28c0 2.2 1.8 4 4 4h24c2.2 0 4-1.8 4-4V10c0-2.2-1.8-4-4-4zm0 32H12V10h24v28z",
  MUSIC: "M24 4c-6.6 0-12 5.4-12 12v11.8c-1.8-.7-3.8-.8-5.7-.2-3.6 1.1-5.8 4.7-4.9 8.3.9 3.6 4.6 5.8 8.2 4.8 3.3-1 5.5-3.9 5.4-7.2V13h8v9.8c-1.8-.7-3.8-.8-5.7-.2-3.6 1.1-5.8 4.7-4.9 8.3.9 3.6 4.6 5.8 8.2 4.8 3.3-1 5.5-3.9 5.4-7.2V4h-2z",
  OTHER: "M25 5C14 5 5 14 5 25s9 20 20 20 20-9 20-20S36 5 25 5zm0 34c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4zm2-14h-4v-8h4v8z"
};

const COLORS = {
  BLUE: '#3b82f6',
  PURPLE: '#8b5cf6',
  EMERALD: '#10b981',
  AMBER: '#f59e0b',
  ROSE: '#f43f5e',
  SLATE: '#64748b'
};

// --- EXPORTS ---

export const PLACEHOLDERS: Record<string, string> = {
  [MediaType.MOVIE]: createPlaceholder('Movie', COLORS.BLUE, ICONS.FILM),
  [MediaType.TV]: createPlaceholder('TV Show', COLORS.PURPLE, ICONS.TV),
  [MediaType.GAME]: createPlaceholder('Game', COLORS.EMERALD, ICONS.GAME),
  [MediaType.BOOK]: createPlaceholder('Book', COLORS.AMBER, ICONS.BOOK),
  [MediaType.ANIME_TV]: createPlaceholder('Anime', COLORS.ROSE, ICONS.TV),
  [MediaType.ANIME_MOVIE]: createPlaceholder('Anime Film', COLORS.ROSE, ICONS.FILM),
  [MediaType.MANGA]: createPlaceholder('Manga', COLORS.AMBER, ICONS.BOOK),
  [MediaType.LIGHT_NOVEL]: createPlaceholder('Novel', COLORS.AMBER, ICONS.BOOK),
  [MediaType.MANHWA]: createPlaceholder('Manhwa', COLORS.AMBER, ICONS.BOOK),
  [MediaType.OTHER]: createPlaceholder('Other', COLORS.SLATE, ICONS.OTHER),
  DEFAULT: createPlaceholder('Media', COLORS.SLATE, ICONS.OTHER)
};

export const MEDIA_TYPES_LIST = [
  MediaType.MOVIE,
  MediaType.TV,
  MediaType.GAME,
  MediaType.BOOK,
  MediaType.ANIME_TV,
  MediaType.ANIME_MOVIE,
  MediaType.MANGA,
  MediaType.LIGHT_NOVEL,
  MediaType.MANHWA,
  MediaType.OTHER
];

export const DEFAULT_GENRES = [
  "Action", "Adventure", "Animation", "Biography", "Comedy", "Crime",
  "Cyberpunk", "Documentary", "Drama", "Family", "Fantasy", "History", 
  "Horror", "Isekai", "Mecha", "Music", "Musical", "Mystery", 
  "Psychological", "Romance", "Sci-Fi", "Shonen", "Shojo", "Slice of Life",
  "Sport", "Superhero", "Thriller", "War", "Western", 
  "RPG", "FPS", "Strategy", "Puzzle", "Simulation", "Platformer", "Fighting", "Roguelike"
];
