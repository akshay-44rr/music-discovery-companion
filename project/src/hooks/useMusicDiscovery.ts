import { useState, useCallback } from 'react';
import { spotifyApi, aiApi, type SpotifyTrack, type SpotifyArtist, type AIRecommendations } from '../lib/api';
import type { ApiError } from '../lib/api';

export interface DiscoveryState {
  tracks: SpotifyTrack[];
  artists: SpotifyArtist[];
  relatedArtists: SpotifyArtist[];
  aiRecommendations: AIRecommendations | null;
  isLoading: boolean;
  error: string | null;
  hasSearched: boolean;
}

export function useMusicDiscovery() {
  const [state, setState] = useState<DiscoveryState>({
    tracks: [],
    artists: [],
    relatedArtists: [],
    aiRecommendations: null,
    isLoading: false,
    error: null,
    hasSearched: false,
  });

  const search = useCallback(async (query: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const searchResults = await spotifyApi.search(query, 'track,artist', 30);

      const tracks = searchResults.tracks?.items || [];
      const artists = searchResults.artists?.items || [];

      let relatedArtists: SpotifyArtist[] = [];
      if (artists.length > 0 && artists[0].id) {
        try {
          const relatedResult = await spotifyApi.getRelatedArtists(artists[0].id);
          relatedArtists = relatedResult.artists?.slice(0, 10) || [];
        } catch {
          console.log('Could not fetch related artists');
        }
      }

      const aiRecommendations = await aiApi.getRecommendations({
        query,
        searchResults,
        relatedArtists,
      });

      setState({
        tracks,
        artists,
        relatedArtists,
        aiRecommendations,
        isLoading: false,
        error: null,
        hasSearched: true,
      });
    } catch (err) {
      const apiError = err as ApiError;
      const errorMessage = apiError.message || 'Failed to search. Please try again.';

      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, []);

  const searchArtistDetail = useCallback(async (artistId: string) => {
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      const artist = await spotifyApi.getArtist(artistId);
      const topTracks = await spotifyApi.getArtistTopTracks(artistId);

      let related: { artists: SpotifyArtist[] } = { artists: [] };

      try {
        related = await spotifyApi.getRelatedArtists(artistId);
      } catch (e) {
        console.warn("Related artists unavailable", e);
      }

      const tracks = topTracks.tracks || [];
      const relatedArtists = related.artists?.slice(0, 10) || [];

      const aiRecommendations = await aiApi.getRecommendations({
        query: artist.name,
        relatedArtists,
      });

      setState(prev => ({
        ...prev,
        tracks,
        artists: [artist],
        relatedArtists,
        aiRecommendations,
        isLoading: false,
      }));
    } catch (err) {
      console.error('Artist detail error:', err);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const reset = useCallback(() => {
    setState({
      tracks: [],
      artists: [],
      relatedArtists: [],
      aiRecommendations: null,
      isLoading: false,
      error: null,
      hasSearched: false,
    });
  }, []);

  return {
    ...state,
    search,
    searchArtistDetail,
    clearError,
    reset,
  };
}
