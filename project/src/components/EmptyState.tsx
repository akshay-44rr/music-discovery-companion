import { AlertCircle, RefreshCw, Music, Search } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
        <AlertCircle className="w-8 h-8 text-red-400" />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-gray-400 text-center max-w-md mb-6">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-full bg-spotify-green/10 flex items-center justify-center mb-4">
        <Music className="w-8 h-8 text-spotify-green" />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">Start Discovering</h3>
      <p className="text-gray-400 text-center max-w-md">
        Search for an artist, song, or describe what you want to hear to get personalized recommendations.
      </p>
    </div>
  );
}

interface NoResultsProps {
  query: string;
  onSuggestion: (query: string) => void;
}

export function NoResults({ query, onSuggestion }: NoResultsProps) {
  const suggestions = [
    'Arijit Singh',
    'Taylor Swift',
    'The Weeknd',
    'Indie rock hidden gems',
    'Chill lo-fi beats',
  ];

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
        <Search className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">No results for "{query}"</h3>
      <p className="text-gray-400 text-center max-w-md mb-6">
        Try searching for something else, or check your spelling.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {suggestions.map(s => (
          <button
            key={s}
            onClick={() => onSuggestion(s)}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-full text-sm transition-colors"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
