-- User session for tracking interactions (anon-auth app)
CREATE TABLE sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  last_active_at timestamptz DEFAULT now()
);

-- Saved tracks (liked by users)
CREATE TABLE saved_tracks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  spotify_track_id text NOT NULL,
  track_name text NOT NULL,
  artist_name text NOT NULL,
  album_name text,
  album_image_url text,
  preview_url text,
  spotify_url text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(session_id, spotify_track_id)
);

-- Track interactions (like, skip, play)
CREATE TABLE track_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  spotify_track_id text NOT NULL,
  track_name text NOT NULL,
  artist_name text NOT NULL,
  interaction_type text NOT NULL CHECK (interaction_type IN ('like', 'skip', 'play', 'preview_played')),
  created_at timestamptz DEFAULT now()
);

-- Search history for analytics
CREATE TABLE search_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  query text NOT NULL,
  discovery_mode text DEFAULT 'balanced',
  mood text,
  activity text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE track_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

-- RLS policies for anon access (no auth required)
CREATE POLICY "sessions_select_anon" ON sessions FOR SELECT
  TO anon, authenticated USING (true);

CREATE POLICY "sessions_insert_anon" ON sessions FOR INSERT
  TO anon, authenticated WITH CHECK (true);

CREATE POLICY "sessions_update_anon" ON sessions FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

CREATE POLICY "sessions_delete_anon" ON sessions FOR DELETE
  TO anon, authenticated USING (true);

CREATE POLICY "saved_tracks_select_anon" ON saved_tracks FOR SELECT
  TO anon, authenticated USING (true);

CREATE POLICY "saved_tracks_insert_anon" ON saved_tracks FOR INSERT
  TO anon, authenticated WITH CHECK (true);

CREATE POLICY "saved_tracks_delete_anon" ON saved_tracks FOR DELETE
  TO anon, authenticated USING (true);

CREATE POLICY "interactions_select_anon" ON track_interactions FOR SELECT
  TO anon, authenticated USING (true);

CREATE POLICY "interactions_insert_anon" ON track_interactions FOR INSERT
  TO anon, authenticated WITH CHECK (true);

CREATE POLICY "search_history_select_anon" ON search_history FOR SELECT
  TO anon, authenticated USING (true);

CREATE POLICY "search_history_insert_anon" ON search_history FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Indexes for performance
CREATE INDEX idx_saved_tracks_session ON saved_tracks(session_id);
CREATE INDEX idx_interactions_session ON track_interactions(session_id);
CREATE INDEX idx_interactions_track ON track_interactions(spotify_track_id);
CREATE INDEX idx_search_history_session ON search_history(session_id);