import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { MediaType, MediaSearchResult, WebSource } from "../types";

// Declare process for TypeScript to avoid build errors
declare const process: any;

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// 30 Seconds Timeout limit
const SEARCH_TIMEOUT_MS = 30000;

export const searchMedia = async (query: string): Promise<{ results: MediaSearchResult[], sources: WebSource[] }> => {
  // Create a timeout promise
  const timeoutPromise = new Promise<{ results: MediaSearchResult[], sources: WebSource[] }>((_, reject) => {
    setTimeout(() => {
      reject(new Error("Search timed out after 30 seconds. Please try again or fill manually."));
    }, SEARCH_TIMEOUT_MS);
  });

  const apiCallPromise = (async () => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API Key is missing. Please add API_KEY to your environment variables.");
      }

      const model = 'gemini-2.5-flash';
      
      // Optimized prompt for speed: Asking for the FIRST result specifically
      const prompt = `
        Task: Quickly identify the media entity "${query}" using Google Search.
        
        Instructions:
        1. Use the FIRST and most relevant Google Search result.
        2. Return a JSON ARRAY with that single best match (limit to max 3 alternatives if ambiguous).
        3. STRICT JSON output. No Markdown.
        
        Output Format (JSON Objects):
        {
          "title": "Official Title",
          "year": "YYYY",
          "type": "Movie|TV Show|Game|Book|Anime|Manga",
          "totalProgress": number (e.g. 12, 120, 1),
          "unit": "episodes|chapters|pages|hours",
          "summary": "One sentence summary.",
          "imageUrl": "Poster URL if found"
        }

        CRITICAL: ESCAPE DOUBLE QUOTES in strings.
      `;

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
          temperature: 0.1, // Low temperature for deterministic/faster results
          topP: 0.8,
          topK: 20, // Reduced from 40 for speed
          tools: [{ googleSearch: {} }],
        },
      });

      const text = response.text;
      
      // Extract Grounding Metadata (Sources)
      const sources: WebSource[] = [];
      const candidate = response.candidates?.[0];
      const chunks = candidate?.groundingMetadata?.groundingChunks;
      
      if (chunks) {
        chunks.forEach((chunk: any) => {
          if (chunk.web?.uri && chunk.web?.title) {
            sources.push({
              title: chunk.web.title,
              uri: chunk.web.uri
            });
          }
        });
      }

      if (!text) return { results: [], sources: [] };

      // ROBUST PARSING LOGIC
      let jsonString = text;

      // 1. Extract JSON Array
      const startIndex = text.indexOf('[');
      const endIndex = text.lastIndexOf(']');

      if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
        jsonString = text.substring(startIndex, endIndex + 1);
      } else {
        jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
      }

      // 2. Clean control characters
      jsonString = jsonString.replace(/[\x00-\x1F]+/g, " ");

      try {
        const parsed = JSON.parse(jsonString);
        const dataArray = Array.isArray(parsed) ? parsed : [parsed];

        const results = dataArray.map((data: any) => {
          // Normalize type to our Enum
          let normalizedType = MediaType.MOVIE; 
          const lowerType = (data.type || '').toLowerCase();
          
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
            year: data.year ? String(data.year) : undefined
          } as MediaSearchResult;
        });

        return { results, sources };

      } catch (parseError) {
        console.error("Failed to parse Gemini JSON response:", parseError, "\nRaw Text:", text);
        return { results: [], sources: [] };
      }

    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  })();

  // Race the API call against the timeout
  return Promise.race([apiCallPromise, timeoutPromise]);
};