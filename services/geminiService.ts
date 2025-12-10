
import { GoogleGenAI } from "@google/genai";
import { MediaType, MediaSearchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const searchMedia = async (query: string): Promise<MediaSearchResult[]> => {
  try {
    const model = 'gemini-2.5-flash';
    
    // We use Google Search to simulate integration with databases like TMDB, Goodreads, IGDB, MyAnimeList
    const prompt = `
      Search for the entertainment media: "${query}" using reliable sources like TMDB, Goodreads, IGDB, MyAnimeList, and Wikipedia.
      Identify the top 3 most likely matches.
      
      For each match, find:
      1. Official Title
      2. Release Year (if applicable)
      3. Best Category. Choose strictly from: "Movie", "TV Show", "Game", "Book", "Anime (TV)", "Anime (Movie)", "Manga", "Light Novel", "Manhwa".
         - If it is a Japanese animation series, use "Anime (TV)".
         - If it is a Japanese animated film, use "Anime (Movie)".
         - If it is a Japanese comic, use "Manga".
         - If it is a Korean comic, use "Manhwa".
         - If it is a Japanese novel with illustrations, use "Light Novel".
      4. Total Progress Count (e.g. Total Episodes for Anime/TV, Chapters/Volumes for Manga/Manhwa, Pages for Book/Light Novel, Main Story Hours for Game, Minutes for Movie)
      5. Progress Unit (episodes, chapters, pages, hours, minutes)
      6. A short 1-sentence summary
      7. A public URL for the poster or cover art (prefer static URLs from Wikimedia, Amazon, or official static assets).
      
      Return a JSON ARRAY of objects with these exact keys:
      - title: string
      - year: string (e.g. "2008")
      - type: string (One of the categories listed above)
      - totalProgress: number
      - unit: string
      - summary: string
      - imageUrl: string (optional, return empty string if not found)
      
      Output ONLY the raw JSON string. Do not use markdown code blocks.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    if (!text) return [];

    // Clean up potential markdown formatting
    const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    try {
      const results = JSON.parse(jsonString);
      const dataArray = Array.isArray(results) ? results : [results];

      return dataArray.map((data: any) => {
        // Normalize type to our Enum
        let normalizedType = MediaType.MOVIE; // Default
        const lowerType = (data.type || '').toLowerCase();
        
        // Priority checks for specific types before generic types
        if (lowerType.includes('manhwa')) normalizedType = MediaType.MANHWA;
        else if (lowerType.includes('light novel')) normalizedType = MediaType.LIGHT_NOVEL;
        else if (lowerType.includes('manga')) normalizedType = MediaType.MANGA;
        else if (lowerType.includes('anime')) {
            if (lowerType.includes('movie') || lowerType.includes('film')) normalizedType = MediaType.ANIME_MOVIE;
            else normalizedType = MediaType.ANIME_TV;
        }
        else if (lowerType.includes('game')) normalizedType = MediaType.GAME;
        else if (lowerType.includes('tv') || lowerType.includes('show') || lowerType.includes('series')) normalizedType = MediaType.TV;
        else if (lowerType.includes('book') || lowerType.includes('novel')) normalizedType = MediaType.BOOK;
        else if (lowerType.includes('movie') || lowerType.includes('film')) normalizedType = MediaType.MOVIE;

        return {
          title: data.title || query,
          type: normalizedType,
          totalProgress: typeof data.totalProgress === 'number' ? data.totalProgress : 1,
          unit: data.unit || 'units',
          summary: data.summary || '',
          imageUrl: data.imageUrl,
          year: data.year
        } as MediaSearchResult;
      });

    } catch (parseError) {
      console.error("Failed to parse Gemini JSON response:", parseError);
      return [];
    }

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
