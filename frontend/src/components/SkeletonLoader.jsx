export const SkeletonCard = ({ className = '' }) => (
  <div className={`card ${className}`}>
    <div className="skeleton h-4 w-1/3 mb-4" />
    <div className="skeleton h-8 w-2/3 mb-2" />
    <div className="skeleton h-3 w-full mb-1" />
    <div className="skeleton h-3 w-4/5" />
  </div>
);

export const SkeletonList = ({ rows = 3 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="card flex items-center gap-4">
        <div className="skeleton w-12 h-12 rounded-full flex-shrink-0" />
        <div className="flex-1">
          <div className="skeleton h-4 w-1/3 mb-2" />
          <div className="skeleton h-3 w-2/3" />
        </div>
        <div className="skeleton h-8 w-20 rounded-lg" />
      </div>
    ))}
  </div>
);

export const SkeletonTable = ({ rows = 4 }) => (
  <div className="card overflow-hidden">
    <div className="skeleton h-4 w-1/4 mb-6" />
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="skeleton h-3 flex-1" />
          <div className="skeleton h-3 flex-1" />
          <div className="skeleton h-3 w-20" />
          <div className="skeleton h-3 w-16" />
        </div>
      ))}
    </div>
  </div>
);

export default SkeletonCard;
