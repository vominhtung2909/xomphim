export interface ExternalRef {
  id?: string | number | null;
  type?: string | null;
  season?: number | null;
  url?: string | null;
}

export interface CategoryItem {
  id: string;
  name: string;
}

export interface CategoryGroup {
  group: {
    id: string;
    name: string;
  };
  list: CategoryItem[];
}

export interface MovieItem {
  id?: string;
  name: string;
  slug: string;
  original_name?: string;
  thumb_url: string;
  poster_url: string;
  thumb_url_webp?: string;
  poster_url_webp?: string;
  year?: string;
  created?: string;
  modified?: string;
  description?: string;
  total_episodes?: number | string;
  current_episode?: string;
  time?: string;
  quality?: string;
  language?: string;
  director?: string | null;
  casts?: string | null;
  tmdb?: ExternalRef | null;
  imdb?: ExternalRef | null;
  category?: Record<string, CategoryGroup>;
}

export interface EpisodeItem {
  name: string;
  slug: string;
  embed: string;
  m3u8?: string;
}

export interface EpisodeServer {
  server_name: string;
  items: EpisodeItem[];
}

export interface MovieDetail extends MovieItem {
  episodes: EpisodeServer[];
}

export interface PaginateInfo {
  current_page: number;
  total_page: number;
  total_items: number;
  items_per_page: number;
}

export interface ApiResponseList {
  status: string;
  paginate: PaginateInfo;
  cat?: {
    name: string;
    title: string;
    slug: string;
  };
  items: MovieItem[];
}

export interface ApiResponseDetail {
  status: string;
  movie: MovieDetail;
  msg?: string;
}

export interface WatchHistoryItem {
  slug: string;
  name: string;
  poster_url: string;
  thumb_url?: string;
  serverIndex: number;
  serverName: string;
  episodeIndex: number;
  episodeName: string;
  episodeSlug: string;
  timestamp: number;
  quality?: string;
  current_episode?: string;
}

export interface BookmarkItem {
  slug: string;
  name: string;
  poster_url: string;
  thumb_url?: string;
  original_name?: string;
  quality?: string;
  current_episode?: string;
  addedAt: number;
}

export interface CategoryOption {
  name: string;
  slug: string;
}

export interface BreadcrumbItem {
  name: string;
  href: string;
}

export interface SeoMeta {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  ogType: 'website' | 'video.movie' | 'video.tv_show';
  ogImage: string;
  ogImageAlt: string;
  jsonLd: Record<string, unknown>[];
}

export interface HomeRowData {
  title: string;
  subtitle: string;
  href: string;
  movies: MovieItem[];
}

export type StaticPageSlug =
  | 'gioi-thieu'
  | 'lien-he'
  | 'chinh-sach-bao-mat'
  | 'dieu-khoan'
  | 'dmca';

export type InitialPageData =
  | {
      route: 'home';
      seo: SeoMeta;
      heroMovies: MovieItem[];
      rows: HomeRowData[];
      apiError?: boolean;
    }
  | {
      route: 'list';
      seo: SeoMeta;
      listType: 'danh-sach' | 'the-loai' | 'quoc-gia' | 'nam' | 'ngon-ngu';
      slug: string;
      title: string;
      subtitle: string;
      basePath: string;
      breadcrumbs: BreadcrumbItem[];
      movies: MovieItem[];
      paginate: PaginateInfo;
      apiError?: boolean;
    }
  | {
      route: 'search';
      seo: SeoMeta;
      query: string;
      movies: MovieItem[];
      paginate: PaginateInfo;
      apiError?: boolean;
    }
  | {
      route: 'detail';
      seo: SeoMeta;
      movie: MovieDetail;
      introText: string;
      relatedMovies: MovieItem[];
      breadcrumbs: BreadcrumbItem[];
    }
  | {
      route: 'watch';
      seo: SeoMeta;
      movie: MovieDetail;
      introText: string;
      serverIndex: number;
      episodeIndex: number;
      episodeSlug: string;
      relatedMovies: MovieItem[];
      breadcrumbs: BreadcrumbItem[];
    }
  | {
      route: 'static';
      seo: SeoMeta;
      page: StaticPageSlug;
      breadcrumbs: BreadcrumbItem[];
    }
  | {
      route: 'not-found';
      seo: SeoMeta;
      path: string;
      reason?: string;
    };
