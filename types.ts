
export enum MediaType {
  ALL = 'All',
  MOVIE = 'Movie',
  TV = 'TV Show',
  GAME = 'Game',
  BOOK = 'Book',
  ANIME_TV = 'Anime (TV)',
  ANIME_MOVIE = 'Anime (Movie)',
  MANGA = 'Manga',
  LIGHT_NOVEL = 'Light Novel',
  MANHWA = 'Manhwa'
}

export enum MediaStatus {
  BACKLOG = 'Backlog',
  IN_PROGRESS = 'In Progress',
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
  title: string;
  type: MediaType;
  status: MediaStatus;
  currentProgress: number;
  totalProgress: number;
  unit: string; // e.g., 'episodes', 'pages', 'hours', '%'
  rating: number; // 0 to 10
  imageUrl?: string;
  summary?: string;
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

export interface StatsData {
  name: string;
  value: number;
}
