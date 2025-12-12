
export enum MediaType {
  MOVIE = 'Movie',
  TV = 'TV Show',
  GAME = 'Game',
  BOOK = 'Book',
  ANIME_TV = 'Anime (TV)',
  ANIME_MOVIE = 'Anime (Movie)',
  MANGA = 'Manga',
  LIGHT_NOVEL = 'Light Novel',
  MANHWA = 'Manhwa',
  OTHER = 'Other'
}

export enum MediaStatus {
  WATCH_LATER = 'Watch Later',
  WATCHING = 'Watching',
  ON_HOLD = 'On Hold',
  COMPLETED = 'Completed'
}

export type SortField = 'title' | 'rating' | 'lastUpdated' | 'progress' | 'type';
export type SortDirection = 'asc' | 'desc';
export type ViewMode = 'list' | 'grid-sm' | 'grid-md' | 'grid-lg';

export interface CustomField {
  id: string;
  name: string;
  value: string;
}

export interface MediaItem {
  id: string;
  userId: string; // ID of the user who owns this item
  title: string;
  type: MediaType;
  customTypeName?: string; // Used when type is OTHER
  status: MediaStatus;
  currentProgress: number;
  totalProgress: number;
  unit: string; // e.g., 'episodes', 'pages', 'hours', '%'
  rating: number; // 0 to 10
  imageUrl?: string;
  summary?: string;
  review?: string; // User's written review
  genres?: string[]; // List of genres/tags
  lastUpdated: number;
  customFields?: CustomField[];
}

export interface MediaSearchResult {
  title: string;
  type: string;
  totalProgress: number;
  unit: string;
  summary: string;
  imageUrl?: string;
  year?: string;
}

export interface WebSource {
  title: string;
  uri: string;
}

export interface StatsData {
  name: string;
  value: number;
}

export interface AppTheme {
  id: string;
  name: string;
  colors: {
    bg: string;
    surface: string;
    surfaceHover: string;
    border: string;
    text: string;
    textMuted: string;
    primary: string;
    primaryHover: string;
  }
}

export interface UserProfile {
  id: string;
  name: string;
  themeId: string;
  customTheme?: AppTheme;
}
