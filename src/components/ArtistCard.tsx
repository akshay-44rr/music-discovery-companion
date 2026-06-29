import { Users, ExternalLink } from 'lucide-react';
import type { SpotifyArtist } from '../lib/api';

interface ArtistCardProps {
  artist: SpotifyArtist;
  onClick: (artist: SpotifyArtist) => void;
  isSimilar?: boolean;
}

export function ArtistCard({ artist, onClick, isSimilar = false }: ArtistCardProps) {
  const imageUrl = artist.images?.[0]?.url || 'https://via.placeholder.com/300';
  const genres = artist.genres?.slice(0, 2) || [];
  const followers = artist.followers?.total || 0;

  const formatFollowers = (count: number) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  return (
    <div
      onClick={() => onClick(artist)}
      className={`group relative music-card p-4 cursor-pointer ${
        isSimilar ? 'bg-accent-purple/10 border-accent-purple/20' : ''
      }`}
    >
      {isSimilar && (
        <div className="absolute top-2 right-2 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-accent-blue/20 text-accent-blue">
          Similar
        </div>
      )}

      <div className="relative aspect-square mb-4 rounded-full overflow-hidden shadow-xl">
        <img
          src={imageUrl}
          alt={artist.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        <div className="play-btn absolute bottom-2 right-2 w-10 h-10 bg-spotify-green rounded-full flex items-center justify-center shadow-lg">
          <ExternalLink className="w-4 h-4 text-black" />
        </div>
      </div>

      <div className="text-center space-y-2">
        <h3 className="font-bold text-white truncate text-shadow-sm">{artist.name}</h3>

        {genres.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1">
            {genres.map(genre => (
              <span
                key={genre}
                className="px-2 py-0.5 text-[10px] rounded-full bg-white/10 text-gray-300 capitalize"
              >
                {genre}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-center gap-1 text-gray-400 text-xs">
          <Users className="w-3 h-3" />
          <span>{formatFollowers(followers)} followers</span>
        </div>

        {artist.popularity !== undefined && (
          <div className="mx-auto w-16 h-1 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-spotify-green rounded-full"
              style={{ width: `${artist.popularity}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
