import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  RotateCcw,
  Moon,
  Sun,
  Bookmark,
  Sparkles,
  Server,
  Layers,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  Film,
  User,
  Users,
  AlertTriangle,
  Calendar,
  Tag,
  Tv,
} from 'lucide-react';
import type { BreadcrumbItem, EpisodeItem, EpisodeServer, MovieDetail, MovieItem } from '../types/movie';
import { isBookmarked, saveWatchProgress, toggleBookmark } from '../services/storage';
import {
  extractMovieMeta,
  FALLBACK_POSTER,
  isSafeHttpUrl,
} from '../lib/nguonc';
import { MovieRow } from './MovieRow';

interface WatchViewProps {
  movie: MovieDetail;
  introText: string;
  serverIndex: number;
  episodeIndex: number;
  relatedMovies: MovieItem[];
  breadcrumbs: BreadcrumbItem[];
  onBookmarkChanged?: () => void;
}

export const WatchView: React.FC<WatchViewProps> = ({
  movie,
  introText,
  serverIndex,
  episodeIndex,
  relatedMovies,
  breadcrumbs,
  onBookmarkChanged,
}) => {
  const [isLightsOff, setIsLightsOff] = useState(false);
  const [episodeSearch, setEpisodeSearch] = useState('');
  const [playerKey, setPlayerKey] = useState(0);
  // Hydration-safe bookmark state
  const [isSaved, setIsSaved] = useState(false);

  const servers: EpisodeServer[] = movie.episodes || [];
  const safeServerIndex = servers[serverIndex] ? serverIndex : 0;
  const currentServer: EpisodeServer | undefined = servers[safeServerIndex];
  const episodes: EpisodeItem[] = currentServer?.items || [];
  const safeEpisodeIndex = episodes[episodeIndex] ? episodeIndex : 0;
  const activeEpisode: EpisodeItem | undefined = episodes[safeEpisodeIndex];

  const CHUNK_SIZE = 50;
  const initialChunk = Math.floor(safeEpisodeIndex / CHUNK_SIZE);
  const [activeChunk, setActiveChunk] = useState(initialChunk);

  useEffect(() => {
    setIsSaved(isBookmarked(movie.slug));
  }, [movie.slug]);

  useEffect(() => {
    setActiveChunk(Math.floor(safeEpisodeIndex / CHUNK_SIZE));
  }, [safeEpisodeIndex]);

  // Save watch progress in localStorage (client only)
  useEffect(() => {
    if (movie && currentServer && activeEpisode) {
      saveWatchProgress(
        movie,
        safeServerIndex,
        currentServer.server_name,
        safeEpisodeIndex,
        activeEpisode.name,
        activeEpisode.slug
      );
    }
  }, [movie, safeServerIndex, safeEpisodeIndex, currentServer, activeEpisode]);

  const handleToggleBookmark = () => {
    const nextState = toggleBookmark(movie);
    setIsSaved(nextState);
    if (onBookmarkChanged) onBookmarkChanged();
  };

  const handleReloadPlayer = () => {
    setPlayerKey((k) => k + 1);
  };

  const makeEpisodeHref = (epSlug: string, srvIdx: number) =>
    srvIdx > 0
      ? `/phim/${encodeURIComponent(movie.slug)}/${encodeURIComponent(epSlug)}?server=${srvIdx}`
      : `/phim/${encodeURIComponent(movie.slug)}/${encodeURIComponent(epSlug)}`;

  const prevEpisode = safeEpisodeIndex > 0 ? episodes[safeEpisodeIndex - 1] : null;
  const nextEpisode = safeEpisodeIndex < episodes.length - 1 ? episodes[safeEpisodeIndex + 1] : null;

  const totalChunks = Math.ceil(episodes.length / CHUNK_SIZE);
  const currentChunkEpisodes =
    episodes.length > CHUNK_SIZE
      ? episodes.slice(activeChunk * CHUNK_SIZE, (activeChunk + 1) * CHUNK_SIZE)
      : episodes;

  const filteredEpisodes = episodeSearch.trim()
    ? episodes.filter(
        (ep) =>
          ep.name.toLowerCase().includes(episodeSearch.trim().toLowerCase()) ||
          ep.slug.toLowerCase().includes(episodeSearch.trim().toLowerCase())
      )
    : currentChunkEpisodes;

  const meta = extractMovieMeta(movie);
  const safeEmbedUrl = isSafeHttpUrl(activeEpisode?.embed);

  return (
    <div className="relative w-full pt-16 sm:pt-20 pb-12 sm:pb-16 space-y-4 sm:space-y-8">
      {/* Cinema Lights Off Dimmer Overlay */}
      {isLightsOff && (
        <div
          onClick={() => setIsLightsOff(false)}
          className="fixed inset-0 bg-black/95 z-40 backdrop-blur-md cursor-pointer flex items-start justify-center pt-24"
        >
          <div className="bg-[#181818] text-white px-5 py-2.5 rounded-full border border-white/20 text-xs sm:text-sm font-bold flex items-center gap-2.5 shadow-2xl">
            <Sun className="w-4 h-4 text-purple-400" />
            Nhấn vào bất kỳ đâu để bật lại đèn giao diện
          </div>
        </div>
      )}

      <div className="w-full max-w-full px-0 lg:px-[40px] space-y-3 sm:space-y-6 box-border">
        {/* Breadcrumb & Back Link */}
        <div className="px-[15px] md:px-[30px] lg:px-0 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <Link
            to={`/phim/${encodeURIComponent(movie.slug)}`}
            className="hidden lg:flex items-center gap-2 text-slate-300 hover:text-white font-bold px-4 py-2 rounded-xl bg-white/10 border border-white/15 hover:bg-white/20 transition-all shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 text-purple-400" />
            <span>Trang chi tiết phim</span>
          </Link>

          <nav aria-label="Breadcrumb" className="overflow-x-auto py-1">
            <ol className="flex items-center gap-1.5 text-slate-400 whitespace-nowrap">
              {breadcrumbs.map((bc, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <li key={bc.href} className="flex items-center gap-1.5">
                    {idx > 0 && <span className="text-slate-600">/</span>}
                    {isLast ? (
                      <span
                        className="text-purple-300 font-bold bg-purple-600/20 px-2.5 py-0.5 rounded-lg border border-purple-500/40"
                        aria-current="page"
                      >
                        {bc.name}
                      </span>
                    ) : (
                      <Link to={bc.href} className="hover:text-white transition-colors truncate max-w-[160px] sm:max-w-[260px]">
                        {bc.name}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>

        {/* Video Player Container (Full-width edge-to-edge on mobile & tablet <1024px) */}
        <div className="relative z-40 w-full">
          <div className="relative rounded-none lg:rounded-2xl overflow-hidden bg-black border-y lg:border border-white/15 shadow-2xl">
            <div className="relative w-full aspect-video bg-black flex items-center justify-center">
              {safeEmbedUrl ? (
                <iframe
                  key={`${playerKey}_${safeEmbedUrl}`}
                  src={safeEmbedUrl}
                  title={`${movie.name}${activeEpisode ? ` - Tập ${activeEpisode.name}` : ''}`}
                  className="w-full h-full border-0 absolute inset-0"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="text-center p-8 space-y-4">
                  <AlertTriangle className="w-12 h-12 text-pink-500 mx-auto" />
                  <p className="text-white text-sm sm:text-base font-bold">
                    Không tìm thấy nguồn phát hợp lệ cho tập này.
                  </p>
                  <button
                    type="button"
                    onClick={handleReloadPlayer}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs sm:text-sm font-bold shadow-lg cursor-pointer"
                  >
                    Tải lại trình phát
                  </button>
                </div>
              )}
            </div>

            {/* Single-row Quick Player Control Toolbar (no Share icon, no reload <1024px) */}
            <div className="p-2 sm:p-4 bg-[#0d0d0d] border-t border-white/10 flex items-center justify-between gap-1.5 sm:gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {prevEpisode ? (
                  <Link
                    to={makeEpisodeHref(prevEpisode.slug, safeServerIndex)}
                    className="flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="whitespace-nowrap">Tập trước</span>
                  </Link>
                ) : (
                  <span className="flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white/5 text-slate-600 text-xs sm:text-sm font-semibold shrink-0 cursor-not-allowed">
                    <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="whitespace-nowrap">Tập trước</span>
                  </span>
                )}

                {nextEpisode ? (
                  <Link
                    to={makeEpisodeHref(nextEpisode.slug, safeServerIndex)}
                    className="flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
                  >
                    <span className="whitespace-nowrap">Tập tiếp theo</span>
                    <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </Link>
                ) : (
                  <span className="flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white/5 text-slate-600 text-xs sm:text-sm font-semibold shrink-0 cursor-not-allowed">
                    <span className="whitespace-nowrap">Tập tiếp theo</span>
                    <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleReloadPlayer}
                  title="Tải lại trình phát nếu gặp sự cố"
                  aria-label="Tải lại trình phát"
                  className="hidden lg:flex items-center justify-center p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-purple-400 transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsLightsOff(!isLightsOff)}
                  className={`flex items-center justify-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-xl border transition-colors font-semibold cursor-pointer shrink-0 ${
                    isLightsOff
                      ? 'bg-pink-600/30 border-pink-500 text-pink-300'
                      : 'bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white border-transparent'
                  }`}
                  title="Chế độ rạp phim (Tắt đèn)"
                  aria-label="Chế độ rạp phim"
                >
                  <Moon className="w-4 h-4" />
                  <span className="hidden sm:inline">Rạp Phim (Tắt Đèn)</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleBookmark}
                  className={`flex items-center justify-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-xl border transition-colors font-semibold cursor-pointer shrink-0 ${
                    isSaved
                      ? 'bg-pink-600 border-pink-500 text-white shadow-md shadow-pink-600/30'
                      : 'bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white border-transparent'
                  }`}
                  title={isSaved ? 'Đã lưu vào danh sách yêu thích' : 'Lưu phim vào danh sách yêu thích'}
                  aria-label={isSaved ? 'Đã lưu yêu thích' : 'Lưu yêu thích'}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-white text-white' : ''}`} />
                  <span className="hidden sm:inline">{isSaved ? 'Đã Yêu Thích' : 'Lưu Yêu Thích'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Server & Episode Selector Card */}
        <div className="glass-panel w-full rounded-none lg:rounded-2xl border-x-0 lg:border border-y lg:border-white/10 p-3.5 sm:p-5 md:p-6 space-y-3 sm:space-y-5">
          {servers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2 sm:mb-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-300">
                <Server className="w-4 h-4 text-purple-400" />
                <span>Chọn Nguồn Phát (Server):</span>
              </div>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2.5">
                {servers.map((server, sIndex) => {
                  const firstEp = server.items[0];
                  const matchEp = activeEpisode
                    ? server.items.find((ep) => ep.slug === activeEpisode.slug)
                    : undefined;
                  const targetEp = matchEp || firstEp;
                  const isActive = safeServerIndex === sIndex;
                  return (
                    <Link
                      key={`${server.server_name}_${sIndex}`}
                      to={targetEp ? makeEpisodeHref(targetEp.slug, sIndex) : `/phim/${encodeURIComponent(movie.slug)}`}
                      className={`flex items-center justify-between sm:justify-start gap-1 sm:gap-2 px-2 py-2 sm:px-4 sm:py-2 rounded-xl text-[11px] sm:text-xs md:text-sm font-bold transition-all min-w-0 ${
                        isActive
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                        <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current shrink-0" />
                        <span className="whitespace-nowrap">{server.server_name}</span>
                      </div>
                      <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-black/40 text-slate-300 font-mono shrink-0 ml-0.5">
                        {server.items.length} tập
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Episode List */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-2.5 sm:mb-3 border-t border-white/10 pt-3 sm:pt-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-300">
                <Layers className="w-4 h-4 text-pink-400" />
                <h2 className="text-[15.35px]">Danh Sách Tập Phim ({episodes.length} tập)</h2>
              </div>

              <div className="w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Tìm số tập (VD: 1, 10, 50)..."
                  value={episodeSearch}
                  onChange={(e) => setEpisodeSearch(e.target.value)}
                  className="w-full bg-white/10 border border-white/15 focus:border-purple-500 rounded-xl px-3.5 py-1.5 text-xs sm:text-sm text-white placeholder-slate-400 outline-none"
                />
              </div>
            </div>

            {totalChunks > 1 && !episodeSearch && (
              <div className="flex flex-wrap gap-2 mb-3">
                {Array.from({ length: totalChunks }).map((_, cIdx) => {
                  const start = cIdx * CHUNK_SIZE + 1;
                  const end = Math.min((cIdx + 1) * CHUNK_SIZE, episodes.length);
                  return (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() => setActiveChunk(cIdx)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        activeChunk === cIdx
                          ? 'bg-purple-600 text-white shadow-md'
                          : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
                      }`}
                    >
                      Tập {start} - {end}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
              {filteredEpisodes.map((ep, idx) => {
                const isSelected = activeEpisode?.slug === ep.slug;
                return (
                  <Link
                    key={ep.slug || idx}
                    id={`btn-episode-${ep.slug}`}
                    to={makeEpisodeHref(ep.slug, safeServerIndex)}
                    className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center border ${
                      isSelected
                        ? 'bg-gradient-to-tr from-purple-600 to-pink-600 text-white border-transparent shadow-lg shadow-purple-600/40'
                        : 'bg-white/5 text-slate-200 hover:bg-white/15 hover:text-white border-white/10'
                    }`}
                  >
                    <span>{ep.name}</span>
                  </Link>
                );
              })}
            </div>

            {filteredEpisodes.length === 0 && (
              <p className="text-xs text-slate-500 text-center py-6">
                Không tìm thấy tập nào khớp với &quot;{episodeSearch}&quot;
              </p>
            )}
          </div>
        </div>

        {/* Movie Info Card */}
        <div className="glass-panel w-full rounded-none lg:rounded-2xl border-x-0 lg:border border-y lg:border-white/10 p-4 sm:p-6 lg:p-7">
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
            <Link
              to={`/phim/${encodeURIComponent(movie.slug)}`}
              className="w-full lg:w-64 shrink-0 mx-auto lg:mx-0 max-w-[240px] lg:max-w-none block"
            >
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/15 aspect-[2/3] w-full bg-[#0d0d0d]">
                <img
                  src={movie.thumb_url || movie.poster_url || FALLBACK_POSTER}
                  alt={movie.name}
                  width={256}
                  height={384}
                  loading="lazy"
                  className="w-full h-full object-cover object-center rounded-2xl"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = FALLBACK_POSTER;
                  }}
                />
              </div>
            </Link>

            <div className="flex-1 min-w-0 space-y-4 w-full">
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white font-heading tracking-tight">
                  {movie.name}
                  {activeEpisode ? ` - Tập ${activeEpisode.name}` : ''}
                </h1>
                {movie.original_name && (
                  <p className="text-sm sm:text-base text-purple-400 font-semibold mt-1">
                    {movie.original_name}
                  </p>
                )}
              </div>

              {/* 1 col on mobile & tablet portrait, 2 cols on desktop >=1024px */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-1 pt-3 border-t border-white/10 text-xs sm:text-sm">
                <div className="space-y-1">
                  <div className="flex items-start sm:items-center gap-3 py-2.5 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                      <div className="p-1 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        <Tv className="w-3.5 h-3.5" />
                      </div>
                      <span>Trạng thái</span>
                    </div>
                    <div className="text-white font-semibold flex-1">{meta.statusDisplay}</div>
                  </div>

                  <div className="flex items-start sm:items-center gap-3 py-2.5 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                      <div className="p-1 rounded-md bg-pink-500/10 text-pink-400 border border-pink-500/20">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <span>Đạo diễn</span>
                    </div>
                    <div className="text-white font-semibold flex-1 break-words">
                      {movie.director || 'Đang cập nhật'}
                    </div>
                  </div>

                  <div className="flex items-start sm:items-center gap-3 py-2.5 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                      <div className="p-1 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        <Film className="w-3.5 h-3.5" />
                      </div>
                      <span>Phân loại</span>
                    </div>
                    <div className="flex-1">
                      <Link
                        to={`/danh-sach/${meta.classificationSlug}`}
                        className="text-white font-semibold hover:text-purple-400 hover:underline underline-offset-4"
                      >
                        {meta.classificationName}
                      </Link>
                    </div>
                  </div>

                  <div className="flex items-start sm:items-center gap-3 py-2.5 border-b border-white/[0.06] lg:border-b-0">
                    <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                      <div className="p-1 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                        <Calendar className="w-3.5 h-3.5" />
                      </div>
                      <span>Năm phát hành</span>
                    </div>
                    <div className="flex-1">
                      {meta.year ? (
                        <Link
                          to={`/nam/${encodeURIComponent(meta.year)}`}
                          className="text-white font-semibold hover:text-purple-400 hover:underline underline-offset-4"
                        >
                          {meta.year}
                        </Link>
                      ) : (
                        <span className="text-slate-400">Đang cập nhật</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-start sm:items-center gap-3 py-2.5 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                      <div className="p-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        <Clock className="w-3.5 h-3.5" />
                      </div>
                      <span>Thời lượng</span>
                    </div>
                    <div className="text-white font-semibold flex-1">
                      {movie.time || 'Đang cập nhật'}
                    </div>
                  </div>

                  <div className="flex items-start sm:items-center gap-3 py-2.5 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                      <div className="p-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <Users className="w-3.5 h-3.5" />
                      </div>
                      <span>Diễn viên</span>
                    </div>
                    <div className="text-white font-semibold flex-1 break-words">
                      {movie.casts || 'Đang cập nhật'}
                    </div>
                  </div>

                  <div className="flex items-start sm:items-center gap-3 py-2.5 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                      <div className="p-1 rounded-md bg-rose-500/10 text-rose-400 border border-rose-500/20">
                        <Tag className="w-3.5 h-3.5" />
                      </div>
                      <span>Thể loại</span>
                    </div>
                    <div className="flex items-center gap-x-3 gap-y-1.5 flex-1 flex-wrap">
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

                  <div className="flex items-start sm:items-center gap-3 py-2.5">
                    <div className="flex items-center gap-2 w-28 sm:w-32 shrink-0 text-slate-400 font-medium">
                      <div className="p-1 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        <Globe className="w-3.5 h-3.5" />
                      </div>
                      <span>Quốc gia</span>
                    </div>
                    <div className="flex items-center gap-x-3 gap-y-1 flex-1 flex-wrap">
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
                </div>
              </div>

              {/* Intro / Synopsis */}
              <div className="pt-2 space-y-2">
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-400">
                  Giới thiệu phim
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {introText}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Movies */}
      {relatedMovies.length > 0 && (
        <div className="pt-2 w-full">
          <MovieRow
            title="Phim Cùng Thể Loại"
            subtitle="Khám phá các bộ phim đặc sắc cùng thể loại có thể bạn sẽ thích"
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
