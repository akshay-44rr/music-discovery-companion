import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getSpotifyToken(clientId: string, clientSecret: string): Promise<string> {
  // Check if cached token is still valid (with 5 minute buffer)
  if (cachedToken && cachedToken.expiresAt > Date.now() + 300000) {
    return cachedToken.token;
  }

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${globalThis.btoa(`${clientId}:${clientSecret}`)}`,
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    const error = await response.text();
    console.error("Token fetch failed:", error);
    throw new Error(`Failed to get Spotify token: ${response.status}`);
  }

  const data = await response.json();
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 300) * 1000,
  };

  return data.access_token;
}

async function searchSpotify(
  token: string,
  query: string,
  type: string = "track,artist",
  limit: number = 10
) {
  // Encode query properly for Spotify API
  const encodedQuery = encodeURIComponent(query.trim());

  const url = new URL("https://api.spotify.com/v1/search");
  url.searchParams.set("q", query.trim());
  url.searchParams.set("type", type);
  url.searchParams.set("limit", String(Math.min(limit, 10)));
  url.searchParams.set("market", "US");

  console.log("Spotify search URL:", url.toString());

  const response = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("Spotify search error:", response.status, errorBody);
    throw new Error(`Spotify search failed: ${response.status} - ${errorBody}`);
  }

  return response.json();
}

async function getArtist(token: string, artistId: string) {
  const response = await fetch(`https://api.spotify.com/v1/artists/${artistId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Failed to get artist: ${response.status}`);
  }

  return response.json();
}

async function getRelatedArtists(token: string, artistId: string) {
  const response = await fetch(
    `https://api.spotify.com/v1/artists/${artistId}/related-artists`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to get related artists: ${response.status}`);
  }

  return response.json();
}

async function getArtistTopTracks(token: string, artistId: string, market: string = "US") {
  const response = await fetch(
    `https://api.spotify.com/v1/artists/${artistId}/top-tracks?market=${market}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to get artist top tracks: ${response.status}`);
  }

  return response.json();
}

async function getSeveralArtists(token: string, artistIds: string[]) {
  const response = await fetch(
    `https://api.spotify.com/v1/artists?ids=${artistIds.join(",")}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to get artists: ${response.status}`);
  }

  return response.json();
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const clientId = Deno.env.get("SPOTIFY_CLIENT_ID");
  const clientSecret = Deno.env.get("SPOTIFY_CLIENT_SECRET");

  if (!clientId || !clientSecret) {
    return new Response(
      JSON.stringify({ error: "Spotify credentials not configured. Please add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET secrets." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Validate credentials are not empty
  if (clientId.trim() === '' || clientSecret.trim() === '') {
    return new Response(
      JSON.stringify({ error: "Spotify credentials are empty. Please add valid SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const token = await getSpotifyToken(clientId, clientSecret);

    const url = new URL(req.url);
    const action = url.searchParams.get("action") || "search";

    let result;

    switch (action) {
      case "search": {
        const query = url.searchParams.get("q");
        const type = url.searchParams.get("type") || "track,artist";
        const limit = parseInt(url.searchParams.get("limit") || "20");

        if (!query || query.trim() === '') {
          return new Response(
            JSON.stringify({ error: "Query parameter 'q' is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        result = await searchSpotify(token, query, type, limit);
        break;
      }

      case "artist": {
        const artistId = url.searchParams.get("id");
        if (!artistId) {
          return new Response(
            JSON.stringify({ error: "Artist ID is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        result = await getArtist(token, artistId);
        break;
      }

      case "related-artists": {
        const artistId = url.searchParams.get("id");
        if (!artistId) {
          return new Response(
            JSON.stringify({ error: "Artist ID is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        result = await getRelatedArtists(token, artistId);
        break;
      }

      case "artist-top-tracks": {
        const artistId = url.searchParams.get("id");
        const market = url.searchParams.get("market") || "US";
        if (!artistId) {
          return new Response(
            JSON.stringify({ error: "Artist ID is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        result = await getArtistTopTracks(token, artistId, market);
        break;
      }

      case "artists": {
        const ids = url.searchParams.get("ids");
        if (!ids) {
          return new Response(
            JSON.stringify({ error: "Artist IDs are required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        result = await getSeveralArtists(token, ids.split(","));
        break;
      }

      default:
        return new Response(
          JSON.stringify({ error: "Invalid action" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Spotify API Error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
