import type { BreadcrumbItem, EpisodeItem, MovieDetail, SeoMeta } from '../types/movie.ts';
import {
  extractMovieMeta,
  FALLBACK_POSTER,
  isSafeHttpUrl,
  SITE_NAME,
  SITE_URL,
  stripHtml,
} from './nguonc.ts';

function truncateMeta(text: string, minLen = 140, maxLen = 155, fallback = ''): string {
  let clean = stripHtml(text);
  if (!clean) clean = stripHtml(fallback);
  if (clean.length > maxLen) {
    const slice = clean.slice(0, maxLen - 1);
    const lastSpace = slice.lastIndexOf(' ');
    clean = (lastSpace > 100 ? slice.slice(0, lastSpace) : slice).replace(/[.,;:!?-]+$/, '') + '…';
  }
  if (clean.length < minLen && fallback) {
    const combined = `${clean} ${stripHtml(fallback)}`.replace(/\s+/g, ' ').trim();
    if (combined.length > maxLen) {
      const slice = combined.slice(0, maxLen - 1);
      const lastSpace = slice.lastIndexOf(' ');
      return (lastSpace > 100 ? slice.slice(0, lastSpace) : slice).replace(/[.,;:!?-]+$/, '') + '…';
    }
    return combined;
  }
  return clean;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.href.startsWith('http') ? item.href : `${SITE_URL}${item.href}`,
    })),
  };
}

export function buildHomeSeo(): SeoMeta {
  const title = `${SITE_NAME} - Cả Xóm Cùng Xem Phim | Xem Phim HD Vietsub Miễn Phí`;
  const description =
    'Xóm Phim - Xem phim online HD Vietsub, Thuyết Minh miễn phí với kho phim bộ, phim lẻ, hoạt hình anime và TV Shows cập nhật nhanh mỗi ngày.';
  return {
    title,
    description,
    canonical: `${SITE_URL}/`,
    robots: 'index,follow',
    ogType: 'website',
    ogImage: FALLBACK_POSTER,
    ogImageAlt: 'Xóm Phim - Cả Xóm Cùng Xem Phim',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        alternateName: 'Xóm Phim Online',
        url: `${SITE_URL}/`,
        inLanguage: 'vi',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/tim-kiem?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildListSeo(params: {
  title: string;
  description: string;
  basePath: string;
  page: number;
  breadcrumbs: BreadcrumbItem[];
  ogImage?: string;
}): SeoMeta {
  const pageSuffix = params.page > 1 ? ` - Trang ${params.page}` : '';
  const canonicalPath = params.page > 1 ? `${params.basePath}?page=${params.page}` : params.basePath;
  return {
    title: `${params.title}${pageSuffix} | ${SITE_NAME}`,
    description: truncateMeta(
      params.description,
      120,
      155,
      `Tuyển tập phim hay chất lượng HD Vietsub, Thuyết Minh cập nhật liên tục tại ${SITE_NAME}.`
    ),
    canonical: `${SITE_URL}${canonicalPath}`,
    robots: 'index,follow',
    ogType: 'website',
    ogImage: isSafeHttpUrl(params.ogImage) || FALLBACK_POSTER,
    ogImageAlt: params.title,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: `${params.title}${pageSuffix}`,
        description: params.description,
        url: `${SITE_URL}${canonicalPath}`,
        inLanguage: 'vi',
      },
      buildBreadcrumbJsonLd(params.breadcrumbs),
    ],
  };
}

export function buildSearchSeo(query: string): SeoMeta {
  const title = query
    ? `Tìm kiếm "${query}" | ${SITE_NAME}`
    : `Tìm kiếm phim | ${SITE_NAME}`;
  return {
    title,
    description: `Tìm kiếm phim bộ, phim lẻ, hoạt hình anime và TV Shows theo tên phim hoặc diễn viên tại ${SITE_NAME}.`,
    canonical: `${SITE_URL}/tim-kiem`,
    robots: 'noindex,follow',
    ogType: 'website',
    ogImage: FALLBACK_POSTER,
    ogImageAlt: title,
    jsonLd: [],
  };
}

