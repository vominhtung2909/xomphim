import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, WifiOff, RefreshCw } from 'lucide-react';
import type { BookmarkItem, InitialPageData, SeoMeta, WatchHistoryItem } from './types/movie';
import { getBookmarks, getWatchHistory } from './services/storage';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { MovieGrid } from './components/MovieGrid';
import { MovieRow } from './components/MovieRow';
import { MovieDetailView } from './components/MovieDetailView';
import { WatchView } from './components/WatchView';
import { Pagination } from './components/Pagination';
import { FavoritesHistoryModal } from './components/FavoritesHistoryModal';
import { InfoPageView } from './components/InfoPageView';
import { NotFoundView } from './components/NotFoundView';
import { PageSkeleton } from './components/PageSkeleton';
import { Footer } from './components/Footer';

interface AppProps {
  initialData: InitialPageData;
  initialUrl?: string;
}

function getCurrentPath(data: InitialPageData): string {
  switch (data.route) {
    case 'home':
      return '/';
    case 'list':
      return data.basePath;
    case 'search':
      return '/tim-kiem';
    case 'detail':
      return `/phim/${data.movie.slug}`;
    case 'watch':
      return `/phim/${data.movie.slug}/${data.episodeSlug}`;
    case 'static':
      return `/${data.page}`;
    case 'not-found':
      return data.path || '/404';
  }
}

function syncDocumentSeo(seo: SeoMeta) {
  if (typeof document === 'undefined') return;
  document.title = seo.title;

  const setMeta = (selector: string, attrName: string, attrVal: string, content: string) => {
    let el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, attrVal);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', seo.description);
  setMeta('meta[name="robots"]', 'name', 'robots', seo.robots);
  setMeta('meta[property="og:title"]', 'property', 'og:title', seo.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', seo.description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', seo.canonical);
  setMeta('meta[property="og:image"]', 'property', 'og:image', seo.ogImage);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);
  setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', seo.ogImage);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', seo.canonical);
}

