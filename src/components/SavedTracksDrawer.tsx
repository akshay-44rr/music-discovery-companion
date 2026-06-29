import { useState, useEffect } from 'react';
import { X, Heart, ExternalLink, Play, Trash2, Music } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SavedTrack {
  id: string;
  spotify_track_id: string;
  track_name: string;
  artist_name: string;
  album_image_url: string | null;
  preview_url: string | null;
  spotify_url: string | null;
}

interface SavedTracksDrawerProps {
  sessionId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function SavedTracksDrawer({ sessionId, isOpen, onClose }: SavedTracksDrawerProps) {
  const [tracks, setTracks] = useState<SavedTrack[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (isOpen && sessionId) {
      fetchSavedTracks();
    }
  }, [isOpen, sessionId]);

  useEffect(() => {
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, [audio]);

  const fetchSavedTracks = async () => {
    if (!sessionId) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('saved_tracks')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTracks(data || []);
    } catch (error) {
      console.error('Fetch saved tracks error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = async (trackId: string) => {
    if (!sessionId) return;

    try {
      await supabase
        .from('saved_tracks')
        .delete()
        .eq('session_id', sessionId)
        .eq('id', trackId);

      setTracks(prev => prev.filter(t => t.id !== trackId));
    } catch (error) {
      console.error('Remove track error:', error);
    }
  };

  const handlePlayPreview = (track: SavedTrack) => {
    if (!track.preview_url) return;

    if (audio && currentlyPlaying === track.spotify_track_id) {
      audio.pause();
      setCurrentlyPlaying(null);
      return;
    }

    if (audio) {
      audio.pause();
    }

    const newAudio = new Audio(track.preview_url);
    newAudio.onended = () => setCurrentlyPlaying(null);
    newAudio.play();
    setAudio(newAudio);
    setCurrentlyPlaying(track.spotify_track_id);
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-spotify-dark-elevated z-50 shadow-2xl overflow-hidden animate-slide-in-right">
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <Heart className="w-6 h-6 text-spotify-green fill-spotify-green" />
              <h2 className="text-xl font-bold text-white">Saved Tracks</h2>
              <span className="text-sm text-gray-400">({tracks.length})</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3">
                    <div className="w-12 h-12 rounded shimmer-loading" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 rounded shimmer-loading" />
                      <div className="h-3 w-1/2 rounded shimmer-loading" />
                    </div>
                  </div>
                ))}
              </div>
            ) : tracks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Music className="w-12 h-12 text-gray-600 mb-4" />
                <p className="text-gray-400 text-center">
                  No saved tracks yet.<br />Start discovering and save your favorites!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {tracks.map(track => (
                  <div
                    key={track.id}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group"
                  >
                    <div className="relative w-12 h-12 flex-shrink-0">
                      {track.album_image_url ? (
                        <img
                          src={track.album_image_url}
                          alt={track.track_name}
                          className="w-full h-full object-cover rounded"
                        />
                      ) : (
                        <div className="w-full h-full bg-white/10 rounded flex items-center justify-center">
                          <Music className="w-5 h-5 text-gray-500" />
                        </div>
                      )}
                      {track.preview_url && (
                        <button
                          onClick={() => handlePlayPreview(track)}
                          className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          {currentlyPlaying === track.spotify_track_id ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Play className="w-5 h-5 text-white ml-0.5" />
                          )}
                        </button>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">{track.track_name}</p>
                      <p className="text-sm text-gray-400 truncate">{track.artist_name}</p>
                    </div>

                    <div className="flex items-center gap-1">
                      {track.spotify_url && (
                        <a
                          href={track.spotify_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        onClick={() => handleRemove(track.id)}
                        className="p-2 rounded-full hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
