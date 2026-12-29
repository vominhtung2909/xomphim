import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import express from 'express';
import type { Express, Request, Response, NextFunction } from 'express';
import {
  COUNTRIES,
  extractMovieMeta,
  fetchMoviesPage,
  generateUniqueIntro,
  GENRES,
  getMovieDetail,
  getMoviesByCountry,
  getMoviesByGenre,
  getMoviesByLanguage,
  getMoviesByType,
  getMoviesByYear,
  getMoviesForRow,
  getNewMovies,
  getRelatedMovies,
  getSitemapMovies,
  LANGUAGES,
  LIST_PAGE_SIZE,
  MOVIE_TYPES,
  searchMovies,
  SITE_NAME,
  SITE_URL,
  STATIC_PAGES,
} from './src/lib/nguonc.ts';
import {
  buildHomeSeo,
  buildListSeo,
  buildMovieDetailSeo,
  buildNotFoundSeo,
  buildSearchSeo,
  buildStaticPageSeo,
  buildWatchSeo,
  escapeHtml,
  renderHeadTags,
  safeJsonForScript,
} from './src/lib/seo.ts';
import type {
  BreadcrumbItem,
  HomeRowData,
  InitialPageData,
  PaginateInfo,
  StaticPageSlug,
} from './src/types/movie.ts';

const REDIRECT_HOSTS = new Set(['www.xomphim.top', 'xomphim.vercel.app']);
const SAFE_SLUG_RE = /^[a-zA-Z0-9-]+$/;
const YEAR_RE = /^(19\d{2}|20\d{2})$/;
const HTML_CACHE_CONTROL = 'public, s-maxage=600, stale-while-revalidate=3600';

const EMPTY_PAGINATE: PaginateInfo = {
  current_page: 1,
  total_page: 1,
  total_items: 0,
  items_per_page: LIST_PAGE_SIZE,
};

const STATIC_PAGE_META: Record<StaticPageSlug, { title: string; description: string }> = {
  'gioi-thieu': {
    title: 'Giới thiệu',
    description:
      'Giới thiệu về Xóm Phim - website xem phim online HD Vietsub, Thuyết Minh miễn phí với kho phim bộ, phim lẻ, hoạt hình anime cập nhật hàng ngày.',
  },
  'lien-he': {
    title: 'Liên hệ',
    description:
      'Thông tin liên hệ Xóm Phim qua email hỗ trợ contact@xomphim.top và cộng đồng Telegram để góp ý, báo lỗi phim hoặc trao đổi hợp tác.',
  },
  'chinh-sach-bao-mat': {
    title: 'Chính sách bảo mật',
    description:
      'Chính sách bảo mật của Xóm Phim giải thích cách xử lý dữ liệu lưu cục bộ trên trình duyệt và cam kết bảo vệ quyền riêng tư người xem.',
  },
  'dieu-khoan': {
    title: 'Điều khoản sử dụng',
    description:
      'Điều khoản sử dụng website Xóm Phim khi tra cứu thông tin phim ảnh, lịch phát sóng và theo dõi nội dung trực tuyến miễn phí.',
  },
  dmca: {
    title: 'Báo cáo vi phạm bản quyền (DMCA)',
    description:
      'Hướng dẫn gửi yêu cầu gỡ bỏ nội dung vi phạm bản quyền (DMCA) trên Xóm Phim qua email liên hệ chính thức contact@xomphim.top.',
  },
};

interface ViteManifestEntry {
  file: string;
  src?: string;
  isEntry?: boolean;
  css?: string[];
  imports?: string[];
}

