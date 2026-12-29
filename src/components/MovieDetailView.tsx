import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Bookmark,
  Calendar,
  Clock,
  Film,
  Globe,
  Layers,
  Server,
  Sparkles,
  Tag,
  Tv,
  User,
  Users,
  Languages,
} from 'lucide-react';
import type { BreadcrumbItem, MovieDetail, MovieItem } from '../types/movie';
import { isBookmarked, toggleBookmark } from '../services/storage';
import {
  extractMovieMeta,
  FALLBACK_POSTER,
  findLanguageSlug,
} from '../lib/nguonc';
import { MovieRow } from './MovieRow';

interface MovieDetailViewProps {
  movie: MovieDetail;
  introText: string;
  relatedMovies: MovieItem[];
  breadcrumbs: BreadcrumbItem[];
  onBookmarkChanged?: () => void;
}

export const MovieDetailView: React.FC<MovieDetailViewProps> = ({
  movie,
  introText,
  relatedMovies,
  breadcrumbs,
  onBookmarkChanged,
}) => {
  // Hydration-safe bookmark state
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setIsSaved(isBookmarked(movie.slug));
  }, [movie.slug]);

  const handleToggleBookmark = () => {
    const next = toggleBookmark(movie);
    setIsSaved(next);
    if (onBookmarkChanged) onBookmarkChanged();
  };

  const meta = extractMovieMeta(movie);
  const servers = movie.episodes || [];
  const firstServer = servers[0];
  const firstEp = firstServer?.items[0];
  const watchNowHref = firstEp
    ? `/phim/${encodeURIComponent(movie.slug)}/${encodeURIComponent(firstEp.slug)}`
    : undefined;

  const posterImg = movie.thumb_url || movie.poster_url || FALLBACK_POSTER;
  const backdropImg = movie.poster_url || movie.thumb_url || FALLBACK_POSTER;
  const langSlug = movie.language ? findLanguageSlug(movie.language) : 'vietsub';

  return (
    <div className="relative w-full pb-14">
      {/* Subtle cinematic backdrop */}
      <div className="relative w-full pt-20 sm:pt-24 pb-8 overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src={backdropImg}
            alt=""
            aria-hidden="true"
            width={1280}
            height={720}
            loading="eager"
            className="w-full h-full object-cover object-center opacity-25 blur-[2px] scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/85 via-[#050505]/80 to-[#050505]" />
        </div>

        <div className="relative z-10 w-full max-w-full px-[15px] md:px-[40px] space-y-6 box-border">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-slate-400 overflow-x-auto">
            <ol className="flex items-center gap-1.5 whitespace-nowrap">
              {breadcrumbs.map((bc, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <li key={bc.href} className="flex items-center gap-1.5">
                    {idx > 0 && <span className="text-slate-600">/</span>}
                    {isLast ? (
                      <span className="text-purple-300 font-semibold truncate max-w-[220px] sm:max-w-md" aria-current="page">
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

          {/* Main Movie Card */}
          <article className="glass-panel rounded-2xl border border-white/10 p-4 sm:p-6 lg:p-8 shadow-2xl">
            <div className="flex flex-col md:flex-row gap-6 lg:gap-8 items-start">
              {/* Poster Column (LCP image) */}
              <div className="w-full md:w-64 lg:w-72 shrink-0 mx-auto md:mx-0 max-w-[260px] md:max-w-none space-y-3">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/15 aspect-[2/3] w-full bg-[#0d0d0d]">
                  <img
                    src={posterImg}
                    alt={movie.name}
                    width={300}
                    height={450}
                    loading="eager"
                    fetchPriority="high"
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = FALLBACK_POSTER;
                    }}
                  />
                  {movie.quality && (
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg text-xs font-black bg-black/80 text-purple-300 border border-purple-500/40 backdrop-blur-sm">
                      {movie.quality}
                    </span>
                  )}
                </div>

                {/* Action buttons under poster on desktop/tablet */}
                <div className="flex flex-col gap-2">
                  {watchNowHref ? (
                    <Link
                      to={watchNowHref}
                      className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 via-purple-500 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-sm shadow-xl shadow-purple-600/35 transition-all uppercase tracking-wider"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Xem Ngay</span>
                    </Link>
                  ) : (
                    <div className="w-full text-center px-5 py-3 rounded-xl bg-white/10 text-slate-300 font-bold text-sm border border-white/10">
                      Đang cập nhật tập phim
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleToggleBookmark}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                      isSaved
                        ? 'bg-pink-600/25 border-pink-500 text-pink-300'
                        : 'bg-white/5 hover:bg-white/15 border-white/15 text-slate-200'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-pink-400 text-pink-400' : ''}`} />
                    <span>{isSaved ? 'Đã Lưu Yêu Thích' : 'Lưu Yêu Thích'}</span>
                  </button>
                </div>
              </div>

              {/* Metadata Column */}
              <div className="flex-1 min-w-0 w-full space-y-5">
                <div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white font-heading tracking-tight leading-tight">
                    {movie.name}
                  </h1>
                  {movie.original_name && (
                    <p className="text-sm sm:text-base text-purple-300 font-semibold mt-1">
                      {movie.original_name}
                    </p>
                  )}

                  {/* Quick Highlight Badges */}
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <Link
                      to={`/ngon-ngu/${langSlug}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold hover:bg-emerald-500/25 transition-colors"
                    >
                      <Languages className="w-3.5 h-3.5" />
                      {movie.language || 'Vietsub'}
                    </Link>
                  </div>
                </div>

                {/* Structured Info Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-1 pt-3 border-t border-white/10 text-xs sm:text-sm">
                  <div className="space-y-1">
                    <div className="flex items-start gap-3 py-2.5 border-b border-white/[0.06]">
                      <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                        <Tv className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <span>Trạng thái</span>
                      </div>
                      <span className="text-white font-semibold flex-1">{meta.statusDisplay}</span>
                    </div>

                    <div className="flex items-start gap-3 py-2.5 border-b border-white/[0.06]">
                      <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                        <Film className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span>Phân loại</span>
                      </div>
                      <Link
                        to={`/danh-sach/${meta.classificationSlug}`}
                        className="text-white font-semibold hover:text-purple-400 hover:underline underline-offset-4 flex-1"
                      >
                        {meta.classificationName}
                      </Link>
                    </div>

                    <div className="flex items-start gap-3 py-2.5 border-b border-white/[0.06]">
                      <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                        <User className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                        <span>Đạo diễn</span>
                      </div>
                      <span className="text-white font-semibold flex-1 break-words">
                        {movie.director || 'Đang cập nhật'}
                      </span>
                    </div>

                    <div className="flex items-start gap-3 py-2.5 border-b border-white/[0.06] lg:border-b-0">
                      <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span>Năm phát hành</span>
                      </div>
                      {meta.year ? (
                        <Link
                          to={`/nam/${encodeURIComponent(meta.year)}`}
                          className="text-white font-semibold hover:text-purple-400 hover:underline underline-offset-4 flex-1"
                        >
                          {meta.year}
                        </Link>
                      ) : (
                        <span className="text-slate-400 flex-1">Đang cập nhật</span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-start gap-3 py-2.5 border-b border-white/[0.06]">
                      <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                        <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>Thời lượng</span>
                      </div>
                      <span className="text-white font-semibold flex-1">
                        {movie.time || 'Đang cập nhật'}
                      </span>
                    </div>

                    <div className="flex items-start gap-3 py-2.5 border-b border-white/[0.06]">
                      <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                        <Tag className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>Thể loại</span>
                      </div>
                      <div className="flex flex-wrap gap-x-2.5 gap-y-1 flex-1">
                        {meta.genres.length > 0 ? (
                          meta.genres.map((g) => (
                            <Link
                              key={g.slug}
                              to={`/the-loai/${encodeURIComponent(g.slug)}`}
                              className="text-white font-semibold hover:text-purple-400 hover:underline underline-offset-4"
                            >
                              {g.name}
                            </Link>
                          ))
                        ) : (
                          <span className="text-slate-400">Đang cập nhật</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-3 py-2.5 border-b border-white/[0.06]">
                      <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                        <Globe className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>Quốc gia</span>
                      </div>
                      <div className="flex flex-wrap gap-x-2.5 gap-y-1 flex-1">
                        {meta.countries.length > 0 ? (
                          meta.countries.map((c) => (
                            <Link
                              key={c.slug}
                              to={`/quoc-gia/${encodeURIComponent(c.slug)}`}
                              className="text-white font-semibold hover:text-purple-400 hover:underline underline-offset-4"
                            >
                              {c.name}
                            </Link>
                          ))
                        ) : (
                          <span className="text-slate-400">Đang cập nhật</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-3 py-2.5">
                      <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                        <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Diễn viên</span>
                      </div>
                      <span className="text-white font-semibold flex-1 break-words">
                        {movie.casts || 'Đang cập nhật'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Unique Introduction Block (>= 150 words) */}
                <section className="pt-3 border-t border-white/10 space-y-2">
                  <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-gradient-to-b from-purple-500 to-pink-500 inline-block" />
                    Giới thiệu
                  </h2>
                  <p className="text-xs sm:text-sm md:text-[15px] text-slate-300 leading-relaxed">
                    {introText}
                  </p>
                </section>
              </div>
            </div>
          </article>

          {/* Full Episode List grouped by server */}
          {servers.length > 0 && (
            <section className="glass-panel rounded-2xl border border-white/10 p-4 sm:p-6 space-y-5">
              <div className="flex items-center gap-2 text-base sm:text-lg font-black text-white">
                <Layers className="w-5 h-5 text-pink-400" />
                <h2>Danh Sách Tập Phim</h2>
              </div>

              <div className="space-y-5">
                {servers.map((server, sIdx) => (
                  <div key={`${server.server_name}_${sIdx}`} className="space-y-2.5">
                    <h3 className="flex items-center gap-2 text-xs sm:text-sm font-bold text-purple-300 uppercase tracking-wider">
                      <Server className="w-4 h-4" />
                      <span>{server.server_name}</span>
                      <span className="text-[11px] font-mono text-slate-400">
                        ({server.items.length} tập)
                      </span>
                    </h3>
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2">
                      {server.items.map((ep) => {
                        const epHref =
                          sIdx > 0
                            ? `/phim/${encodeURIComponent(movie.slug)}/${encodeURIComponent(ep.slug)}?server=${sIdx}`
                            : `/phim/${encodeURIComponent(movie.slug)}/${encodeURIComponent(ep.slug)}`;
                        return (
                          <Link
                            key={`${sIdx}_${ep.slug}`}
                            to={epHref}
                            className="py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold bg-white/5 hover:bg-gradient-to-tr hover:from-purple-600 hover:to-pink-600 text-slate-200 hover:text-white border border-white/10 hover:border-transparent transition-all flex items-center justify-center"
                          >
                            {ep.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Related Movies (6–12 items with internal links) */}
      {relatedMovies.length > 0 && (
        <div className="pt-4 w-full">
          <MovieRow
            title="Phim Cùng Thể Loại"
            subtitle="Những bộ phim tương tự được khán giả quan tâm nhiều nhất"
            icon={<Sparkles className="w-5 h-5 text-purple-400" />}
            movies={relatedMovies}
            href={meta.genres[0] ? `/the-loai/${meta.genres[0].slug}` : '/danh-sach/phim-moi-cap-nhat'}
            onBookmarkChanged={onBookmarkChanged}
          />
        </div>
      )}
    </div>
  );
};
