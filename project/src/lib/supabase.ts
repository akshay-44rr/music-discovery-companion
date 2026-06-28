import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export type Database = {
  public: {
    Tables: {
      sessions: {
        Row: {
          id: string;
          created_at: string;
          last_active_at: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          last_active_at?: string;
        };
      };
      saved_tracks: {
        Row: {
          id: string;
          session_id: string;
          spotify_track_id: string;
          track_name: string;
          artist_name: string;
          album_name: string | null;
          album_image_url: string | null;
          preview_url: string | null;
          spotify_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          spotify_track_id: string;
          track_name: string;
          artist_name: string;
          album_name?: string | null;
          album_image_url?: string | null;
          preview_url?: string | null;
          spotify_url?: string | null;
        };
      };
      track_interactions: {
        Row: {
          id: string;
          session_id: string;
          spotify_track_id: string;
          track_name: string;
          artist_name: string;
          interaction_type: 'like' | 'skip' | 'play' | 'preview_played';
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          spotify_track_id: string;
          track_name: string;
          artist_name: string;
          interaction_type: 'like' | 'skip' | 'play' | 'preview_played';
        };
      };
      search_history: {
        Row: {
          id: string;
          session_id: string;
          query: string;
          discovery_mode: string;
          mood: string | null;
          activity: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          query: string;
          discovery_mode?: string;
          mood?: string | null;
          activity?: string | null;
        };
      };
    };
  };
};
