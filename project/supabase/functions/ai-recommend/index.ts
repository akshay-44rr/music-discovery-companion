import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface SearchResult {
  tracks?: { items: any[] };
  artists?: { items: any[] };
  albums?: { items: any[] };
}

interface RecommendationRequest {
  query: string;
  searchResults?: SearchResult;
  relatedArtists?: any[];
  userPreferences?: {
    mood?: string;
    activity?: string;
    discoveryGoal?: string;
  };
}

async function getAIRecommendations(
  groqApiKey: string,
  request: RecommendationRequest
): Promise<{
  summary: string;
  topPicks: string[];
  hiddenGems: string[];
  similarArtists: string[];
  reasoning: string;
}> {
  const systemPrompt = `You are an expert music curator and discovery assistant. Your role is to analyze music search results and provide intelligent, meaningful recommendations that balance familiarity with discovery.

Your philosophy:
- Recommend a mix of familiar songs, hidden gems, and new discoveries
- Introduce users to similar artists they might not know
- Consider collaborations and cross-genre connections
- Prioritize meaningful discovery over simple repetition

When given search results, you should:
1. Analyze the user's query and intent
2. Provide a personalized summary of why you selected these recommendations
3. Identify top picks (most relevant tracks from search)
4. Find hidden gems (underrated songs, deeper cuts, lesser-known artists)
5. Suggest similar artists the user should explore
6. Explain your reasoning in a friendly, enthusiastic way

Always respond in JSON format with these fields:
- summary: A 2-3 sentence personalized recommendation overview
- topPicks: Array of 5-8 track names to highlight
- hiddenGems: Array of 3-5 lesser-known tracks or artists
- similarArtists: Array of 3-5 similar artists to explore
- reasoning: A brief explanation of your curation philosophy`;

  const userPrompt = `Based on this search: "${request.query}"

${request.searchResults ? `
Found ${request.searchResults.tracks?.items?.length || 0} tracks, ${request.searchResults.artists?.items?.length || 0} artists, ${request.searchResults.albums?.items?.length || 0} albums.

Top track results: ${(request.searchResults.tracks?.items || []).slice(0, 10).map((t: any) =>
  `"${t.name}" by ${t.artists?.map((a: any) => a.name).join(", ")}`)
  .join(", ")}

Top artist results: ${(request.searchResults.artists?.items || []).slice(0, 5).map((a: any) =>
  `${a.name} (${a.genres?.slice(0, 2).join(", ") || "no genres"})`)
  .join(", ")}
` : ""}

${request.relatedArtists?.length ? `
Related artists: ${request.relatedArtists.slice(0, 10).map((a: any) => a.name).join(", ")}
` : ""}

${request.userPreferences ? `
User preferences:
- Mood: ${request.userPreferences.mood || "any"}
- Activity: ${request.userPreferences.activity || "any"}
- Discovery goal: ${request.userPreferences.discoveryGoal || "balanced mix"}
` : ""}

Provide your expert recommendations in JSON format.`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${groqApiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 1024,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Groq API error: ${error}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;

  if (!content) {
    throw new Error("No response from AI");
  }

  try {
    return JSON.parse(content);
  } catch {
    throw new Error("Failed to parse AI response");
  }
}

async function generateDiscoverySuggestions(
  groqApiKey: string,
  artistName: string,
  genres: string[],
  relatedArtists: string[]
): Promise<{
  collaborativeSuggestions: string[];
  genreExpansion: string[];
  similarArtistRationale: { artist: string; reason: string }[];
}> {
  const systemPrompt = `You are a music discovery expert. Given an artist, provide detailed suggestions for music discovery in JSON format.

Respond with:
{
  "collaborativeSuggestions": ["Artist X collaborated with Y on song Z", ...],
  "genreExpansion": ["Based on genre A, try these artists: ...", ...],
  "similarArtistRationale": [{"artist": "name", "reason": "why they're similar"}, ...]
}`;

  const userPrompt = `For artist "${artistName}" with genres: ${genres.join(", ")}
Related artists found: ${relatedArtists.join(", ")}

Provide discovery suggestions.`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${groqApiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: 512,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq API error: ${response.statusText}`);
  }

  const data = await response.json();
  return JSON.parse(data.choices[0]?.message?.content || "{}");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const groqApiKey = Deno.env.get("GROQ_API_KEY");

  if (!groqApiKey) {
    return new Response(
      JSON.stringify({ error: "Groq API key not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const body = await req.json();
    const action = body.action || "recommend";

    let result;

    switch (action) {
      case "recommend": {
        result = await getAIRecommendations(groqApiKey, body);
        break;
      }

      case "discovery": {
        const { artistName, genres, relatedArtists } = body;
        result = await generateDiscoverySuggestions(
          groqApiKey,
          artistName,
          genres || [],
          relatedArtists || []
        );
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
    console.error("AI Recommend Error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
