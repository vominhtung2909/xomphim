import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Info,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Globe,
  Film,
  Tv,
  Volume2,
  Captions,
} from 'lucide-react';
import type { MovieItem } from '../types/movie';
import { isBookmarked, toggleBookmark } from '../services/storage';
import { extractMovieMeta, FALLBACK_POSTER, stripHtml } from '../lib/nguonc';

interface HeroBannerProps {
  movies: MovieItem[];
  onBookmarkChanged?: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  movies,
  onBookmarkChanged,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  // Hydration-safe: initialize false on server & initial render, sync in useEffect
  const [saved, setSaved] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const featuredMovies = movies.slice(0, 10);
  const currentMovie = featuredMovies[currentIndex] || movies[0];

  useEffect(() => {
    if (currentMovie) {
      setSaved(isBookmarked(currentMovie.slug));
    }
  }, [currentMovie]);

  useEffect(() => {
    if (featuredMovies.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [featuredMovies.length, isPaused]);

  if (!currentMovie) return null;

  const handleToggleSave = () => {
    const nowSaved = toggleBookmark(currentMovie);
    setSaved(nowSaved);
    if (onBookmarkChanged) onBookmarkChanged();
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + featuredMovies.length) % featuredMovies.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % featuredMovies.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  const meta = extractMovieMeta(currentMovie);
  const movieHref = `/phim/${encodeURIComponent(currentMovie.slug)}`;
  const bgImage = currentMovie.poster_url || currentMovie.thumb_url || FALLBACK_POSTER;
  const posterImage = currentMovie.thumb_url || currentMovie.poster_url || FALLBACK_POSTER;
  const country = meta.countries[0];
  const cleanDescription =
    stripHtml(currentMovie.description) ||
    'Thưởng thức trọn vẹn bộ phim chất lượng HD Vietsub, Thuyết Minh sắc nét, âm thanh sống động với tốc độ tải nhanh mượt mà trên Xóm Phim.';

  return (
    <section
      id="hero-carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="hero-section relative w-full flex items-center overflow-hidden select-none pt-[84px] lg:pt-[96px] pb-5"
    >
      {/* Background Backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          src={bgImage}
          alt=""
          aria-hidden="true"
          width={1280}
          height={720}
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.38] scale-[1.02] transition-opacity duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/90 to-transparent w-full md:w-3/4 lg:w-3/5" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-transparent to-[#050505]" />
      </div>

      {/* Single semantic DOM structure: Image-top / Info-bottom on <1024px, 2-col on >=1024px */}
      <div className="hero-content relative z-10 w-full max-w-full px-3.5 sm:px-6 lg:px-10 xl:px-12 pb-2 box-border">
        <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 items-center max-w-2xl lg:max-w-none mx-auto">
          {/* POSTER / HERO IMAGE (Top on mobile/tablet portrait, Right column on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-4 w-full flex justify-center items-center mb-4 lg:mb-0">
            <Link
              to={movieHref}
              className="relative group block w-full lg:w-[290px] xl:w-[310px] aspect-[16/10] sm:aspect-[16/9] lg:aspect-[2/3] max-h-[320px] lg:max-h-none overflow-hidden rounded-2xl border border-white/15 bg-black/60 shadow-2xl"
              aria-label={`Xem phim ${currentMovie.name}`}
            >
              {/* Mobile/tablet landscape artwork */}
              <img
                src={bgImage}
                alt={currentMovie.name}
                width={640}
                height={360}
                loading="eager"
                fetchPriority="high"
                className="block lg:hidden w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = FALLBACK_POSTER;
                }}
              />
              {/* Desktop portrait poster */}
              <img
                src={posterImage}
                alt={currentMovie.name}
                width={310}
                height={465}
                loading="eager"
                fetchPriority="high"
                className="hidden lg:block w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = FALLBACK_POSTER;
                }}
              />

              <div className="lg:hidden absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-transparent" />

              {/* Mobile top badges */}
              <div className="lg:hidden absolute top-2.5 left-2.5 flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-black bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md uppercase">
                  <Flame className="w-3 h-3 fill-white" />
                  Top {currentIndex + 1} Hot
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-black/70 text-pink-300 border border-pink-500/30 backdrop-blur-md">
                  {currentMovie.quality || 'Full HD'}
                </span>
              </div>

              {/* Mobile bottom-right episode badge */}
              <div className="lg:hidden absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                {currentMovie.current_episode && (
                  <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-purple-950/80 text-purple-200 border border-purple-500/40 backdrop-blur-md">
                    {currentMovie.current_episode}
                  </span>
                )}
              </div>

              {/* Play overlay */}
              <div className="absolute inset-0 bg-black/30 lg:bg-black/40 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center shadow-2xl shadow-purple-600/50 transform group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white ml-0.5" />
                </div>
              </div>
            </Link>
          </div>

          {/* TEXT & CTA (Bottom centered on <1024px, Left column on >=1024px) */}
          <div className="order-2 lg:order-1 lg:col-span-8 w-full text-center lg:text-left space-y-2.5 sm:space-y-3.5 max-w-3xl">
            {/* Desktop top badges */}
            <div className="hidden lg:flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 uppercase tracking-wider">
                <Flame className="w-3.5 h-3.5 fill-white" />
                Top {currentIndex + 1} Phim Hot Trong Tuần
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-white/10 text-pink-300 border border-pink-500/30">
                {currentMovie.quality || 'Full HD'}
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-black/60 text-slate-200 border border-white/10">
                {currentMovie.current_episode || 'Mới cập nhật'}
              </span>
              {currentMovie.time && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-slate-300 bg-black/60 border border-white/10">
                  <Clock className="w-3.5 h-3.5 text-purple-400" />
                  {currentMovie.time}
                </span>
              )}
            </div>

            {/* Single H1 on the home page */}
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-white tracking-tight font-heading leading-snug drop-shadow-2xl">
                {currentMovie.name}
              </h1>
              {currentMovie.original_name && (
                <p className="text-xs sm:text-sm md:text-base text-purple-300 font-semibold mt-1 tracking-wide">
                  {currentMovie.original_name}
                </p>
              )}
            </div>

            {/* Tags row with real links */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-1.5 sm:gap-2 pt-0.5">
              <Link
                to={`/danh-sach/${meta.classificationSlug}`}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-bold bg-purple-500/20 text-purple-200 border border-purple-500/40 hover:bg-purple-500/30 transition-all shadow-sm"
              >
                {meta.classificationSlug === 'phim-bo' || meta.classificationSlug === 'tv-shows' ? (
                  <Tv className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-400" />
                ) : (
                  <Film className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-400" />
                )}
                <span>{meta.classificationName}</span>
              </Link>

              {country && (
                <Link
                  to={`/quoc-gia/${country.slug}`}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-bold bg-blue-500/20 text-blue-200 border border-blue-500/40 hover:bg-blue-500/30 transition-all shadow-sm"
                >
                  <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-400" />
                  <span>{country.name}</span>
                </Link>
              )}

              <Link
                to="/ngon-ngu/vietsub"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 hover:bg-emerald-500/30 transition-all shadow-sm"
              >
                <Captions className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
                <span>Vietsub</span>
              </Link>

              <Link
                to="/ngon-ngu/thuyet-minh"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-bold bg-amber-500/20 text-amber-200 border border-amber-500/40 hover:bg-amber-500/30 transition-all shadow-sm"
              >
                <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
                <span>Thuyết Minh</span>
              </Link>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm md:text-base text-slate-200 line-clamp-2 lg:line-clamp-3 max-w-xl lg:max-w-2xl mx-auto lg:mx-0 leading-relaxed drop-shadow-md">
              {cleanDescription}
            </p>

            {/* CTA Buttons */}
            <div className="flex items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-1.5">
              <Link
                id="hero-btn-watch"
                to={movieHref}
                className="flex-1 sm:flex-none max-w-[200px] sm:max-w-none flex items-center justify-center gap-2 px-5 sm:px-8 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-purple-600 via-purple-500 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs sm:text-sm shadow-xl shadow-purple-600/40 transition-all transform hover:scale-105 uppercase tracking-wider"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>XEM NGAY</span>
              </Link>

              <Link
                id="hero-btn-detail"
                to={movieHref}
                className="flex items-center justify-center gap-1.5 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 backdrop-blur-md transition-all"
              >
                <Info className="w-4 h-4 text-purple-300" />
                <span>Chi Tiết</span>
              </Link>

              <button
                id="hero-btn-save"
                type="button"
                onClick={handleToggleSave}
                aria-label={saved ? 'Bỏ lưu khỏi yêu thích' : 'Lưu vào yêu thích'}
                title={saved ? 'Đã lưu vào Yêu thích' : 'Lưu vào Yêu thích'}
                className={`p-2.5 sm:p-3 rounded-xl border transition-all backdrop-blur-md cursor-pointer ${
                  saved
                    ? 'bg-pink-600/30 border-pink-500 text-pink-400 shadow-md shadow-pink-600/30'
                    : 'bg-white/10 border-white/20 text-slate-200 hover:text-pink-400 hover:bg-white/20'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-pink-400' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Controls */}
        {featuredMovies.length > 1 && (
          <div className="flex items-center justify-between mt-5 sm:mt-7 pt-3.5 border-t border-white/10">
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-1">
              {featuredMovies.map((movie, idx) => (
                <button
                  key={movie.slug}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Chuyển tới phim nổi bật ${idx + 1}: ${movie.name}`}
                  className={`h-2 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer shrink-0 ${
                    idx === currentIndex
                      ? 'w-6 sm:w-9 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 shadow-md shadow-purple-500/50'
                      : 'w-2 sm:w-2.5 bg-white/20 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Phim trước"
                className="p-1.5 sm:p-2 rounded-xl bg-black/60 hover:bg-purple-600 text-white border border-white/15 transition-all cursor-pointer shadow-md"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Phim tiếp"
                className="p-1.5 sm:p-2 rounded-xl bg-black/60 hover:bg-purple-600 text-white border border-white/15 transition-all cursor-pointer shadow-md"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
