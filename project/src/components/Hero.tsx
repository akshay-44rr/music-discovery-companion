import { Sparkles, Music2, Disc3, Headphones } from 'lucide-react';

export function Hero() {
  return (
    <div className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-mesh-gradient" />

      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-spotify-green/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-blue/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent-purple/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 ai-badge mb-8 animate-fade-in">
          <Sparkles className="w-4 h-4 text-spotify-green" />
          <span>AI-Powered Music Discovery</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 animate-slide-up">
          <span className="text-white">Discover Music That </span>
          <span className="gradient-text">Moves You</span>
        </h1>

        <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
          Go beyond basic recommendations. Tell our AI what you love, and discover hidden gems,
          new artists, and songs you never knew you needed.
        </p>

        <div className="flex flex-wrap justify-center gap-8 mb-12 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          {[
            { icon: Disc3, label: 'Hidden Gems', desc: 'Discover underrated tracks' },
            { icon: Headphones, label: 'Similar Artists', desc: 'Find new favorites' },
            { icon: Music2, label: 'Smart Curation', desc: 'AI-powered insights' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="text-center">
              <div className="w-14 h-14 mx-auto mb-3 bg-white/5 rounded-2xl flex items-center justify-center">
                <Icon className="w-6 h-6 text-spotify-green" />
              </div>
              <p className="text-white font-semibold">{label}</p>
              <p className="text-sm text-gray-400">{desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center animate-fade-in" style={{ animationDelay: '0.6s' }}>
          <p className="text-sm text-gray-500 mb-4">
            Powered by Spotify & Advanced AI
          </p>
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full">
              <div className="w-2 h-2 rounded-full bg-spotify-green animate-pulse" />
              <span className="text-xs text-gray-400">Millions of tracks</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full">
              <div className="w-2 h-2 rounded-full bg-accent-blue animate-pulse" />
              <span className="text-xs text-gray-400">AI recommendations</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-spotify-dark to-transparent" />
    </div>
  );
}
