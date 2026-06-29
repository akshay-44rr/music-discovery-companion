import { Sparkles, ChevronRight } from 'lucide-react';
import type { AIRecommendations } from '../lib/api';

interface AISummaryProps {
  recommendations: AIRecommendations;
  query: string;
}

export function AISummary({ recommendations, query }: AISummaryProps) {
  return (
    <div className="glass-card p-6 mb-8 animate-slide-up">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-spotify-green/20 to-accent-blue/20 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-6 h-6 text-spotify-green" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-bold text-white">AI Music Curator</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-spotify-green/20 text-spotify-green">
              Personalized for "{query}"
            </span>
          </div>

          <p className="text-gray-300 leading-relaxed mb-4">{recommendations.summary}</p>

          <div className="grid md:grid-cols-2 gap-4">
            {recommendations.topPicks?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-spotify-green" />
                  Top Picks
                </h4>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {recommendations.topPicks?.slice(0, 5).join(' • ')}
                </p>
              </div>
            )}

            {recommendations.similarArtists?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-accent-blue" />
                  Similar Artists
                </h4>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {recommendations.similarArtists?.slice(0, 5).join(' • ')}
                </p>
              </div>
            )}

            {recommendations.hiddenGems?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-accent-purple" />
                  Hidden Gems
                </h4>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {recommendations.hiddenGems?.slice(0, 4).join(' • ')}
                </p>
              </div>
            )}
          </div>

          {recommendations.reasoning && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-xs text-gray-500 italic">{recommendations.reasoning}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