function parsePage(raw: unknown): number {
  const num = Number.parseInt(String(raw ?? '1'), 10);
  if (!Number.isFinite(num) || num < 1) return 1;
  return Math.min(500, num);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function findCategoryName(
  list: { name: string; slug: string }[],
  slug: string
): string | null {
  const found = list.find((item) => item.slug === slug);
  return found ? found.name : null;
}

async function resolveFirstExisting(candidates: string[]): Promise<string> {
  for (const filePath of candidates) {
    try {
      await fs.access(filePath);
      return filePath;
    } catch {
      // try next candidate
    }
  }
  throw new Error(`Missing SSR build artifact. Tried: ${candidates.join(', ')}`);
}

function buildManifestAssetTags(
  manifest: Record<string, ViteManifestEntry>,
  templateHtml: string
): string {
  const cssSet = new Set<string>();
  const preloadSet = new Set<string>();
  const visited = new Set<string>();

  function collect(key: string) {
    if (visited.has(key)) return;
    visited.add(key);
    const entry = manifest[key];
    if (!entry) return;
    if (Array.isArray(entry.css)) {
      for (const cssFile of entry.css) {
        cssSet.add(`/${cssFile.replace(/^\/+/, '')}`);
      }
    }
    if (entry.file && entry.file.endsWith('.js')) {
      preloadSet.add(`/${entry.file.replace(/^\/+/, '')}`);
    }
    if (Array.isArray(entry.imports)) {
      for (const imp of entry.imports) collect(imp);
    }
  }

  for (const [key, entry] of Object.entries(manifest)) {
    if (entry.isEntry || key === 'index.html' || key === 'src/entry-client.tsx') {
      collect(key);
    }
  }

  const tags: string[] = [];
  for (const href of cssSet) {
    if (!templateHtml.includes(`href="${href}"`)) {
      tags.push(`<link rel="stylesheet" crossorigin href="${escapeHtml(href)}" />`);
    }
  }
  for (const href of preloadSet) {
    if (!templateHtml.includes(`src="${href}"`) && !templateHtml.includes(`href="${href}"`)) {
      tags.push(`<link rel="modulepreload" crossorigin href="${escapeHtml(href)}" />`);
    }
  }
  return tags.join('\n    ');
}

interface ResolvedPage {
  statusCode: number;
  data: InitialPageData;
  cacheControl: string;
}

/**
 * Single route resolver shared by SSR HTML routes and `/api/page` SPA navigation proxy.
 */
async function resolvePageData(
  pathname: string,
  query: URLSearchParams
): Promise<ResolvedPage> {
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const segments = cleanPath.split('/').filter(Boolean);

  // 1. Home: /
  if (cleanPath === '/') {
    const [newRes, phimBo, phimLe, hoatHinh, tvShows] = await Promise.all([
      getNewMovies(1),
      getMoviesForRow('phim-bo', 2),
      getMoviesForRow('phim-le', 2),
      getMoviesForRow('hoat-hinh', 2),
      getMoviesForRow('tv-shows', 2),
    ]);

    const newItems = newRes?.items || [];
    const rows: HomeRowData[] = [
      {
        title: 'Phim Mới Cập Nhật',
        subtitle: 'Tổng hợp các bộ phim bom tấn và tập phim mới lên sóng hôm nay',
        href: '/danh-sach/phim-moi-cap-nhat',
        movies: newItems,
      },
      {
        title: 'Phim Bộ',
        subtitle: 'Những bộ phim truyền hình dài tập đình đám nhất hiện nay',
        href: '/danh-sach/phim-bo',
        movies: phimBo,
      },
      {
        title: 'Phim Lẻ',
        subtitle: 'Phim chiếu rạp, bom tấn hành động chất lượng Full HD',
        href: '/danh-sach/phim-le',
        movies: phimLe,
      },
      {
        title: 'Hoạt Hình & Anime',
        subtitle: 'Thế giới Anime Nhật Bản, hoạt hình 3D và chiếu rạp sống động',
        href: '/danh-sach/hoat-hinh',
        movies: hoatHinh,
      },
      {
        title: 'TV Shows',
        subtitle: 'Các chương trình truyền hình thực tế, gameshow giải trí hấp dẫn',
        href: '/danh-sach/tv-shows',
        movies: tvShows,
      },
    ].filter((r) => r.movies.length > 0);

    return {
      statusCode: 200,
      cacheControl: HTML_CACHE_CONTROL,
      data: {
        route: 'home',
        seo: buildHomeSeo(),
        heroMovies: newItems.slice(0, 10),
        rows,
        apiError: !newRes && rows.length === 0,
      },
    };
  }

  // 2. Category list: /danh-sach/:slug
  if (segments[0] === 'danh-sach' && segments.length === 2) {
    const slug = segments[1];
    const knownName = findCategoryName(MOVIE_TYPES, slug);
    if (!SAFE_SLUG_RE.test(slug) || !knownName) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Danh mục phim không tồn tại.' },
      };
    }
    const page = parsePage(query.get('page'));
    const apiRes = await fetchMoviesPage((p) => getMoviesByType(slug, p), page);
    const basePath = `/danh-sach/${slug}`;
    const breadcrumbs: BreadcrumbItem[] = [
      { name: 'Trang chủ', href: '/' },
      { name: knownName, href: basePath },
    ];
    return {
      statusCode: 200,
      cacheControl: HTML_CACHE_CONTROL,
      data: {
        route: 'list',
        seo: buildListSeo({
          title: `${knownName} HD Vietsub`,
          description: `Tổng hợp ${knownName.toLowerCase()} mới nhất chất lượng HD Vietsub, Thuyết Minh miễn phí, cập nhật liên tục tại ${SITE_NAME}.`,
          basePath,
          page,
          breadcrumbs,
          ogImage: apiRes?.items[0]?.poster_url,
        }),
        listType: 'danh-sach',
        slug,
        title: knownName,
        subtitle: `Danh sách ${knownName.toLowerCase()} mới cập nhật tại ${SITE_NAME}`,
        basePath,
        breadcrumbs,
        movies: apiRes?.items || [],
        paginate: apiRes?.paginate || EMPTY_PAGINATE,
        apiError: !apiRes,
      },
    };
  }

  // 3. Genre list: /the-loai/:slug
  if (segments[0] === 'the-loai' && segments.length === 2) {
    const slug = segments[1];
    if (!SAFE_SLUG_RE.test(slug)) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Thể loại không hợp lệ.' },
      };
    }
    const page = parsePage(query.get('page'));
    const apiRes = await fetchMoviesPage((p) => getMoviesByGenre(slug, p), page);
    const knownName = findCategoryName(GENRES, slug) || apiRes?.cat?.name;
    if (!knownName) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Thể loại phim không tồn tại.' },
      };
    }
    const basePath = `/the-loai/${slug}`;
    const breadcrumbs: BreadcrumbItem[] = [
      { name: 'Trang chủ', href: '/' },
      { name: `Phim ${knownName}`, href: basePath },
    ];
    return {
      statusCode: 200,
      cacheControl: HTML_CACHE_CONTROL,
      data: {
        route: 'list',
        seo: buildListSeo({
          title: `Phim ${knownName} Hay Nhất`,
          description: `Xem phim thể loại ${knownName} mới nhất, tuyển chọn hay nhất với chất lượng HD Vietsub, Thuyết Minh tại ${SITE_NAME}.`,
          basePath,
          page,
          breadcrumbs,
          ogImage: apiRes?.items[0]?.poster_url,
        }),
        listType: 'the-loai',
        slug,
        title: `Phim ${knownName}`,
        subtitle: `Tuyển tập phim thể loại ${knownName} chọn lọc tại ${SITE_NAME}`,
        basePath,
        breadcrumbs,
        movies: apiRes?.items || [],
        paginate: apiRes?.paginate || EMPTY_PAGINATE,
        apiError: !apiRes,
      },
    };
  }

  // 4. Country list: /quoc-gia/:slug
  if (segments[0] === 'quoc-gia' && segments.length === 2) {
    const slug = segments[1];
    if (!SAFE_SLUG_RE.test(slug)) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Quốc gia không hợp lệ.' },
      };
    }
    const page = parsePage(query.get('page'));
    const apiRes = await fetchMoviesPage((p) => getMoviesByCountry(slug, p), page);
    const knownName = findCategoryName(COUNTRIES, slug) || apiRes?.cat?.name;
    if (!knownName) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Danh mục quốc gia không tồn tại.' },
      };
    }
    const basePath = `/quoc-gia/${slug}`;
    const breadcrumbs: BreadcrumbItem[] = [
      { name: 'Trang chủ', href: '/' },
      { name: `Phim ${knownName}`, href: basePath },
    ];
    return {
      statusCode: 200,
      cacheControl: HTML_CACHE_CONTROL,
      data: {
        route: 'list',
        seo: buildListSeo({
          title: `Phim ${knownName} Mới Nhất`,
          description: `Kho phim ${knownName} bộ và lẻ đặc sắc, cập nhật tập mới nhanh nhất với chuẩn HD Vietsub, Thuyết Minh tại ${SITE_NAME}.`,
          basePath,
          page,
          breadcrumbs,
          ogImage: apiRes?.items[0]?.poster_url,
        }),
        listType: 'quoc-gia',
        slug,
        title: `Phim ${knownName}`,
        subtitle: `Tổng hợp phim bộ & phim lẻ ${knownName} mới nhất`,
        basePath,
        breadcrumbs,
        movies: apiRes?.items || [],
        paginate: apiRes?.paginate || EMPTY_PAGINATE,
        apiError: !apiRes,
      },
    };
  }

  // 5. Year list: /nam/:year
  if (segments[0] === 'nam' && segments.length === 2) {
    const year = segments[1];
    if (!YEAR_RE.test(year)) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Năm phát hành không hợp lệ.' },
      };
    }
    const page = parsePage(query.get('page'));
    const apiRes = await fetchMoviesPage((p) => getMoviesByYear(year, p), page);
    const basePath = `/nam/${year}`;
    const breadcrumbs: BreadcrumbItem[] = [
      { name: 'Trang chủ', href: '/' },
      { name: `Phim năm ${year}`, href: basePath },
    ];
    return {
      statusCode: 200,
      cacheControl: HTML_CACHE_CONTROL,
      data: {
        route: 'list',
        seo: buildListSeo({
          title: `Phim Năm ${year} Mới Nhất`,
          description: `Xem danh sách phim phát hành năm ${year} chất lượng HD Vietsub, Thuyết Minh đầy đủ thể loại tại ${SITE_NAME}.`,
          basePath,
          page,
          breadcrumbs,
          ogImage: apiRes?.items[0]?.poster_url,
        }),
        listType: 'nam',
        slug: year,
        title: `Phim Năm ${year}`,
        subtitle: `Tuyển tập các bộ phim ra mắt trong năm ${year}`,
        basePath,
        breadcrumbs,
        movies: apiRes?.items || [],
        paginate: apiRes?.paginate || EMPTY_PAGINATE,
        apiError: !apiRes,
      },
    };
  }

  // 6. Language list: /ngon-ngu/:slug
  if (segments[0] === 'ngon-ngu' && segments.length === 2) {
    const slug = segments[1];
    const knownName = findCategoryName(LANGUAGES, slug);
    if (!SAFE_SLUG_RE.test(slug) || !knownName) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Danh mục ngôn ngữ không tồn tại.' },
      };
    }
    const page = parsePage(query.get('page'));
    const apiRes = await fetchMoviesPage((p) => getMoviesByLanguage(slug, p), page);
    const basePath = `/ngon-ngu/${slug}`;
    const breadcrumbs: BreadcrumbItem[] = [
      { name: 'Trang chủ', href: '/' },
      { name: `Phim ${knownName}`, href: basePath },
    ];
    return {
      statusCode: 200,
      cacheControl: HTML_CACHE_CONTROL,
      data: {
        route: 'list',
        seo: buildListSeo({
          title: `Phim ${knownName} HD`,
          description: `Xem phim ${knownName} chất lượng cao miễn phí với kho phim bộ, phim lẻ và hoạt hình cập nhật mỗi ngày tại ${SITE_NAME}.`,
          basePath,
          page,
          breadcrumbs,
          ogImage: apiRes?.items[0]?.poster_url,
        }),
        listType: 'ngon-ngu',
        slug,
        title: `Phim ${knownName}`,
        subtitle: `Tổng hợp phim có bản ${knownName} sắc nét tại ${SITE_NAME}`,
        basePath,
        breadcrumbs,
        movies: apiRes?.items || [],
        paginate: apiRes?.paginate || EMPTY_PAGINATE,
        apiError: !apiRes,
      },
    };
  }

  // 7. Search: /tim-kiem (always noindex,follow)
  if (cleanPath === '/tim-kiem') {
    const q = String(query.get('q') ?? '').trim().slice(0, 120);
    const page = parsePage(query.get('page'));
    const apiRes = q ? await fetchMoviesPage((p) => searchMovies(q, p), page) : null;
    return {
      statusCode: 200,
      cacheControl: 'no-store',
      data: {
        route: 'search',
        seo: buildSearchSeo(q),
        query: q,
        movies: apiRes?.items || [],
        paginate: apiRes?.paginate || EMPTY_PAGINATE,
        apiError: Boolean(q && !apiRes),
      },
    };
  }

  // 8. Movie detail: /phim/:slug
  if (segments[0] === 'phim' && segments.length === 2) {
    const slug = segments[1];
    if (!SAFE_SLUG_RE.test(slug)) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Đường dẫn phim không hợp lệ.' },
      };
    }
    const movie = await getMovieDetail(slug);
    if (!movie) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Không tìm thấy thông tin bộ phim này.' },
      };
    }
    const relatedMovies = await getRelatedMovies(movie, 12);
    const meta = extractMovieMeta(movie);
    const breadcrumbs: BreadcrumbItem[] = [
      { name: 'Trang chủ', href: '/' },
      { name: meta.classificationName, href: `/danh-sach/${meta.classificationSlug}` },
      { name: movie.name, href: `/phim/${movie.slug}` },
    ];
    return {
      statusCode: 200,
      cacheControl: HTML_CACHE_CONTROL,
      data: {
        route: 'detail',
        seo: buildMovieDetailSeo(movie, breadcrumbs),
        movie,
        introText: generateUniqueIntro(movie),
        relatedMovies,
        breadcrumbs,
      },
    };
  }

  // 9. Episode watch: /phim/:slug/:epSlug (always noindex,follow)
  if (segments[0] === 'phim' && segments.length === 3) {
    const slug = segments[1];
    const epSlug = segments[2];
    if (!SAFE_SLUG_RE.test(slug) || !SAFE_SLUG_RE.test(epSlug)) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Đường dẫn tập phim không hợp lệ.' },
      };
    }
    const movie = await getMovieDetail(slug);
    if (!movie) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Không tìm thấy bộ phim này.' },
      };
    }

    const servers = movie.episodes || [];
    const requestedServer = Number.parseInt(String(query.get('server') ?? '0'), 10);
    let serverIndex =
      Number.isFinite(requestedServer) && requestedServer >= 0 && requestedServer < servers.length
        ? requestedServer
        : 0;
    let episodeIndex = servers[serverIndex]?.items.findIndex((ep) => ep.slug === epSlug) ?? -1;

    if (episodeIndex < 0) {
      for (let s = 0; s < servers.length; s++) {
        const foundIdx = servers[s].items.findIndex((ep) => ep.slug === epSlug);
        if (foundIdx >= 0) {
          serverIndex = s;
          episodeIndex = foundIdx;
          break;
        }
      }
    }

    if (episodeIndex < 0 || !servers[serverIndex]?.items[episodeIndex]) {
      return {
        statusCode: 404,
        cacheControl: 'no-store',
        data: { route: 'not-found', seo: buildNotFoundSeo(), path: cleanPath, reason: 'Tập phim này không tồn tại hoặc đã bị gỡ bỏ.' },
      };
    }

    const activeEpisode = servers[serverIndex].items[episodeIndex];
    const relatedMovies = await getRelatedMovies(movie, 12);
    const meta = extractMovieMeta(movie);
    const breadcrumbs: BreadcrumbItem[] = [
      { name: 'Trang chủ', href: '/' },
      { name: meta.classificationName, href: `/danh-sach/${meta.classificationSlug}` },
      { name: movie.name, href: `/phim/${movie.slug}` },
      { name: `Tập ${activeEpisode.name}`, href: `/phim/${movie.slug}/${activeEpisode.slug}` },
    ];
    return {
      statusCode: 200,
      cacheControl: HTML_CACHE_CONTROL,
      data: {
        route: 'watch',
        seo: buildWatchSeo(movie, activeEpisode, breadcrumbs),
        movie,
        introText: generateUniqueIntro(movie),
        serverIndex,
        episodeIndex,
        episodeSlug: activeEpisode.slug,
        relatedMovies,
        breadcrumbs,
      },
    };
  }

  // 10. Static info / legal / DMCA pages
  if (segments.length === 1) {
    const matchedStatic = STATIC_PAGES.find((p) => p.slug === segments[0]);
    if (matchedStatic) {
      const meta = STATIC_PAGE_META[matchedStatic.slug];
      const breadcrumbs: BreadcrumbItem[] = [
        { name: 'Trang chủ', href: '/' },
        { name: meta.title, href: `/${matchedStatic.slug}` },
      ];
      return {
        statusCode: 200,
        cacheControl: HTML_CACHE_CONTROL,
        data: {
          route: 'static',
          seo: buildStaticPageSeo(matchedStatic.slug, meta.title, meta.description, breadcrumbs),
          page: matchedStatic.slug,
          breadcrumbs,
        },
      };
    }
  }

  return {
    statusCode: 404,
    cacheControl: 'no-store',
    data: {
      route: 'not-found',
      seo: buildNotFoundSeo(),
      path: cleanPath,
    },
  };
}

