import { useState, useEffect } from 'react';
import { Music2, Heart, Github, Settings } from 'lucide-react';

interface HeaderProps {
  savedTracksCount: number;
  onSavedClick: () => void;
  credentialsStatus: 'checking' | 'configured' | 'missing';
}

export function Header({ savedTracksCount, onSavedClick, credentialsStatus }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${
        isScrolled
          ? 'bg-spotify-dark/95 backdrop-blur-xl py-3 shadow-lg'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-spotify-green to-accent-blue rounded-xl flex items-center justify-center">
            <Music2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">SoundDiscover</h1>
            <p className="text-xs text-gray-400 hidden sm:block">AI Music Discovery</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {credentialsStatus === 'missing' && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-400 text-xs">
              <Settings className="w-3.5 h-3.5" />
              <span>API keys needed</span>
            </div>
          )}

          <button
            onClick={onSavedClick}
            className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
          >
            <Heart className="w-4 h-4" />
            <span className="hidden sm:inline">Saved</span>
            {savedTracksCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-spotify-green text-black text-xs font-bold rounded-full flex items-center justify-center">
                {savedTracksCount > 9 ? '9+' : savedTracksCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
