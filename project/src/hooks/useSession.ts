import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const SESSION_KEY = 'sounddiscover_session';

export function useSession() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initSession();
  }, []);

  const initSession = async () => {
    try {
      const storedId = localStorage.getItem(SESSION_KEY);

      if (storedId) {
        const { data, error } = await supabase
          .from('sessions')
          .select('id')
          .eq('id', storedId)
          .single();

        if (data && !error) {
          setSessionId(storedId);
          await updateLastActive(storedId);
          setIsLoading(false);
          return;
        }
      }

      const { data, error } = await supabase
        .from('sessions')
        .insert({})
        .select('id')
        .single();

      if (error) throw error;

      localStorage.setItem(SESSION_KEY, data.id);
      setSessionId(data.id);
    } catch (error) {
      console.error('Session init error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateLastActive = async (id: string) => {
    await supabase
      .from('sessions')
      .update({ last_active_at: new Date().toISOString() })
      .eq('id', id);
  };

  return { sessionId, isLoading };
}

export function useSavedTracks(sessionId: string | null) {
  const [savedTracks, setSavedTracks] = useState<SavedTrack[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  interface SavedTrack {
    id: string;
    spotify_track_id: string;
    track_name: string;
    artist_name: string;
    album_image_url: string | null;
    preview_url: string | null;
    spotify_url: string | null;
  }

  const fetchSavedTracks = useCallback(async () => {
    if (!sessionId) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('saved_tracks')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSavedTracks(data || []);
    } catch (error) {
      console.error('Fetch saved tracks error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchSavedTracks();
  }, [fetchSavedTracks]);

  const saveTrack = async (track: {
    id: string;
    name: string;
    artists: { name: string }[];
    album: { name: string; images: { url: string }[] };
    preview_url: string | null;
    external_urls: { spotify: string };
  }) => {
    if (!sessionId) return false;

    try {
      const { error } = await supabase.from('saved_tracks').insert({
        session_id: sessionId,
        spotify_track_id: track.id,
        track_name: track.name,
        artist_name: track.artists.map(a => a.name).join(', '),
        album_name: track.album.name,
        album_image_url: track.album.images[0]?.url || null,
        preview_url: track.preview_url,
        spotify_url: track.external_urls.spotify,
      });

      if (error) {
        if (error.code === '23505') {
          return true;
        }
        throw error;
      }

      await fetchSavedTracks();
      return true;
    } catch (error) {
      console.error('Save track error:', error);
      return false;
    }
  };

  const removeSavedTrack = async (spotifyTrackId: string) => {
    if (!sessionId) return false;

    try {
      await supabase
        .from('saved_tracks')
        .delete()
        .eq('session_id', sessionId)
        .eq('spotify_track_id', spotifyTrackId);

      await fetchSavedTracks();
      return true;
    } catch (error) {
      console.error('Remove saved track error:', error);
      return false;
    }
  };

  const isTrackSaved = (spotifyTrackId: string) => {
    return savedTracks.some(t => t.spotify_track_id === spotifyTrackId);
  };

  return {
    savedTracks,
    isLoading,
    saveTrack,
    removeSavedTrack,
    isTrackSaved,
    refetch: fetchSavedTracks,
  };
}

export function useTrackInteractions(sessionId: string | null) {
  const logInteraction = async (
    track: {
      id: string;
      name: string;
      artists: { name: string }[];
    },
    type: 'like' | 'skip' | 'play' | 'preview_played'
  ) => {
    if (!sessionId) return;

    try {
      await supabase.from('track_interactions').insert({
        session_id: sessionId,
        spotify_track_id: track.id,
        track_name: track.name,
        artist_name: track.artists.map(a => a.name).join(', '),
        interaction_type: type,
      });
    } catch (error) {
      console.error('Log interaction error:', error);
    }
  };

  return { logInteraction };
}

export function useSearchHistory(sessionId: string | null) {
  interface SearchHistoryItem {
    id: string;
    query: string;
    discovery_mode: string;
    mood: string | null;
    activity: string | null;
    created_at: string;
  }

  const logSearch = async (
    query: string,
    options?: {
      discoveryMode?: string;
      mood?: string;
      activity?: string;
    }
  ) => {
    if (!sessionId) return;

    try {
      await supabase.from('search_history').insert({
        session_id: sessionId,
        query,
        discovery_mode: options?.discoveryMode || 'balanced',
        mood: options?.mood || null,
        activity: options?.activity || null,
      });
    } catch (error) {
      console.error('Log search error:', error);
    }
  };

  const getRecentSearches = async (limit = 10): Promise<SearchHistoryItem[]> => {
    if (!sessionId) return [];

    try {
      const { data, error } = await supabase
        .from('search_history')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get recent searches error:', error);
      return [];
    }
  };

  return { logSearch, getRecentSearches };
}
