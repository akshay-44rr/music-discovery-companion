export function TrackSkeleton() {
  return (
    <div className="music-card p-4">
      <div className="aspect-square mb-4 rounded-lg shimmer-loading" />
      <div className="space-y-2">
        <div className="h-4 w-3/4 rounded shimmer-loading" />
        <div className="h-3 w-1/2 rounded shimmer-loading" />
        <div className="h-3 w-2/3 rounded shimmer-loading" />
      </div>
    </div>
  );
}

export function ArtistSkeleton() {
  return (
    <div className="music-card p-4">
      <div className="aspect-square mb-4 rounded-full shimmer-loading" />
      <div className="text-center space-y-2">
        <div className="h-5 w-2/3 mx-auto rounded shimmer-loading" />
        <div className="flex justify-center gap-2">
          <div className="h-4 w-16 rounded shimmer-loading" />
          <div className="h-4 w-16 rounded shimmer-loading" />
        </div>
      </div>
    </div>
  );
}

export function AISummarySkeleton() {
  return (
    <div className="glass-card p-6 mb-8">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl shimmer-loading flex-shrink-0" />
        <div className="flex-1 space-y-4">
          <div className="h-5 w-1/3 rounded shimmer-loading" />
          <div className="space-y-2">
            <div className="h-4 w-full rounded shimmer-loading" />
            <div className="h-4 w-4/5 rounded shimmer-loading" />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="h-4 w-1/4 rounded shimmer-loading" />
              <div className="h-3 w-full rounded shimmer-loading" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-1/4 rounded shimmer-loading" />
              <div className="h-3 w-full rounded shimmer-loading" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ResultsSkeletonProps {
  showTracks?: boolean;
  showArtists?: boolean;
  showAi?: boolean;
}

export function ResultsSkeleton({ showTracks = true, showArtists = true, showAi = true }: ResultsSkeletonProps) {
  return (
    <div className="space-y-8 animate-fade-in">
      {showAi && <AISummarySkeleton />}
      {showTracks && (
        <div>
          <div className="h-6 w-48 mb-4 rounded shimmer-loading" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <TrackSkeleton key={i} />
            ))}
          </div>
        </div>
      )}
      {showArtists && (
        <div>
          <div className="h-6 w-48 mb-4 rounded shimmer-loading" />
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <ArtistSkeleton key={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
