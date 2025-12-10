
import { MediaType } from './types';

export const PLACEHOLDERS: Record<string, string> = {
  [MediaType.MOVIE]: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=60',
  [MediaType.TV]: 'https://images.unsplash.com/photo-1593784991095-a20506948430?auto=format&fit=crop&w=500&q=60',
  [MediaType.GAME]: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=500&q=60',
  [MediaType.BOOK]: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=500&q=60',
  [MediaType.ANIME_TV]: 'https://images.unsplash.com/photo-1620553198036-7c988a6d639b?auto=format&fit=crop&w=500&q=60', // Anime aesthetic
  [MediaType.ANIME_MOVIE]: 'https://images.unsplash.com/photo-1620553198036-7c988a6d639b?auto=format&fit=crop&w=500&q=60', // Same as Anime TV
  [MediaType.MANGA]: 'https://images.unsplash.com/photo-1614583225154-5fcdda07019e?auto=format&fit=crop&w=500&q=60', // Manga shelves
  [MediaType.LIGHT_NOVEL]: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=60', // Book/Novel
  [MediaType.MANHWA]: 'https://images.unsplash.com/photo-1614583225154-5fcdda07019e?auto=format&fit=crop&w=500&q=60', // Similar to Manga
  DEFAULT: 'https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&w=500&q=60'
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
  MediaType.MANHWA
];
