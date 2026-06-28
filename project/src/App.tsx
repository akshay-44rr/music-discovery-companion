import { useState, useEffect, useCallback } from 'react';
import {
  Header,
  Hero,
  SearchBar,
  AISummary,
  TrackCard,
  ArtistCard,
  ResultsSkeleton,
  ErrorState,
  EmptyState,
  NoResults,
  SavedTracksDrawer,
  ConfigModal,
} from './components';
import { useSession, useSavedTracks, useTrackInteractions, useSearchHistory } from './hooks/useSession';
import { useMusicDiscovery } from './hooks/useMusicDiscovery';
import type { SpotifyTrack, SpotifyArtist } from './lib/api';
import { Disc3, Gem, Users, TrendingUp } from 'lucide-react';

function App() {
  const { sessionId, isLoading: sessionLoading } = useSession();
  const { savedTracks, isLoading: savedLoading, saveTrack, removeSavedTrack, isTrackSaved } = useSavedTracks(sessionId);
  const { logInteraction } = useTrackInteractions(sessionId);
  const { logSearch } = useSearchHistory(sessionId);

  const {
    tracks,
    artists,
    relatedArtists,
    aiRecommendations,
    isLoading,
    error,
    hasSearched,
    search,
    searchArtistDetail,
    clearError,
  } = useMusicDiscovery();

  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [credentialsStatus, setCredentialsStatus] = useState<'checking' | 'configured' | 'missing'>('configured');
  const [lastQuery, setLastQuery] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);

  const handleSearch = useCallback(
    async (query: string) => {
      // Validate query before making API call
      if (!query || query.trim() === '') {
        setSearchError('Please enter an artist, song, genre, or describe what you\'d like to hear.');
        return;
      }

      setSearchError(null);
      setLastQuery(query.trim());
      await search(query.trim());

      if (sessionId) {
        logSearch(query.trim());
      }
    },
    [search, sessionId, logSearch]
  );

  const handleArtistClick = useCallback(
    (artist: SpotifyArtist) => {
      if (isLoading) return;
      setSearchError(null);
      setLastQuery(artist.name);
      searchArtistDetail(artist.id);
    },
    [searchArtistDetail, isLoading]
  );

  const handlePlay = useCallback(
    (track: SpotifyTrack) => {
      logInteraction(track, 'play');
    },
    [logInteraction]
  );

  const handleSave = useCallback(
    async (track: SpotifyTrack) => {
      const success = await saveTrack(track);
      if (success) {
        logInteraction(track, 'like');
      }
    },
    [saveTrack, logInteraction]
  );

  const handleSkip = useCallback(
    (track: SpotifyTrack) => {
      logInteraction(track, 'skip');
    },
    [logInteraction]
  );

  const handleRetry = useCallback(() => {
    clearError();
    setSearchError(null);
    if (lastQuery) {
      handleSearch(lastQuery);
    }
  }, [clearError, lastQuery, handleSearch]);

  const topPicks = tracks.slice(0, 8);
  const hiddenGems = tracks.filter(t => t.popularity < 60).slice(0, 5);
  const hasHiddenGems = hiddenGems.length > 0;

  const displayError = searchError || error;

  return (
    <div className="min-h-screen bg-spotify-dark text-white">
      <Header
        savedTracksCount={savedTracks.length}
        onSavedClick={() => setShowSavedDrawer(true)}
        credentialsStatus={credentialsStatus}
      />

      <main className="relative">
        {!hasSearched && !isLoading && (
          <Hero />
        )}

        <div className={`relative z-20 ${hasSearched ? 'pt-24' : ''}`}>
          <div className="max-w-7xl mx-auto px-4 pb-8">
            <div className={hasSearched ? 'mb-8' : '-mt-32'}>
              <SearchBar
                onSearch={handleSearch}
                isLoading={isLoading}
                recentSearches={[]}
              />
            </div>

            {displayError && (
              <div className="mb-8 animate-fade-in">
                <ErrorState
                  title="Search Failed"
                  message={displayError}
                  onRetry={lastQuery ? handleRetry : undefined}
                />
              </div>
            )}

            {isLoading && (
              <div className="mt-8">
                <p className="text-center text-gray-400 mb-6 animate-pulse">
                  Discovering music for "{lastQuery}"...
                </p>
                <ResultsSkeleton />
              </div>
            )}

            {!isLoading && !displayError && hasSearched && tracks.length === 0 && artists.length === 0 && (
              <div className="mt-8">
                <NoResults query={lastQuery} onSuggestion={handleSearch} />
              </div>
            )}

            {!isLoading && !displayError && !hasSearched && (
              <div className="mt-8">
                <EmptyState />
              </div>
            )}

            {!isLoading && !displayError && hasSearched && (tracks.length > 0 || artists.length > 0) && (
              <div className="space-y-10">
                {aiRecommendations && (
                  <AISummary recommendations={aiRecommendations} query={lastQuery} />
                )}

                {topPicks.length > 0 && (
                  <section className="animate-slide-up">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp className="w-5 h-5 text-spotify-green" />
                      <h2 className="section-heading">Top Picks</h2>
                      <span className="text-sm text-gray-400">Based on your search</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                      {topPicks.map((track, index) => (
                        <div key={track.id} style={{ animationDelay: `${index * 50}ms` }}>
                          <TrackCard
                            track={track}
                            onPlay={handlePlay}
                            onSave={handleSave}
                            onSkip={handleSkip}
                            isSaved={isTrackSaved(track.id)}
                            isTopPick={index < 3}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {hasHiddenGems && (
                  <section className="animate-slide-up" style={{ animationDelay: '100ms' }}>
                    <div className="flex items-center gap-2 mb-4">
                      <Gem className="w-5 h-5 text-accent-purple" />
                      <h2 className="section-heading">Hidden Gems</h2>
                      <span className="text-sm text-gray-400">Underrated discoveries</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                      {hiddenGems.map((track, index) => (
                        <div key={track.id} style={{ animationDelay: `${index * 50}ms` }}>
                          <TrackCard
                            track={track}
                            onPlay={handlePlay}
                            onSave={handleSave}
                            onSkip={handleSkip}
                            isSaved={isTrackSaved(track.id)}
                            isHiddenGem={true}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {artists.length > 0 && (
                  <section className="animate-slide-up" style={{ animationDelay: '150ms' }}>
                    <div className="flex items-center gap-2 mb-4">
                      <Disc3 className="w-5 h-5 text-accent-blue" />
                      <h2 className="section-heading">Artists</h2>
                      <span className="text-sm text-gray-400">Click to explore more</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                      {artists.slice(0, 6).map((artist, index) => (
                        <div key={artist.id} style={{ animationDelay: `${index * 50}ms` }}>
                          <ArtistCard artist={artist} onClick={handleArtistClick} />
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {relatedArtists.length > 0 && (
                  <section className="animate-slide-up" style={{ animationDelay: '200ms' }}>
                    <div className="flex items-center gap-2 mb-4">
                      <Users className="w-5 h-5 text-accent-pink" />
                      <h2 className="section-heading">Similar Artists</h2>
                      <span className="text-sm text-gray-400">You might also like</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                      {relatedArtists.slice(0, 6).map((artist, index) => (
                        <div key={artist.id} style={{ animationDelay: `${index * 50}ms` }}>
                          <ArtistCard artist={artist} onClick={handleArtistClick} isSimilar={true} />
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {tracks.length > 8 && (
                  <section className="animate-slide-up" style={{ animationDelay: '250ms' }}>
                    <div className="flex items-center gap-2 mb-4">
                      <Disc3 className="w-5 h-5 text-gray-400" />
                      <h2 className="section-heading">More Tracks</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {tracks.slice(8, 20).map((track, index) => (
                        <div
                          key={track.id}
                          className="animate-fade-in"
                          style={{ animationDelay: `${index * 30}ms` }}
                        >
                          <TrackCard
                            track={track}
                            onPlay={handlePlay}
                            onSave={handleSave}
                            onSkip={handleSkip}
                            isSaved={isTrackSaved(track.id)}
                            compact={true}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <SavedTracksDrawer
        sessionId={sessionId}
        isOpen={showSavedDrawer}
        onClose={() => setShowSavedDrawer(false)}
      />

      <ConfigModal
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
        onConfigured={() => {
          setCredentialsStatus('configured');
        }}
      />

      <footer className="py-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-500">
            Powered by Spotify API & Groq AI • Built with love for music discovery
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
