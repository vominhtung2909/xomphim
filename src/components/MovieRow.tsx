import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MovieItem } from '../types/movie';
import { MovieCard } from './MovieCard';

interface MovieRowProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  movies: MovieItem[];
  href?: string;
  onBookmarkChanged?: () => void;
}

export const MovieRow: React.FC<MovieRowProps> = ({
  title,
  subtitle,
  icon,
  movies,
  href,
  onBookmarkChanged,
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const checkScroll = () => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setShowLeftArrow(scrollLeft > 15);
    setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 15);
  };

  useEffect(() => {
    checkScroll();
    const timer = setTimeout(checkScroll, 300);
    const el = rowRef.current;
    if (el) {
      el.addEventListener('scroll', checkScroll, { passive: true });
      window.addEventListener('resize', checkScroll);
      return () => {
        clearTimeout(timer);
        el.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      };
    }
    return () => clearTimeout(timer);
  }, [movies]);

  const handleScroll = (direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const slider = rowRef.current;
    slider.scrollBy({
      left: direction === 'left' ? -slider.clientWidth : slider.clientWidth,
      behavior: 'smooth',
    });
  };

  if (!movies || movies.length === 0) return null;

  return (
    <section className="category-section relative w-full py-2 sm:py-3.5 group/section">
      {/* Row Header */}
      <div className="flex items-center justify-between px-[15px] md:px-[40px] mb-3 sm:mb-4">
        {href ? (
          <Link
            to={href}
            className="group/title flex items-center gap-2.5 text-left transition-all hover:opacity-95"
            title={`Xem danh sách: ${title}`}
          >
            {icon && (
              <div className="text-purple-400 group-hover/title:scale-110 transition-transform shrink-0">
                {icon}
              </div>
            )}
            <div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-black text-white group-hover/title:text-purple-400 tracking-wide font-heading transition-colors flex items-center gap-1.5">
                <span>{title}</span>
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400 opacity-60 group-hover/title:opacity-100 group-hover/title:translate-x-1 transition-all shrink-0" />
              </h2>
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5 group-hover/title:text-slate-300 transition-colors">
                  {subtitle}
                </p>
              )}
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-2.5">
            {icon && <div className="text-purple-400 shrink-0">{icon}</div>}
            <div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-black text-white tracking-wide font-heading">
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
        )}

        {href && (
          <Link
            to={href}
            className="text-xs sm:text-sm font-bold text-purple-400 hover:text-purple-300 hover:underline flex items-center gap-1 transition-colors shrink-0 ml-3 whitespace-nowrap"
            title={`Xem tất cả ${title}`}
          >
            <span>Xem tất cả</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Row Container with Netflix Glassmorphism Edge Navigation Buttons */}
      <div className="relative w-full px-[15px] md:px-[40px]">
        <button
          type="button"
          onClick={() => handleScroll('left')}
          className={`slider-nav-btn left ${
            showLeftArrow ? 'opacity-95 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          aria-label="Cuộn sang trái"
        >
          <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7 text-white drop-shadow-md" />
        </button>

        <button
          type="button"
          onClick={() => handleScroll('right')}
          className={`slider-nav-btn right ${
            showRightArrow ? 'opacity-95 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          aria-label="Cuộn sang phải"
        >
          <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7 text-white drop-shadow-md" />
        </button>

        <div
          ref={rowRef}
          className="movie-slider flex items-stretch gap-4 overflow-x-auto scroll-smooth no-scrollbar horizontal-slider py-3"
          style={{ scrollSnapType: 'x mandatory', scrollBehavior: 'smooth' }}
        >
          {movies.map((movie) => (
            <MovieCard
              key={movie.slug}
              movie={movie}
              onBookmarkChanged={onBookmarkChanged}
              className="movie-slider-card flex-shrink-0 hover:scale-[1.05] hover:z-20 shadow-lg select-none"
            />
          ))}
        </div>
      </div>
    </section>
  );
};