export interface SsrAppOptions {
  rootDir?: string;
  setupMiddleware?: (app: Express) => void;
  loadRenderer?: (url: string) => Promise<{
    template: string;
    render: (data: InitialPageData, url?: string) => string;
    extraAssets?: string;
  }>;
  fixStacktrace?: (err: Error) => void;
}

export async function createSsrApp(options: SsrAppOptions = {}): Promise<Express> {
  const rootDir = options.rootDir || process.cwd();
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // 1. Canonical 301 redirect
  app.use((req: Request, res: Response, next: NextFunction) => {
    const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase()
      .replace(/:\d+$/, '');
    if (REDIRECT_HOSTS.has(rawHost)) {
      res.redirect(301, `${SITE_URL}${req.originalUrl}`);
      return;
    }
    next();
  });

  // 2. Basic security headers (no X-Frame-Options so preview iframe works)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // 3. Optional dev/static middleware
  if (options.setupMiddleware) {
    options.setupMiddleware(app);
  }

  // 4. Preload production template, manifest CSS/modulepreload tags, and SSR bundle
  let prodTemplate = '';
  let prodAssets = '';
  let prodRender: ((data: InitialPageData, url?: string) => string) | null = null;

  if (!options.loadRenderer) {
    const templatePath = await resolveFirstExisting([
      path.resolve(rootDir, 'dist/server/template.html'),
      path.resolve(rootDir, 'dist/client/index.html'),
    ]);
    const entryPath = await resolveFirstExisting([
      path.resolve(rootDir, 'dist/server/entry-server.js'),
    ]);
    prodTemplate = await fs.readFile(templatePath, 'utf-8');

    // Read Vite manifest to guarantee CSS + modulepreload links are present in <head>
    const manifestCandidates = [
      path.resolve(rootDir, 'dist/server/manifest.json'),
      path.resolve(rootDir, 'dist/client/.vite/manifest.json'),
    ];
    for (const mp of manifestCandidates) {
      try {
        const raw = await fs.readFile(mp, 'utf-8');
        const manifest = JSON.parse(raw) as Record<string, ViteManifestEntry>;
        prodAssets = buildManifestAssetTags(manifest, prodTemplate);
        break;
      } catch {
        // try next
      }
    }

    const mod = (await import(pathToFileURL(entryPath).href)) as {
      render: (data: InitialPageData, url?: string) => string;
    };
    prodRender = mod.render;
  }

  async function sendSsrResponse(req: Request, res: Response, resolved: ResolvedPage): Promise<void> {
    let template = prodTemplate;
    let renderFn = prodRender;
    let assetTags = prodAssets;

    if (options.loadRenderer) {
      const loaded = await options.loadRenderer(req.originalUrl);
      template = loaded.template;
      renderFn = loaded.render;
      assetTags = loaded.extraAssets || '';
    }

    if (!renderFn) {
      throw new Error('SSR renderer not initialized');
    }

    const appHtml = renderFn(resolved.data, req.originalUrl);
    const headTags = renderHeadTags(resolved.data.seo);
    const stateScript = `<script>window.__INITIAL_DATA__=${safeJsonForScript(resolved.data)};</script>`;

    const html = template
      .replace('<!--app-head-->', headTags)
      .replace('<!--app-assets-->', assetTags)
      .replace('<!--app-html-->', appHtml)
      .replace('<!--app-state-->', stateScript);

    res.status(resolved.statusCode);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', resolved.cacheControl);
    res.send(html);
  }

  // 5. robots.txt
  app.get('/robots.txt', (_req: Request, res: Response) => {
    const body = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /tim-kiem',
      'Disallow: /api/',
      '',
      `Sitemap: ${SITE_URL}/sitemap.xml`,
      '',
    ].join('\n');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=3600');
    res.send(body);
  });

  // 6. Dynamic sitemap.xml (~250 newest movies + categories/countries/languages/static info; NO episodes)
  let sitemapCache: { xml: string; expiresAt: number } | null = null;
  app.get('/sitemap.xml', async (_req: Request, res: Response) => {
    if (sitemapCache && sitemapCache.expiresAt > Date.now()) {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
      res.send(sitemapCache.xml);
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const urls: { loc: string; lastmod?: string; changefreq: string; priority: string }[] = [
      { loc: `${SITE_URL}/`, lastmod: today, changefreq: 'hourly', priority: '1.0' },
      ...MOVIE_TYPES.map((t) => ({
        loc: `${SITE_URL}/danh-sach/${t.slug}`,
        lastmod: today,
        changefreq: 'daily',
        priority: '0.9',
      })),
      ...GENRES.map((g) => ({
        loc: `${SITE_URL}/the-loai/${g.slug}`,
        lastmod: today,
        changefreq: 'daily',
        priority: '0.8',
      })),
      ...COUNTRIES.map((c) => ({
        loc: `${SITE_URL}/quoc-gia/${c.slug}`,
        lastmod: today,
        changefreq: 'daily',
        priority: '0.8',
      })),
      ...LANGUAGES.map((l) => ({
        loc: `${SITE_URL}/ngon-ngu/${l.slug}`,
        lastmod: today,
        changefreq: 'daily',
        priority: '0.7',
      })),
      ...STATIC_PAGES.map((p) => ({
        loc: `${SITE_URL}/${p.slug}`,
        lastmod: today,
        changefreq: 'monthly',
        priority: '0.4',
      })),
    ];

    const movies = await getSitemapMovies();
    for (const m of movies) {
      urls.push({
        loc: `${SITE_URL}/phim/${encodeURIComponent(m.slug)}`,
        lastmod: m.lastmod || today,
        changefreq: 'weekly',
        priority: '0.7',
      });
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map((u) => {
        const lmTag = u.lastmod ? `<lastmod>${escapeXml(u.lastmod)}</lastmod>` : '';
        return `  <url><loc>${escapeXml(u.loc)}</loc>${lmTag}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`;
      }),
      '</urlset>',
    ].join('\n');

    if (movies.length > 0) {
      sitemapCache = { xml, expiresAt: Date.now() + 30 * 60 * 1000 };
    }
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
    res.send(xml);
  });

  // 7. Server-side search autocomplete proxy
  app.get('/api/search', async (req: Request, res: Response) => {
    const q = String(req.query.q ?? '').trim().slice(0, 100);
    if (q.length < 2) {
      res.json({ items: [] });
      return;
    }
    const result = await searchMovies(q, 1);
    const items = (result?.items || []).slice(0, 6).map((m) => ({
      slug: m.slug,
      name: m.name,
      original_name: m.original_name,
      thumb_url: m.thumb_url,
      poster_url: m.poster_url,
      current_episode: m.current_episode,
      quality: m.quality,
      time: m.time,
    }));
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.json({ items });
  });

  // 8. Client-side SPA route data proxy (browser NEVER calls phim.nguonc.com)
  app.get('/api/page', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rawPath = String(req.query.path ?? '').trim();
      if (
        !rawPath.startsWith('/') ||
        rawPath.startsWith('//') ||
        rawPath.startsWith('/api/') ||
        rawPath.length > 300
      ) {
        res.status(400).json({ error: 'Invalid path' });
        return;
      }
      const parsed = new URL(rawPath, SITE_URL);
      const resolved = await resolvePageData(parsed.pathname, parsed.searchParams);
      res.status(resolved.statusCode);
      res.setHeader('Cache-Control', resolved.cacheControl);
      res.json(resolved.data);
    } catch (err) {
      next(err);
    }
  });

  // 9. All SSR HTML routes (real HTTP 404 on unknown paths/slugs)
  app.use(async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.status(405).end();
        return;
      }
      const parsed = new URL(req.originalUrl, SITE_URL);
      const resolved = await resolvePageData(parsed.pathname, parsed.searchParams);
      await sendSsrResponse(req, res, resolved);
    } catch (err) {
      next(err);
    }
  });

  // 10. Error handler
  app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
    if (options.fixStacktrace) options.fixStacktrace(err);
    console.error('[SSR Error]', req.originalUrl, err.message);
    if (!res.headersSent) {
      res.status(500).setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(
        '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Lỗi hệ thống | Xóm Phim</title></head><body style="background:#050505;color:#fff;font-family:sans-serif;text-align:center;padding:60px"><h1>Hệ thống đang bận</h1><p>Vui lòng thử tải lại trang sau ít phút.</p><a href="/" style="color:#a855f7">Về trang chủ Xóm Phim</a></body></html>'
      );
    }
  });

  return app;
}
