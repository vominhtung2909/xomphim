import React from 'react';

interface PageSkeletonProps {
  targetPath: string;
}

const PosterCardSkeleton: React.FC = () => (
  <div className="rounded-xl overflow-hidden bg-[#111111] border border-white/10 animate-pulse flex flex-col">
    <div className="aspect-[2/3] w-full bg-[#1c1c22]" />
    <div className="p-2.5 sm:p-3 space-y-2">
      <div className="h-3.5 bg-[#252530] rounded w-4/5" />
      <div className="h-2.5 bg-[#1e1e28] rounded w-1/2" />
      <div className="flex justify-between pt-2 border-t border-white/5">
        <div className="h-2.5 bg-[#1e1e28] rounded w-1/3" />
        <div className="h-2.5 bg-purple-900/50 rounded w-1/4" />
      </div>
    </div>
  </div>
);

export const PageSkeleton: React.FC<PageSkeletonProps> = ({ targetPath }) => {
  const pathOnly = targetPath.split('?')[0];
  const segments = pathOnly.split('/').filter(Boolean);

  // Watch page skeleton: /phim/:slug/:epSlug
  if (segments[0] === 'phim' && segments.length >= 3) {
    return (
      <div className="w-full pt-16 sm:pt-20 pb-14 space-y-5 px-0 lg:px-[40px] box-border animate-pulse">
        <div className="px-[15px] lg:px-0 h-7 w-64 bg-white/10 rounded-xl" />
        <div className="w-full aspect-video bg-[#111115] rounded-none lg:rounded-2xl border-y lg:border border-white/10" />
        <div className="glass-panel rounded-none lg:rounded-2xl border-x-0 lg:border border-white/10 p-4 sm:p-6 space-y-4">
          <div className="h-5 w-48 bg-white/10 rounded" />
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-10 rounded-xl bg-white/10" />
            ))}
          </div>
        </div>
        <div className="glass-panel rounded-none lg:rounded-2xl border-x-0 lg:border border-white/10 p-4 sm:p-6 flex flex-col lg:flex-row gap-6">
          <div className="w-full max-w-[240px] lg:w-64 mx-auto lg:mx-0 shrink-0 aspect-[2/3] rounded-2xl bg-[#1c1c22]" />
          <div className="flex-1 space-y-3 w-full">
            <div className="h-8 bg-white/10 rounded-lg w-3/4" />
            <div className="h-4 bg-purple-900/40 rounded w-1/3" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-8 bg-white/5 rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Movie detail skeleton: /phim/:slug
  if (segments[0] === 'phim' && segments.length === 2) {
    return (
      <div className="w-full pt-20 sm:pt-24 pb-14 px-[15px] md:px-[40px] space-y-6 box-border animate-pulse">
        <div className="h-4 w-56 bg-white/10 rounded" />
        <div className="glass-panel rounded-2xl border border-white/10 p-4 sm:p-6 lg:p-8 flex flex-col md:flex-row gap-6 lg:gap-8">
          <div className="w-full md:w-64 lg:w-72 max-w-[260px] mx-auto md:mx-0 shrink-0 space-y-3">
            <div className="aspect-[2/3] w-full rounded-2xl bg-[#1c1c22]" />
            <div className="h-11 w-full rounded-xl bg-purple-900/50" />
            <div className="h-10 w-full rounded-xl bg-white/10" />
          </div>
          <div className="flex-1 space-y-4 w-full">
            <div className="h-9 bg-white/10 rounded-lg w-3/4" />
            <div className="h-5 bg-purple-900/40 rounded w-2/5" />
            <div className="flex gap-2">
              <div className="h-7 w-20 bg-white/10 rounded-lg" />
              <div className="h-7 w-16 bg-white/10 rounded-lg" />
              <div className="h-7 w-24 bg-white/10 rounded-lg" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-4 border-t border-white/10">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-8 bg-white/5 rounded-lg" />
              ))}
            </div>
            <div className="space-y-2 pt-3 border-t border-white/10">
              <div className="h-4 bg-white/10 rounded w-28" />
              <div className="h-3.5 bg-white/5 rounded w-full" />
              <div className="h-3.5 bg-white/5 rounded w-11/12" />
              <div className="h-3.5 bg-white/5 rounded w-4/5" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <PosterCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  // Home skeleton: /
  if (segments.length === 0) {
    return (
      <div className="w-full pt-[84px] lg:pt-[96px] pb-12 space-y-8 animate-pulse">
        <div className="px-3.5 sm:px-6 lg:px-10 xl:px-12">
          <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 items-center max-w-2xl lg:max-w-none mx-auto">
            <div className="order-1 lg:order-2 lg:col-span-4 w-full flex justify-center mb-4 lg:mb-0">
              <div className="w-full lg:w-[290px] xl:w-[310px] aspect-[16/10] sm:aspect-[16/9] lg:aspect-[2/3] max-h-[320px] lg:max-h-none rounded-2xl bg-[#1c1c22]" />
            </div>
            <div className="order-2 lg:order-1 lg:col-span-8 w-full space-y-3">
              <div className="h-9 bg-white/10 rounded-lg w-3/4 mx-auto lg:mx-0" />
              <div className="h-5 bg-purple-900/40 rounded w-1/3 mx-auto lg:mx-0" />
              <div className="h-4 bg-white/5 rounded w-full max-w-xl mx-auto lg:mx-0" />
              <div className="h-4 bg-white/5 rounded w-4/5 max-w-lg mx-auto lg:mx-0" />
              <div className="flex justify-center lg:justify-start gap-3 pt-2">
                <div className="h-11 w-36 rounded-xl bg-purple-900/50" />
                <div className="h-11 w-28 rounded-xl bg-white/10" />
              </div>
            </div>
          </div>
        </div>
        <div className="px-[15px] md:px-[40px] space-y-4">
          <div className="h-7 w-52 bg-white/10 rounded-lg" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <PosterCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default list / search / static page skeleton (2:3 grid)
  return (
    <div className="w-full px-[15px] md:px-[40px] pt-24 pb-12 space-y-6 box-border animate-pulse">
      <div className="h-4 w-48 bg-white/10 rounded" />
      <div className="border-b border-white/10 pb-4 space-y-2">
        <div className="h-8 w-64 bg-white/10 rounded-lg" />
        <div className="h-4 w-80 max-w-full bg-white/5 rounded" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5">
        {Array.from({ length: 12 }).map((_, i) => (
          <PosterCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
};