export function buildMovieDetailSeo(movie: MovieDetail, breadcrumbs: BreadcrumbItem[]): SeoMeta {
  const meta = extractMovieMeta(movie);
  const originalPart =
    movie.original_name && movie.original_name.trim() !== movie.name.trim()
      ? ` (${movie.original_name.trim()})`
      : '';
  const title = `${movie.name}${originalPart} - Xem phim HD Vietsub | ${SITE_NAME}`;

  const rawDesc = stripHtml(movie.description);
  const hasDescription = rawDesc.length > 0;
  const fallbackDesc = `Xem phim ${movie.name}${originalPart}${meta.year ? ` (${meta.year})` : ''} ${movie.quality || 'HD'} ${movie.language || 'Vietsub'} thuộc thể loại ${meta.genres.map((g) => g.name).join(', ') || 'phim hay'} miễn phí tại ${SITE_NAME}.`;
  const description = truncateMeta(rawDesc, 140, 155, fallbackDesc);

  const sameAs: string[] = [];
  const imdbUrl = isSafeHttpUrl(movie.imdb?.url);
  const tmdbUrl = isSafeHttpUrl(movie.tmdb?.url);
  if (imdbUrl) sameAs.push(imdbUrl);
  if (tmdbUrl) sameAs.push(tmdbUrl);

  const poster = isSafeHttpUrl(movie.poster_url_webp || movie.poster_url || movie.thumb_url) || FALLBACK_POSTER;

  const schemaObj: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': meta.isSeries ? 'TVSeries' : 'Movie',
    name: movie.name,
    url: `${SITE_URL}/phim/${movie.slug}`,
    image: poster,
    description: rawDesc || fallbackDesc,
    inLanguage: 'vi',
  };
  if (movie.original_name) schemaObj.alternateName = movie.original_name;
  if (meta.year) schemaObj.datePublished = meta.year;
  if (meta.genres.length > 0) schemaObj.genre = meta.genres.map((g) => g.name);
  if (meta.countries.length > 0) {
    schemaObj.countryOfOrigin = meta.countries.map((c) => ({ '@type': 'Country', name: c.name }));
  }
  if (movie.director) {
    schemaObj.director = movie.director.split(',').map((d) => ({
      '@type': 'Person',
      name: d.trim(),
    })).filter((d) => d.name);
  }
  if (movie.casts) {
    schemaObj.actor = movie.casts.split(',').slice(0, 12).map((a) => ({
      '@type': 'Person',
      name: a.trim(),
    })).filter((a) => a.name);
  }
  if (sameAs.length > 0) schemaObj.sameAs = sameAs;
  if (meta.isSeries && Number(movie.total_episodes) > 0) {
    schemaObj.numberOfEpisodes = Number(movie.total_episodes);
  }

  return {
    title,
    description,
    canonical: `${SITE_URL}/phim/${movie.slug}`,
    // Tránh nội dung mỏng: phim không có mô tả -> noindex,follow
    robots: hasDescription ? 'index,follow' : 'noindex,follow',
    ogType: meta.isSeries ? 'video.tv_show' : 'video.movie',
    ogImage: poster,
    ogImageAlt: `${movie.name}${originalPart}`,
    jsonLd: [schemaObj, buildBreadcrumbJsonLd(breadcrumbs)],
  };
}

export function buildWatchSeo(
  movie: MovieDetail,
  episode: EpisodeItem,
  breadcrumbs: BreadcrumbItem[]
): SeoMeta {
  const title = `${movie.name} - Tập ${episode.name} HD Vietsub | ${SITE_NAME}`;
  const description = truncateMeta(
    `Xem ${movie.name} tập ${episode.name} chất lượng ${movie.quality || 'HD'} ${movie.language || 'Vietsub'} tốc độ cao tại ${SITE_NAME}.`,
    120,
    155,
    stripHtml(movie.description)
  );
  const poster = isSafeHttpUrl(movie.poster_url_webp || movie.poster_url || movie.thumb_url) || FALLBACK_POSTER;
  return {
    title,
    description,
    canonical: `${SITE_URL}/phim/${movie.slug}/${episode.slug}`,
    // Trang tập phim luôn noindex,follow để tránh trùng lặp & nội dung mỏng
    robots: 'noindex,follow',
    ogType: 'video.movie',
    ogImage: poster,
    ogImageAlt: `${movie.name} - Tập ${episode.name}`,
    jsonLd: [buildBreadcrumbJsonLd(breadcrumbs)],
  };
}

export function buildStaticPageSeo(
  slug: string,
  pageTitle: string,
  description: string,
  breadcrumbs: BreadcrumbItem[]
): SeoMeta {
  return {
    title: `${pageTitle} | ${SITE_NAME}`,
    description: truncateMeta(description, 120, 155),
    canonical: `${SITE_URL}/${slug}`,
    robots: 'index,follow',
    ogType: 'website',
    ogImage: FALLBACK_POSTER,
    ogImageAlt: `${pageTitle} - ${SITE_NAME}`,
    jsonLd: [buildBreadcrumbJsonLd(breadcrumbs)],
  };
}

export function buildNotFoundSeo(): SeoMeta {
  return {
    title: `Không tìm thấy trang (404) | ${SITE_NAME}`,
    description: `Trang bạn tìm kiếm không tồn tại hoặc đã bị gỡ bỏ. Quay lại trang chủ ${SITE_NAME} để khám phá hàng ngàn bộ phim hay.`,
    canonical: `${SITE_URL}/404`,
    robots: 'noindex,follow',
    ogType: 'website',
    ogImage: FALLBACK_POSTER,
    ogImageAlt: '404 - Xóm Phim',
    jsonLd: [],
  };
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function renderHeadTags(seo: SeoMeta): string {
  const tags: string[] = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="vi_VN" />`,
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(seo.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />`,
  ];

  for (const obj of seo.jsonLd) {
    tags.push(`<script type="application/ld+json">${safeJsonForScript(obj)}</script>`);
  }

  return tags.join('\n    ');
}
