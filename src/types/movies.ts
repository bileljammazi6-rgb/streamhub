export interface Movie {
  id: string;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  vote_average: number | null;
  overview: string | null;
  watch_links: string[];
  type: 'movie';
  tmdb_id?: number;
  genre_ids?: number[];
  view_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Series {
  id: string;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string | null;
  vote_average: number | null;
  overview: string | null;
  watch_links: string[];
  type: 'series';
  tmdb_id?: number;
  genre_ids?: number[];
  view_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Episode {
  id: string;
  series_id: string;
  season_number: number;
  episode_number: number;
  title: string;
  watch_links: string[];
  created_at?: string;
  updated_at?: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  overview: string;
  genre_ids: number[];
}

export interface TMDBTVShow {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  overview: string;
  genre_ids: number[];
}

export interface SearchResult {
  movies: Movie[];
  series: Series[];
  totalResults: number;
}

export interface ContentFilter {
  type: 'all' | 'movies' | 'series';
  genre?: number;
  year?: number;
  rating?: number;
  sortBy: 'date' | 'title' | 'rating' | 'views';
  sortOrder: 'asc' | 'desc';
}

export interface ContentStats {
  totalMovies: number;
  totalSeries: number;
  totalEpisodes: number;
  averageRating: number;
  totalViews: number;
  recentAdditions: (Movie | Series)[];
}
