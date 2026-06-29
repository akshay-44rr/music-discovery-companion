import { useState, useEffect, useRef } from 'react';
import { Search, Mic, Sparkles, TrendingUp, History } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string, options?: { mood?: string; activity?: string }) => void;
  isLoading?: boolean;
  recentSearches?: { query: string }[];
}

const MOODS = ['Chill', 'Energetic', 'Romantic', 'Focus', 'Party', 'Melancholy', 'Uplifting'];
const ACTIVITIES = ['Working', 'Working Out', 'Relaxing', 'Driving', 'Party', 'Studying', 'Cooking'];

export function SearchBar({ onSearch, isLoading = false, recentSearches = [] }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMood, setSelectedMood] = useState<string | undefined>();
  const [selectedActivity, setSelectedActivity] = useState<string | undefined>();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;
    setShowSuggestions(false);
    onSearch(query.trim(), {
      mood: selectedMood,
      activity: selectedActivity,
    });
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    onSearch(suggestion, { mood: selectedMood, activity: selectedActivity });
  };

  const suggestions = [
    'Arijit Singh',
    'Taylor Swift',
    'The Weeknd',
    'Billie Eilish',
    'Hidden gems indie',
    'Relaxing lo-fi beats',
  ];

  const filteredSuggestions = query
    ? suggestions.filter(s => s.toLowerCase().includes(query.toLowerCase())).slice(0, 4)
    : suggestions.slice(0, 4);

  return (
    <div ref={wrapperRef} className="w-full max-w-3xl mx-auto relative">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center group">
          <Search className="absolute left-4 w-5 h-5 text-gray-400 group-focus-within:text-spotify-green transition-colors" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Search for artists, songs, or describe what you want to hear..."
            className="input-search pl-12 pr-24 py-4 text-lg"
            disabled={isLoading}
          />
          <div className="absolute right-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-lg transition-all ${
                showFilters
                  ? 'bg-spotify-green/20 text-spotify-green'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-5 h-5" />
            </button>
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="px-4 py-2 bg-spotify-green text-black font-semibold rounded-lg hover:bg-spotify-green-light transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              ) : (
                'Discover'
              )}
            </button>
          </div>
        </div>
      </form>

      {showFilters && (
        <div className="mt-4 p-4 glass-card animate-slide-up">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-300 mb-2 block">Mood</label>
              <div className="flex flex-wrap gap-2">
                {MOODS.map(mood => (
                  <button
                    key={mood}
                    onClick={() =>
                      setSelectedMood(selectedMood === mood ? undefined : mood)
                    }
                    className={`px-4 py-1.5 rounded-full text-sm transition-all ${
                      selectedMood === mood
                        ? 'bg-spotify-green text-black font-medium'
                        : 'bg-white/10 text-gray-300 hover:bg-white/20'
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-300 mb-2 block">Activity</label>
              <div className="flex flex-wrap gap-2">
                {ACTIVITIES.map(activity => (
                  <button
                    key={activity}
                    onClick={() =>
                      setSelectedActivity(selectedActivity === activity ? undefined : activity)
                    }
                    className={`px-4 py-1.5 rounded-full text-sm transition-all ${
                      selectedActivity === activity
                        ? 'bg-accent-blue text-black font-medium'
                        : 'bg-white/10 text-gray-300 hover:bg-white/20'
                    }`}
                  >
                    {activity}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showSuggestions && !query && (recentSearches.length > 0 || suggestions.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-2 p-4 glass-card animate-slide-up z-50">
          {recentSearches.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wider mb-2">
                <History className="w-3 h-3" />
                Recent Searches
              </div>
              <div className="space-y-1">
                {recentSearches.slice(0, 3).map((search, i) => (
                  <button
                    key={i}
                    onClick={() => handleSuggestionClick(search.query)}
                    className="w-full text-left px-3 py-2 rounded-lg text-gray-300 hover:bg-white/10 transition-colors"
                  >
                    {search.query}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wider mb-2">
              <TrendingUp className="w-3 h-3" />
              Popular Searches
            </div>
            <div className="space-y-1">
              {suggestions.slice(0, 4).map(suggestion => (
                <button
                  key={suggestion}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full text-left px-3 py-2 rounded-lg text-gray-300 hover:bg-white/10 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showSuggestions && query && filteredSuggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 p-2 glass-card animate-slide-up z-50">
          <div className="space-y-1">
            {filteredSuggestions.map(suggestion => (
              <button
                key={suggestion}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left px-3 py-2 rounded-lg text-gray-300 hover:bg-white/10 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
