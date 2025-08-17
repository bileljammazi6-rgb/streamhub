import { createClient } from '@supabase/supabase-js';
import { config } from '../config/env';

const supabaseUrl = config.SUPABASE_URL;
const supabaseAnonKey = config.SUPABASE_ANON_KEY;

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Key (first 20 chars):', supabaseAnonKey.substring(0, 20) + '...');

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Test connection function
export const testSupabaseConnection = async () => {
  try {
    console.log('🧪 Testing Supabase connection...');
    console.log('🔧 Supabase URL:', supabaseUrl);
    console.log('🔧 Supabase Key (first 20 chars):', supabaseAnonKey.substring(0, 20) + '...');
    
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('❌ Missing Supabase credentials');
      return { success: false, error: 'Missing Supabase URL or API key' };
    }
    
    // Test basic connection with a simple query
    const { data, error } = await supabase
      .from('movies')
      .select('id')
      .limit(1);
    
    if (error) {
      console.error('❌ Supabase connection error:', error);
      console.error('❌ Error details:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
      return { success: false, error: error.message };
    }
    
    console.log('✅ Supabase connection successful!');
    console.log('🔧 Data received:', data);
    return { success: true, data };
  } catch (error) {
    console.error('❌ Supabase connection test failed:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
};

// Updated Database Types to match current schema
export interface Database {
  public: {
    Tables: {
      movies: {
        Row: {
          id: string;
          title: string;
          poster_path: string | null;
          backdrop_path: string | null;
          release_date: string | null;
          vote_average: number | null;
          overview: string | null;
          watch_links: string[];
          tmdb_id: number | null;
          genre_ids: number[] | null;
          view_count: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          poster_path?: string | null;
          backdrop_path?: string | null;
          release_date?: string | null;
          vote_average?: number | null;
          overview?: string | null;
          watch_links: string[];
          tmdb_id?: number | null;
          genre_ids?: number[] | null;
          view_count?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          poster_path?: string | null;
          backdrop_path?: string | null;
          release_date?: string | null;
          vote_average?: number | null;
          overview?: string | null;
          watch_links?: string[];
          tmdb_id?: number | null;
          genre_ids?: number[] | null;
          view_count?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      series: {
        Row: {
          id: string;
          title: string;
          poster_path: string | null;
          backdrop_path: string | null;
          first_air_date: string | null;
          vote_average: number | null;
          overview: string | null;
          watch_links: string[];
          tmdb_id: number | null;
          genre_ids: number[] | null;
          view_count: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          poster_path?: string | null;
          backdrop_path?: string | null;
          first_air_date?: string | null;
          vote_average?: number | null;
          overview?: string | null;
          watch_links: string[];
          tmdb_id?: number | null;
          genre_ids?: number[] | null;
          view_count?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          poster_path?: string | null;
          backdrop_path?: string | null;
          first_air_date?: string | null;
          vote_average?: number | null;
          overview?: string | null;
          watch_links?: string[];
          tmdb_id?: number | null;
          genre_ids?: number[] | null;
          view_count?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      episodes: {
        Row: {
          id: string;
          series_id: string;
          season_number: number;
          episode_number: number;
          title: string;
          watch_links: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          series_id: string;
          season_number: number;
          episode_number: number;
          title: string;
          watch_links: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          series_id?: string;
          season_number?: number;
          episode_number?: number;
          title?: string;
          watch_links?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      game_scores: {
        Row: {
          id: string;
          user_id: string;
          username: string;
          game_type: 'snake' | 'tetris' | 'memory' | 'puzzle';
          score: number;
          level: number | null;
          time_played: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          username: string;
          game_type: 'snake' | 'tetris' | 'memory' | 'puzzle';
          score: number;
          level?: number | null;
          time_played?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          username?: string;
          game_type?: 'snake' | 'tetris' | 'memory' | 'puzzle';
          score?: number;
          level?: number | null;
          time_played?: number | null;
          created_at?: string;
        };
      };
      watch_parties: {
        Row: {
          id: string;
          host_id: string;
          content_type: 'movie' | 'episode';
          content_id: string;
          title: string;
          is_active: boolean;
          current_time: number;
          playback_time: number;
          video_timestamp: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          host_id: string;
          content_type: 'movie' | 'episode';
          content_id: string;
          title: string;
          is_active?: boolean;
          current_time?: number;
          playback_time?: number;
          video_timestamp?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          host_id?: string;
          content_type?: 'movie' | 'episode';
          content_id?: string;
          title?: string;
          is_active?: boolean;
          current_time?: number;
          playback_time?: number;
          video_timestamp?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      comments: {
        Row: {
          id: string;
          user_id: string;
          content_type: 'movie' | 'episode';
          content_id: string;
          comment: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          content_type: 'movie' | 'episode';
          content_id: string;
          comment: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          content_type?: 'movie' | 'episode';
          content_id?: string;
          comment?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      content_ratings: {
        Row: {
          id: string;
          user_id: string;
          content_type: 'movie' | 'episode';
          content_id: string;
          rating: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          content_type: 'movie' | 'episode';
          content_id: string;
          rating: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          content_type?: 'movie' | 'episode';
          content_id?: string;
          rating?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      users: {
        Row: {
          id: string;
          username: string;
          email: string;
          avatar_url: string | null;
          bio: string | null;
          preferences: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          email: string;
          avatar_url?: string | null;
          bio?: string | null;
          preferences?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          email?: string;
          avatar_url?: string | null;
          bio?: string | null;
          preferences?: any;
          created_at?: string;
          updated_at?: string;
        };
      };
      user_watch_history: {
        Row: {
          id: string;
          user_id: string;
          content_type: 'movie' | 'episode';
          content_id: string;
          content_title: string;
          watched_at: string;
          progress: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          content_type: 'movie' | 'episode';
          content_id: string;
          content_title: string;
          watched_at?: string;
          progress?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          content_type?: 'movie' | 'episode';
          content_id?: string;
          content_title?: string;
          watched_at?: string;
          progress?: number;
          created_at?: string;
        };
      };
      user_favorites: {
        Row: {
          id: string;
          user_id: string;
          content_type: 'movie' | 'series';
          content_id: string;
          content_title: string;
          added_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          content_type: 'movie' | 'series';
          content_id: string;
          content_title: string;
          added_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          content_type?: 'movie' | 'series';
          content_id?: string;
          content_title?: string;
          added_at?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}