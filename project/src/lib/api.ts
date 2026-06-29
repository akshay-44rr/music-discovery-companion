const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

interface SpotifySearchResponse {
  tracks?: {
    items: SpotifyTrack[];
    total: number;
  };
  artists?: {
    items: SpotifyArtist[];
    total: number;
  };
  albums?: {
    items: SpotifyAlbum[];
    total: number;
  };
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: SpotifyArtist[];
  album: SpotifyAlbum;
  duration_ms: number;
  preview_url: string | null;
  external_urls: { spotify: string };
  uri: string;
  popularity: number;
  explicit: boolean;
}

export interface SpotifyArtist {
  id: string;
  name: string;
  genres?: string[];
  images?: { url: string; height: number; width: number }[];
  followers?: { total: number };
  external_urls: { spotify: string };
  uri?: string;
  popularity?: number;
}

export interface SpotifyAlbum {
  id: string;
  name: string;
  artists: SpotifyArtist[];
  images: { url: string; height: number; width: number }[];
  release_date: string;
  total_tracks: number;
  external_urls: { spotify: string };
}

export interface AIRecommendations {
  summary: string;
  topPicks: string[];
  hiddenGems: string[];
  similarArtists: string[];
  reasoning: string;
}

export interface DiscoverySuggestions {
  collaborativeSuggestions: string[];
  genreExpansion: string[];
  similarArtistRationale: { artist: string; reason: string }[];
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function fetchFromEdgeFunction(
  functionName: string,
  params: Record<string, string> = {},
  options: RequestInit = {}
) {
  const baseUrl = `${SUPABASE_URL}/functions/v1/${functionName}`;
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, value);
    }
  });

  const url = `${baseUrl}?${searchParams.toString()}`;
  console.log('Calling edge function:', url);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new ApiError(error.error || 'Request failed', response.status);
  }

  return response.json();
}

export const spotifyApi = {
  search: async (query: string, type = 'track,artist', limit = 10): Promise<SpotifySearchResponse> => {
    return fetchFromEdgeFunction('spotify-search', {
      action: 'search',
      q: query,
      type,
      limit: String(limit),
    });
  },

  getArtist: async (artistId: string): Promise<SpotifyArtist> => {
    return fetchFromEdgeFunction('spotify-search', { action: 'artist', id: artistId });
  },

  getRelatedArtists: async (artistId: string): Promise<{ artists: SpotifyArtist[] }> => {
    return fetchFromEdgeFunction('spotify-search', { action: 'related-artists', id: artistId });
  },

  getArtistTopTracks: async (artistId: string, market = 'US'): Promise<{ tracks: SpotifyTrack[] }> => {
    return fetchFromEdgeFunction('spotify-search', {
      action: 'artist-top-tracks',
      id: artistId,
      market,
    });
  },

  getSeveralArtists: async (artistIds: string[]): Promise<{ artists: SpotifyArtist[] }> => {
    return fetchFromEdgeFunction('spotify-search', { action: 'artists', ids: artistIds.join(',') });
  },
};

export const aiApi = {
  getRecommendations: async (request: {
    query: string;
    searchResults?: SpotifySearchResponse;
    relatedArtists?: SpotifyArtist[];
    userPreferences?: {
      mood?: string;
      activity?: string;
      discoveryGoal?: string;
    };
  }): Promise<AIRecommendations> => {
    return fetchFromEdgeFunction('ai-recommend', {}, {
      method: 'POST',
      body: JSON.stringify({ action: 'recommend', ...request }),
    });
  },

  getDiscoverySuggestions: async (
    artistName: string,
    genres: string[],
    relatedArtists: string[]
  ): Promise<DiscoverySuggestions> => {
    return fetchFromEdgeFunction('ai-recommend', {}, {
      method: 'POST',
      body: JSON.stringify({
        action: 'discovery',
        artistName,
        genres,
        relatedArtists,
      }),
    });
  },
};

export type { ApiError };
