import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, AlertCircle, WifiOff } from 'lucide-react';
import type { BreadcrumbItem, MovieItem } from '../types/movie';
import { MovieCard } from './MovieCard';

interface MovieGridProps {
  title: string;
  subtitle?: string;
  movies: MovieItem[];
  breadcrumbs?: BreadcrumbItem[];
  apiError?: boolean;
  retryHref?: string;
  onBookmarkChanged?: () => void;
}

export const MovieGrid: React.FC<MovieGridProps> = ({
  title,
  subtitle,
  movies,
  breadcrumbs,
  apiError = false,
  retryHref,
  onBookmarkChanged,
}) => {
  return (
    <section className="w-full">
      {/* Breadcrumb Navigation */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-4 text-xs sm:text-sm text-slate-400">
          <ol className="flex flex-wrap items-center gap-1.5">
            {breadcrumbs.map((bc, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <li key={bc.href} className="flex items-center gap-1.5">
                  {idx > 0 && <span className="text-slate-600">/</span>}
                  {isLast ? (
                    <span className="text-purple-300 font-semibold" aria-current="page">
                      {bc.name}
                    </span>
                  ) : (
                    <Link to={bc.href} className="hover:text-white transition-colors">
                      {bc.name}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      {/* Section Header (Single H1 per list/search page) */}
      <div className="flex items-center justify-between gap-2 mb-6 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-6 bg-gradient-to-b from-purple-500 via-pink-500 to-rose-500 rounded-full shrink-0" />
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight font-heading">
              {title}
            </h1>
          </div>
          {subtitle && <p className="text-xs sm:text-sm text-slate-400 mt-1 ml-5">{subtitle}</p>}
        </div>
      </div>

      {/* Movie Grid */}
      {movies && movies.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5">
          {movies.map((movie) => (
            <MovieCard
              key={movie.slug}
              movie={movie}
              onBookmarkChanged={onBookmarkChanged}
            />
          ))}
        </div>
      )}

      {/* Friendly API Error / Empty State */}
      {(!movies || movies.length === 0) && (
        <div className="w-full py-16 px-4 glass-panel rounded-2xl border border-white/10 text-center flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400">
            {apiError ? (
              <WifiOff className="w-8 h-8 text-amber-400" />
            ) : (
              <AlertCircle className="w-8 h-8 text-pink-500" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              {apiError
                ? 'Nguồn phim đang tạm quá tải'
                : 'Không tìm thấy bộ phim nào'}
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
              {apiError
                ? 'Hệ thống chưa thể tải danh sách phim ngay lúc này do giới hạn kết nối tạm thời. Vui lòng thử lại sau ít phút.'
                : 'Hiện tại danh mục hoặc từ khóa này chưa có phim tương ứng. Vui lòng thử lại với từ khóa khác hoặc quay về trang chủ.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {retryHref && (
              <Link
                to={retryHref}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-purple-600/30 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                Tải lại trang
              </Link>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold border border-white/15 transition-all"
            >
              Về Trang Chủ
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};
