import axios from 'axios';
import { config } from '../config/env';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_API_KEY = config.TMDB_API_KEY;
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export interface TMDBMovie {
  id: number;
  title: string;
  name?: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  first_air_date?: string;
  genre_ids: number[];
  vote_average: number;
  media_type?: 'movie' | 'tv';
}

export interface TMDBResponse {
  results: TMDBMovie[];
  total_pages: number;
  total_results: number;
}

// Search for a movie by title
export const searchMovieByTitle = async (title: string): Promise<TMDBMovie | null> => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
      params: {
        api_key: TMDB_API_KEY,
        query: title,
        language: 'en-US',
        page: 1
      }
    });

    if (response.data.results && response.data.results.length > 0) {
      return response.data.results[0];
    }
    return null;
  } catch (error) {
    console.error('Error searching movie:', error);
    return null;
  }
};

// Search for a TV show by title
export const searchTVShowByTitle = async (title: string): Promise<TMDBMovie | null> => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/search/tv`, {
      params: {
        api_key: TMDB_API_KEY,
        query: title,
        language: 'en-US',
        page: 1
      }
    });

    if (response.data.results && response.data.results.length > 0) {
      return response.data.results[0];
    }
    return null;
  } catch (error) {
    console.error('Error searching TV show:', error);
    return null;
  }
};

// Get movie details by TMDB ID
export const getMovieDetails = async (tmdbId: number): Promise<TMDBMovie | null> => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/movie/${tmdbId}`, {
      params: {
        api_key: TMDB_API_KEY,
        language: 'en-US'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error getting movie details:', error);
    return null;
  }
};

// Get TV show details by TMDB ID
export const getTVShowDetails = async (tmdbId: number): Promise<TMDBMovie | null> => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/tv/${tmdbId}`, {
      params: {
        api_key: TMDB_API_KEY,
        language: 'en-US'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error getting TV show details:', error);
    return null;
  }
};

// Get trending movies
export const getTrendingMovies = async (): Promise<TMDBMovie[]> => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/trending/movie/week`, {
      params: {
        api_key: TMDB_API_KEY,
        language: 'en-US'
      }
    });

    return response.data.results || [];
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    return [];
  }
};

// Get popular movies
export const getPopularMovies = async (): Promise<TMDBMovie[]> => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/movie/popular`, {
      params: {
        api_key: TMDB_API_KEY,
        language: 'en-US'
      }
    });

    return response.data.results || [];
  } catch (error) {
    console.error('Error fetching popular movies:', error);
    return [];
  }
};

// Get popular TV shows
export const getPopularTVShows = async (): Promise<TMDBMovie[]> => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/tv/popular`, {
      params: {
        api_key: TMDB_API_KEY,
        language: 'en-US'
      }
    });

    return response.data.results || [];
  } catch (error) {
    console.error('Error fetching popular TV shows:', error);
    return [];
  }
};

// Search movies and TV shows
export const searchMovies = async (query: string): Promise<TMDBResponse> => {
  try {
    const [moviesResponse, tvResponse] = await Promise.all([
      axios.get(`${TMDB_BASE_URL}/search/movie`, {
        params: {
          api_key: TMDB_API_KEY,
          query,
          language: 'en-US'
        }
      }),
      axios.get(`${TMDB_BASE_URL}/search/tv`, {
        params: {
          api_key: TMDB_API_KEY,
          query,
          language: 'en-US'
        }
      })
    ]);

    const movies = moviesResponse.data.results.map((movie: TMDBMovie) => ({
      ...movie,
      media_type: 'movie' as const
    }));

    const tvShows = tvResponse.data.results.map((show: TMDBMovie) => ({
      ...show,
      title: show.name || show.title,
      media_type: 'tv' as const
    }));

    const combinedResults = [...movies, ...tvShows];
    
    return {
      results: combinedResults,
      total_pages: Math.max(moviesResponse.data.total_pages, tvResponse.data.total_pages),
      total_results: moviesResponse.data.total_results + tvResponse.data.total_results
    };
  } catch (error) {
    console.error('Error searching content:', error);
    return { results: [], total_pages: 0, total_results: 0 };
  }
};

// Get image URL
export const getImageUrl = (posterPath: string | null): string => {
  if (!posterPath) {
    return 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=500';
  }
  
  if (posterPath.startsWith('http')) {
    return posterPath;
  }
  
  return `${TMDB_IMAGE_BASE_URL}${posterPath}`;
};

// Update all movies in database with TMDB data
export const updateAllMoviesWithTMDBData = async (movies: any[]): Promise<any[]> => {
  const updatedMovies = [];
  
  for (const movie of movies) {
    try {
      // Skip if already has TMDB data
      if (movie.tmdb_id && movie.poster_path) {
        updatedMovies.push(movie);
        continue;
      }

      // Search for movie in TMDB
      const tmdbData = await searchMovieByTitle(movie.title);
      
      if (tmdbData) {
        const updatedMovie = {
          ...movie,
          tmdb_id: tmdbData.id,
          poster_path: tmdbData.poster_path,
          backdrop_path: tmdbData.backdrop_path,
          overview: tmdbData.overview,
          release_date: tmdbData.release_date,
          genre_ids: tmdbData.genre_ids,
          vote_average: tmdbData.vote_average
        };
        updatedMovies.push(updatedMovie);
        
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } else {
        updatedMovies.push(movie);
      }
    } catch (error) {
      console.error(`Error updating movie ${movie.title}:`, error);
      updatedMovies.push(movie);
    }
  }
  
  return updatedMovies;
};

// Update all series in database with TMDB data
export const updateAllSeriesWithTMDBData = async (series: any[]): Promise<any[]> => {
  const updatedSeries = [];
  
  for (const show of series) {
    try {
      // Skip if already has TMDB data
      if (show.tmdb_id && show.poster_path) {
        updatedSeries.push(show);
        continue;
      }

      // Search for TV show in TMDB
      const tmdbData = await searchTVShowByTitle(show.title);
      
      if (tmdbData) {
        const updatedShow = {
          ...show,
          tmdb_id: tmdbData.id,
          poster_path: tmdbData.poster_path,
          backdrop_path: tmdbData.backdrop_path,
          overview: tmdbData.overview,
          first_air_date: tmdbData.first_air_date,
          genre_ids: tmdbData.genre_ids,
          vote_average: tmdbData.vote_average
        };
        updatedSeries.push(updatedShow);
        
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } else {
        updatedSeries.push(show);
      }
    } catch (error) {
      console.error(`Error updating series ${show.title}:`, error);
      updatedSeries.push(show);
    }
  }
  
  return updatedSeries;
};