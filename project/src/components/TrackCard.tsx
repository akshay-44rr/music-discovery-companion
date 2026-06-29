import { useState, useEffect, useRef } from 'react';
import { Play, Pause, Heart, ExternalLink, Volume2, VolumeX } from 'lucide-react';
import type { SpotifyTrack } from '../lib/api';

interface TrackCardProps {
  track: SpotifyTrack;
  onPlay: (track: SpotifyTrack) => void;
  onSave: (track: SpotifyTrack) => void;
  onSkip: (track: SpotifyTrack) => void;
  isSaved?: boolean;
  isTopPick?: boolean;
  isHiddenGem?: boolean;
  compact?: boolean;
}

export function TrackCard({
  track,
  onPlay,
  onSave,
  onSkip,
  isSaved = false,
  isTopPick = false,
  isHiddenGem = false,
  compact = false,
}: TrackCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayPause = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!track.preview_url) {
      onPlay(track);
      return;
    }

    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      if (!audioRef.current) {
        audioRef.current = new Audio(track.preview_url);
        audioRef.current.onerror = () => setAudioError(true);
        audioRef.current.onended = () => setIsPlaying(false);
        audioRef.current.onpause = () => setIsPlaying(false);
        audioRef.current.onplay = () => setIsPlaying(true);
      }
      audioRef.current.play();
      onPlay(track);
    }
  };

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSave(track);
  };

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const imageUrl = track.album.images[0]?.url || 'https://via.placeholder.com/300';
  const artists = track.artists.map(a => a.name).join(', ');

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors group">
        <div className="relative w-10 h-10 flex-shrink-0">
          <img
            src={imageUrl}
            alt={track.album.name}
            className="w-full h-full object-cover rounded"
          />
          {track.preview_url && (
            <button
              onClick={handlePlayPause}
              className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-white" />
              ) : (
                <Play className="w-4 h-4 text-white ml-0.5" />
              )}
            </button>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{track.name}</p>
          <p className="text-xs text-gray-400 truncate">{artists}</p>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={handleSave} className="p-1 hover:text-spotify-green">
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-spotify-green text-spotify-green' : ''}`} />
          </button>
          <a
            href={track.external_urls.spotify}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 hover:text-spotify-green"
            onClick={e => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative music-card p-4">
      {(isTopPick || isHiddenGem) && (
        <div
          className={`absolute top-2 right-2 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
            isTopPick
              ? 'bg-spotify-green/20 text-spotify-green'
              : 'bg-accent-purple/20 text-accent-purple'
          }`}
        >
          {isTopPick ? 'AI Top Pick' : 'Hidden Gem'}
        </div>
      )}

      <div className="relative aspect-square mb-4 rounded-lg overflow-hidden">
        <img
          src={imageUrl}
          alt={track.album.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        <button
          onClick={handlePlayPause}
          className="play-btn absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center shadow-lg hover:scale-105 hover:bg-spotify-green-light transition-all"
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 text-black" />
          ) : (
            <Play className="w-5 h-5 text-black ml-0.5" />
          )}
        </button>

        {isPlaying && !audioError && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/30">
            <div
              ref={progressRef}
              className="h-full bg-spotify-green animate-pulse"
              style={{ width: '100%' }}
            />
          </div>
        )}
      </div>

      <div className="space-y-1">
        <h3 className="font-semibold text-white truncate text-shadow-sm">{track.name}</h3>
        <p className="text-sm text-gray-400 truncate">{artists}</p>
        <p className="text-xs text-gray-500 truncate">{track.album.name}</p>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={isSaved}
            className={`p-2 rounded-full transition-all ${
              isSaved
                ? 'text-spotify-green'
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <a
            href={track.external_urls.spotify}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            onClick={e => e.stopPropagation()}
          >
            <ExternalLink className="w-5 h-5" />
          </a>
        </div>

        {track.preview_url ? (
          <div className="flex items-center gap-1 text-gray-400">
            {isPlaying ? (
              <Volume2 className="w-4 h-4 text-spotify-green" />
            ) : (
              <VolumeX className="w-4 h-4 hover:text-white cursor-pointer" onClick={handlePlayPause} />
            )}
            <span className="text-xs">{formatDuration(track.duration_ms)}</span>
          </div>
        ) : (
          <span className="text-xs text-gray-500">{formatDuration(track.duration_ms)}</span>
        )}
      </div>
    </div>
  );
}