export default function App({ initialData, initialUrl }: AppProps) {
  const location = useLocation();
  const currentUrl = `${location.pathname}${location.search}`;
  const startUrl = initialUrl || currentUrl;

  const [pageData, setPageData] = useState<InitialPageData>(initialData);
  const [loadedUrl, setLoadedUrl] = useState<string>(startUrl);
  const [isNavigating, setIsNavigating] = useState(false);

  const [isFavHistModalOpen, setIsFavHistModalOpen] = useState(false);
  const [favHistTab, setFavHistTab] = useState<'favorites' | 'history'>('favorites');
  // Hydration-safe: empty on SSR & first render, populated inside useEffect
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const cacheRef = useRef<Map<string, InitialPageData>>(new Map([[startUrl, initialData]]));

  const refreshStorage = useCallback(() => {
    setBookmarks(getBookmarks());
    setHistory(getWatchHistory());
  }, []);

  useEffect(() => {
    refreshStorage();
  }, [refreshStorage]);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // SPA navigation after hydration: fetch JSON from /api/page proxy (never direct phim.nguonc.com)
  useEffect(() => {
    if (currentUrl === loadedUrl) return;

    const cached = cacheRef.current.get(currentUrl);
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIsFavHistModalOpen(false);

    if (cached) {
      setPageData(cached);
      setLoadedUrl(currentUrl);
      setIsNavigating(false);
      syncDocumentSeo(cached.seo);
      return;
    }

    const controller = new AbortController();
    setIsNavigating(true);

    fetch(`/api/page?path=${encodeURIComponent(currentUrl)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = (await res.json()) as InitialPageData;
        if (!controller.signal.aborted && data && data.route) {
          if (data.route !== 'search' && data.route !== 'not-found') {
            cacheRef.current.set(currentUrl, data);
            if (cacheRef.current.size > 40) {
              const firstKey = cacheRef.current.keys().next().value;
              if (firstKey) cacheRef.current.delete(firstKey);
            }
          }
          setPageData(data);
          setLoadedUrl(currentUrl);
          syncDocumentSeo(data.seo);
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        // Fallback: stay responsive with friendly error page
        setPageData({
          route: 'not-found',
          seo: {
            title: 'Lỗi kết nối | Xóm Phim',
            description: 'Không thể tải trang lúc này. Vui lòng thử lại.',
            canonical: `https://xomphim.top${location.pathname}`,
            robots: 'noindex,follow',
            ogType: 'website',
            ogImage: 'https://placehold.co/300x450/181818/e2e8f0?text=X%C3%B3m+Phim',
            ogImageAlt: 'Xóm Phim',
            jsonLd: [],
          },
          path: location.pathname,
          reason: 'Không thể kết nối máy chủ để tải dữ liệu trang. Vui lòng thử tải lại.',
        });
        setLoadedUrl(currentUrl);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsNavigating(false);
        }
      });

    return () => controller.abort();
  }, [currentUrl, loadedUrl, location.pathname]);

  const activePath = location.pathname || getCurrentPath(pageData);
  const initialQuery =
    location.pathname === '/tim-kiem'
      ? new URLSearchParams(location.search).get('q') || ''
      : pageData.route === 'search'
        ? pageData.query
        : '';

  const renderMainContent = () => {
    if (isNavigating) {
      return <PageSkeleton targetPath={currentUrl} />;
    }

    switch (pageData.route) {
      case 'home':
        return (
          <div className="w-full max-w-full">
            {pageData.heroMovies.length > 0 ? (
              <HeroBanner
                movies={pageData.heroMovies}
                onBookmarkChanged={refreshStorage}
              />
            ) : (
              <div className="px-[15px] md:px-[40px] pt-28 pb-10 text-center space-y-4">
                <WifiOff className="w-12 h-12 text-amber-400 mx-auto" />
                <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
                  Xóm Phim - Cả Xóm Cùng Xem Phim
                </h1>
                <p className="text-sm text-slate-400 max-w-md mx-auto">
                  Nguồn dữ liệu phim đang tạm quá tải. Vui lòng tải lại trang sau ít phút để tiếp tục xem phim.
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-bold shadow-lg"
                >
                  <RefreshCw className="w-4 h-4" />
                  Tải lại trang
                </Link>
              </div>
            )}

            {pageData.rows.length > 0 && (
              <div className="movie-sections space-y-2 sm:space-y-4 mt-2 sm:mt-3 mb-8 w-full max-w-full">
                {pageData.rows.map((row) => (
                  <MovieRow
                    key={row.href}
                    title={row.title}
                    subtitle={row.subtitle}
                    href={row.href}
                    movies={row.movies}
                    onBookmarkChanged={refreshStorage}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case 'list':
        return (
          <div className="w-full max-w-full px-[15px] md:px-[40px] box-border pt-24 pb-12">
            <MovieGrid
              title={pageData.title}
              subtitle={pageData.subtitle}
              movies={pageData.movies}
              breadcrumbs={pageData.breadcrumbs}
              apiError={pageData.apiError}
              retryHref={
                pageData.paginate.current_page > 1
                  ? `${pageData.basePath}?page=${pageData.paginate.current_page}`
                  : pageData.basePath
              }
              onBookmarkChanged={refreshStorage}
            />
            {pageData.movies.length > 0 && (
              <Pagination
                paginate={pageData.paginate}
                basePath={pageData.basePath}
              />
            )}
          </div>
        );

      case 'search':
        return (
          <div className="w-full max-w-full px-[15px] md:px-[40px] box-border pt-24 pb-12">
            <MovieGrid
              title={
                pageData.query
                  ? `Kết quả tìm kiếm: "${pageData.query}"`
                  : 'Tìm kiếm phim'
              }
              subtitle={
                pageData.query
                  ? `Tìm thấy ${pageData.paginate.total_items.toLocaleString('vi-VN')} kết quả phù hợp trên Xóm Phim`
                  : 'Nhập tên phim, diễn viên hoặc đạo diễn vào ô tìm kiếm phía trên'
              }
              movies={pageData.movies}
              breadcrumbs={[
                { name: 'Trang chủ', href: '/' },
                { name: 'Tìm kiếm', href: '/tim-kiem' },
              ]}
              apiError={pageData.apiError}
              retryHref={
                pageData.query
                  ? `/tim-kiem?q=${encodeURIComponent(pageData.query)}`
                  : '/tim-kiem'
              }
              onBookmarkChanged={refreshStorage}
            />
            {pageData.movies.length > 0 && pageData.query && (
              <Pagination
                paginate={pageData.paginate}
                basePath="/tim-kiem"
                extraParams={{ q: pageData.query }}
              />
            )}
          </div>
        );

      case 'detail':
        return (
          <MovieDetailView
            movie={pageData.movie}
            introText={pageData.introText}
            relatedMovies={pageData.relatedMovies}
            breadcrumbs={pageData.breadcrumbs}
            onBookmarkChanged={refreshStorage}
          />
        );

      case 'watch':
        return (
          <WatchView
            movie={pageData.movie}
            introText={pageData.introText}
            serverIndex={pageData.serverIndex}
            episodeIndex={pageData.episodeIndex}
            relatedMovies={pageData.relatedMovies}
            breadcrumbs={pageData.breadcrumbs}
            onBookmarkChanged={refreshStorage}
          />
        );

      case 'static':
        return (
          <InfoPageView
            page={pageData.page}
            breadcrumbs={pageData.breadcrumbs}
          />
        );

      case 'not-found':
        return (
          <NotFoundView
            path={pageData.path}
            reason={pageData.reason}
          />
        );
    }
  };

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#050505] text-slate-200 flex flex-col box-border selection:bg-purple-600 selection:text-white">
      <Navbar
        currentPath={activePath}
        initialQuery={initialQuery}
        onOpenFavorites={() => {
          setFavHistTab('favorites');
          setIsFavHistModalOpen(true);
        }}
        onOpenHistory={() => {
          setFavHistTab('history');
          setIsFavHistModalOpen(true);
        }}
        favoritesCount={bookmarks.length}
        historyCount={history.length}
      />

      <main className="relative z-[1] flex-1 w-full max-w-[100vw] overflow-x-hidden box-border">
        {renderMainContent()}
      </main>

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          title="Lên đầu trang"
          aria-label="Lên đầu trang"
          className="fixed bottom-6 right-6 z-40 p-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-xl shadow-purple-600/30 backdrop-blur-sm transition-all transform hover:-translate-y-1 font-bold cursor-pointer"
        >
          <ArrowUp className="w-5 h-5 stroke-[2.5]" />
        </button>
      )}

      <FavoritesHistoryModal
        isOpen={isFavHistModalOpen}
        initialTab={favHistTab}
        bookmarks={bookmarks}
        history={history}
        onClose={() => setIsFavHistModalOpen(false)}
        onRefreshData={refreshStorage}
      />

      <Footer />
    </div>
  );
}
