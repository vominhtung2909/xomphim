import type {
  ApiResponseDetail,
  ApiResponseList,
  CategoryGroup,
  CategoryOption,
  EpisodeItem,
  EpisodeServer,
  ExternalRef,
  MovieDetail,
  MovieItem,
} from '../types/movie.ts';

export const SITE_URL = 'https://xomphim.top';
export const SITE_NAME = 'Xóm Phim';
export const CONTACT_EMAIL = 'contact@xomphim.top';
export const TELEGRAM_URL = 'https://t.me/+NikcMc8yA4JlM2Y1';
const API_BASE_URL = (
  process.env.NGUONC_API_BASE_URL ||
  'https://xomphim-nguonc-proxy.xom-phim.workers.dev'
).replace(/\/+$/, '');


// Cache TTLs (ISR-style server-side caching)
const LIST_CACHE_TTL_MS = 30 * 60 * 1000; // 30 phút cho trang chủ & danh sách
const DETAIL_CACHE_TTL_MS = 60 * 60 * 1000; // 1 giờ cho chi tiết phim
const SITEMAP_CACHE_TTL_MS = 30 * 60 * 1000; // 30 phút cho sitemap
const REQUEST_TIMEOUT_MS = 10_000; // 10 giây timeout
const MAX_CACHE_ENTRIES = 800;
export const LIST_PAGE_SIZE = 30;

export const MOVIE_TYPES: CategoryOption[] = [
  { name: 'Phim Mới Cập Nhật', slug: 'phim-moi-cap-nhat' },
  { name: 'Phim Bộ', slug: 'phim-bo' },
  { name: 'Phim Lẻ', slug: 'phim-le' },
  { name: 'Hoạt Hình & Anime', slug: 'hoat-hinh' },
  { name: 'TV Shows', slug: 'tv-shows' },
];

export const GENRES: CategoryOption[] = [
  { name: 'Hành Động', slug: 'hanh-dong' },
  { name: 'Tình Cảm', slug: 'tinh-cam' },
  { name: 'Cổ Trang', slug: 'co-trang' },
  { name: 'Tâm Lý', slug: 'tam-ly' },
  { name: 'Hài Hước', slug: 'hai-huoc' },
  { name: 'Võ Thuật', slug: 'vo-thuat' },
  { name: 'Viễn Tưởng', slug: 'vien-tuong' },
  { name: 'Phiêu Lưu', slug: 'phieu-luu' },
  { name: 'Kinh Dị', slug: 'kinh-di' },
  { name: 'Khoa Học', slug: 'khoa-hoc' },
  { name: 'Thần Thoại', slug: 'than-thoai' },
  { name: 'Chính Kịch', slug: 'chinh-kich' },
  { name: 'Bí Ẩn', slug: 'bi-an' },
  { name: 'Học Đường', slug: 'hoc-duong' },
  { name: 'Âm Nhạc', slug: 'am-nhac' },
  { name: 'Gia Đình', slug: 'gia-dinh' },
  { name: 'Tài Liệu', slug: 'tai-lieu' },
  { name: 'Chiến Tranh', slug: 'chien-tranh' },
  { name: 'Thể Thao', slug: 'the-thao' },
  { name: 'Kinh Điển', slug: 'kinh-dien' },
];

export const COUNTRIES: CategoryOption[] = [
  { name: 'Trung Quốc', slug: 'trung-quoc' },
  { name: 'Hàn Quốc', slug: 'han-quoc' },
  { name: 'Nhật Bản', slug: 'nhat-ban' },
  { name: 'Âu Mỹ', slug: 'au-my' },
  { name: 'Thái Lan', slug: 'thai-lan' },
  { name: 'Việt Nam', slug: 'viet-nam' },
  { name: 'Đài Loan', slug: 'dai-loan' },
  { name: 'Hồng Kông', slug: 'hong-kong' },
  { name: 'Ấn Độ', slug: 'an-do' },
];

export const LANGUAGES: CategoryOption[] = [
  { name: 'Vietsub', slug: 'vietsub' },
  { name: 'Thuyết Minh', slug: 'thuyet-minh' },
  { name: 'Lồng Tiếng', slug: 'long-tieng' },
];

export const YEARS: string[] = [
  '2026', '2025', '2024', '2023', '2022', '2021', '2020',
  '2019', '2018', '2017', '2016', '2015', '2014', '2013', '2012', '2011', '2010',
];

export const STATIC_PAGES = [
  { slug: 'gioi-thieu', title: 'Giới thiệu' },
  { slug: 'lien-he', title: 'Liên hệ' },
  { slug: 'chinh-sach-bao-mat', title: 'Chính sách bảo mật' },
  { slug: 'dieu-khoan', title: 'Điều khoản sử dụng' },
  { slug: 'dmca', title: 'Báo cáo bản quyền (DMCA)' },
] as const;

export const FALLBACK_POSTER =
  'https://placehold.co/300x450/181818/e2e8f0?text=X%C3%B3m+Phim';

export function isSafeHttpUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function stripHtml(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugifyVi(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function findGenreSlug(genreName: string): string {
  const clean = genreName.trim().toLowerCase();
  const found = GENRES.find((g) => g.name.toLowerCase() === clean);
  if (found) return found.slug;
  if (clean.includes('hài')) return 'hai-huoc';
  if (clean.includes('hành động')) return 'hanh-dong';
  if (clean.includes('tình cảm') || clean.includes('lãng mạn')) return 'tinh-cam';
  if (clean.includes('cổ trang')) return 'co-trang';
  if (clean.includes('tâm lý')) return 'tam-ly';
  if (clean.includes('võ thuật')) return 'vo-thuat';
  if (clean.includes('viễn tưởng')) return 'vien-tuong';
  if (clean.includes('phiêu lưu')) return 'phieu-luu';
  if (clean.includes('kinh dị')) return 'kinh-di';
  if (clean.includes('khoa học')) return 'khoa-hoc';
  if (clean.includes('thần thoại')) return 'than-thoai';
  if (clean.includes('chính kịch')) return 'chinh-kich';
  if (clean.includes('bí ẩn')) return 'bi-an';
  if (clean.includes('học đường')) return 'hoc-duong';
  if (clean.includes('âm nhạc')) return 'am-nhac';
  if (clean.includes('gia đình')) return 'gia-dinh';
  if (clean.includes('tài liệu')) return 'tai-lieu';
  if (clean.includes('chiến tranh')) return 'chien-tranh';
  if (clean.includes('thể thao')) return 'the-thao';
  if (clean.includes('kinh điển')) return 'kinh-dien';
  if (clean.includes('hoạt hình') || clean.includes('anime')) return 'hoat-hinh';
  return slugifyVi(genreName);
}

export function findCountrySlug(countryName: string): string {
  const clean = countryName.trim().toLowerCase();
  const found = COUNTRIES.find((c) => c.name.toLowerCase() === clean);
  if (found) return found.slug;
  if (clean.includes('hàn') || clean.includes('korea')) return 'han-quoc';
  if (clean.includes('trung') || clean.includes('china')) return 'trung-quoc';
  if (clean.includes('nhật') || clean.includes('japan')) return 'nhat-ban';
  if (clean.includes('âu') || clean.includes('mỹ') || clean.includes('us') || clean.includes('america') || clean.includes('anh')) return 'au-my';
  if (clean.includes('thái') || clean.includes('thai')) return 'thai-lan';
  if (clean.includes('việt') || clean.includes('vietnam')) return 'viet-nam';
  if (clean.includes('đài') || clean.includes('taiwan')) return 'dai-loan';
  if (clean.includes('hồng') || clean.includes('hong kong')) return 'hong-kong';
  if (clean.includes('ấn') || clean.includes('india')) return 'an-do';
  return slugifyVi(countryName);
}

export function findLanguageSlug(languageName: string): string {
  const clean = languageName.trim().toLowerCase();
  if (clean.includes('lồng tiếng')) return 'long-tieng';
  if (clean.includes('thuyết minh')) return 'thuyet-minh';
  return 'vietsub';
}

export function extractMovieMeta(movie: MovieItem | MovieDetail): {
  classificationName: string;
  classificationSlug: string;
  genres: CategoryOption[];
  countries: CategoryOption[];
  year: string;
  statusDisplay: string;
  isSeries: boolean;
} {
  const genreNames: string[] = [];
  const countryNames: string[] = [];
  let formatType = '';
  let statusName = '';
  let catYear = '';

  if (movie.category && typeof movie.category === 'object') {
    for (const group of Object.values(movie.category as Record<string, CategoryGroup>)) {
      const gName = (group?.group?.name || '').toLowerCase();
      if (!Array.isArray(group?.list)) continue;
      for (const item of group.list) {
        if (!item?.name) continue;
        if (gName.includes('quốc gia')) {
          if (!countryNames.includes(item.name)) countryNames.push(item.name);
        } else if (gName.includes('năm')) {
          catYear = String(item.name).trim();
        } else if (gName.includes('định dạng')) {
          formatType = item.name;
        } else if (gName.includes('tình trạng')) {
          statusName = item.name;
        } else if (gName.includes('thể loại')) {
          if (!genreNames.includes(item.name)) genreNames.push(item.name);
        }
      }
    }
  }

  const allMeta = [
    formatType,
    ...genreNames,
    movie.name || '',
    movie.original_name || '',
    movie.slug || '',
  ].map((s) => s.toLowerCase());

  let classificationName = 'Phim Bộ';
  let classificationSlug = 'phim-bo';

  const isAnime =
    formatType.toLowerCase().includes('hoạt hình') ||
    genreNames.some((g) => g.toLowerCase().includes('hoạt hình') || g.toLowerCase().includes('anime'));
  const isTvShow =
    formatType.toLowerCase().includes('tv') ||
    formatType.toLowerCase().includes('show') ||
    allMeta.some((s) => s.includes('tv show') || s.includes('tv-shows') || s.includes('gameshow'));

  if (isAnime) {
    classificationName = 'Hoạt Hình & Anime';
    classificationSlug = 'hoat-hinh';
  } else if (isTvShow) {
    classificationName = 'TV Shows';
    classificationSlug = 'tv-shows';
  } else {
    const isSingle =
      formatType.toLowerCase().includes('lẻ') ||
      (movie.tmdb?.type === 'movie') ||
      (Number(movie.total_episodes) === 1 && !(movie.current_episode || '').toLowerCase().includes('tập'));
    const isMultiEp =
      formatType.toLowerCase().includes('bộ') ||
      movie.tmdb?.type === 'tv' ||
      (Number(movie.total_episodes) > 1) ||
      Boolean(
        movie.current_episode &&
          (movie.current_episode.toLowerCase().includes('tập') ||
            movie.current_episode.includes('/'))
      );

    if (isSingle && !isMultiEp) {
      classificationName = 'Phim Lẻ';
      classificationSlug = 'phim-le';
    } else if (isMultiEp) {
      classificationName = 'Phim Bộ';
      classificationSlug = 'phim-bo';
    } else if (Number(movie.total_episodes) === 1) {
      classificationName = 'Phim Lẻ';
      classificationSlug = 'phim-le';
    }
  }

  const currentEpRaw = (movie.current_episode || '').trim();
  const currentEpLower = currentEpRaw.toLowerCase();
  const statusLower = statusName.toLowerCase();
  const slashMatch = currentEpRaw.match(/(\d+)\s*\/\s*(\d+)/);

  const isEnded =
    currentEpLower.includes('full') ||
    currentEpLower.includes('hoàn tất') ||
    currentEpLower.includes('hoàn thành') ||
    currentEpLower.includes('trọn bộ') ||
    statusLower.includes('hoàn tất') ||
    statusLower.includes('hoàn thành') ||
    Boolean(slashMatch && slashMatch[1] === slashMatch[2]);

  let statusDisplay = 'Đang cập nhật';
  if (isEnded) {
    statusDisplay = classificationSlug === 'phim-le' ? 'Full HD' : 'Hoàn thành';
  } else if (currentEpRaw) {
    statusDisplay = /^\d+$/.test(currentEpRaw) ? `Tập ${currentEpRaw}` : currentEpRaw;
  } else if (movie.total_episodes) {
    statusDisplay = `Tập ${movie.total_episodes}`;
  }

  const genres: CategoryOption[] = genreNames.map((name) => ({
    name,
    slug: findGenreSlug(name),
  }));

  const countries: CategoryOption[] = countryNames.map((name) => ({
    name,
    slug: findCountrySlug(name),
  }));

  const year = String(movie.year || catYear || '').trim();
  const isSeries = classificationSlug !== 'phim-le';

  return {
    classificationName,
    classificationSlug,
    genres,
    countries,
    year,
    statusDisplay,
    isSeries,
  };
}

function hashSlug(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Generates a natural, non-repetitive Vietnamese introduction block (>= 150 words)
 * prioritizing the API description and weaving verified metadata uniquely per slug.
 */
export function generateUniqueIntro(movie: MovieDetail): string {
  const cleanDesc = stripHtml(movie.description);
  const meta = extractMovieMeta(movie);
  const h = hashSlug(movie.slug || movie.name);

  const titlePart = movie.original_name && movie.original_name !== movie.name
    ? `${movie.name} (${movie.original_name})`
    : movie.name;
  const genreText = meta.genres.length > 0 ? meta.genres.map((g) => g.name).join(', ') : 'giải trí tổng hợp';
  const countryText = meta.countries.length > 0 ? meta.countries.map((c) => c.name).join(', ') : 'quốc tế';
  const yearText = meta.year ? `năm ${meta.year}` : 'gần đây';
  const qualityText = movie.quality || 'HD';
  const langText = movie.language || 'Vietsub';
  const runtimeText = movie.time || 'thời lượng tiêu chuẩn';
  const totalEps = Number(movie.total_episodes) > 0 ? `${movie.total_episodes} tập` : '';

  const openings = [
    `Thuộc dòng ${meta.classificationName.toLowerCase()} ${countryText} phát hành ${yearText}, ${titlePart} mang đến hành trình thuộc thể loại ${genreText} đầy cuốn hút.`,
    `${titlePart} là tựa ${meta.classificationName.toLowerCase()} đến từ ${countryText} ra mắt vào ${yearText}, ghi dấu ấn nhờ màu sắc ${genreText} rõ nét.`,
    `Nếu bạn đang tìm một tác phẩm ${genreText} nổi bật của điện ảnh ${countryText} (${yearText}), ${titlePart} chắc chắn là lựa chọn đáng cân nhắc trong danh sách xem tối nay.`,
    `Ra mắt khán giả vào ${yearText}, bộ ${meta.classificationName.toLowerCase()} ${titlePart} do ê-kíp ${countryText} thực hiện khai thác câu chuyện đậm chất ${genreText}.`,
  ];

  const castDirectorLines = [
    movie.director && movie.casts
      ? `Dưới sự chỉ đạo của đạo diễn ${movie.director}, phim quy tụ dàn diễn viên ${movie.casts}, tạo nên nhịp diễn tự nhiên và chiều sâu cho từng tuyến nhân vật.`
      : movie.casts
        ? `Tác phẩm có sự góp mặt của các gương mặt như ${movie.casts}, mang lại sắc thái riêng biệt qua từng phân đoạn quan trọng.`
        : movie.director
          ? `Đạo diễn ${movie.director} trực tiếp cầm trịch phần hình ảnh và tiết tấu kể chuyện xuyên suốt bộ phim.`
          : `Nhịp phim được xây dựng chặt chẽ, chú trọng phát triển tâm lý nhân vật và bối cảnh phù hợp với tinh thần ${genreText}.`,
    movie.director && movie.casts
      ? `Sản xuất dưới bàn tay dàn dựng của ${movie.director} cùng sự thể hiện của ${movie.casts}, ${movie.name} giữ được sức hút ổn định từ những phút mở đầu đến cao trào.`
      : movie.casts
        ? `Sự kết hợp của ${movie.casts} giúp từng tình tiết trong ${movie.name} trở nên sống động và dễ chạm đến cảm xúc người xem.`
        : movie.director
          ? `Phong cách dàn dựng đặc trưng của ${movie.director} mang đến trải nghiệm thị giác hài hòa cho ${movie.name}.`
          : `Mỗi khung hình của ${movie.name} đều được chăm chút cẩn thận để làm nổi bật bầu không khí ${genreText} đặc trưng.`,
  ];

  const techLines = [
    `Phiên bản đang có mặt tại Xóm Phim sở hữu chuẩn hình ảnh ${qualityText} cùng bản ${langText}, trạng thái hiện tại là ${meta.statusDisplay}${totalEps ? ` (dự kiến ${totalEps})` : ''} với ${runtimeText}.`,
    `Trên Xóm Phim, người xem có thể theo dõi trọn vẹn các tập với độ phân giải ${qualityText}, phụ đề/âm thanh ${langText} rõ ràng; thời lượng mỗi phần khoảng ${runtimeText} và tình trạng cập nhật: ${meta.statusDisplay}.`,
    `Bản phát sóng ${langText} chất lượng ${qualityText} giúp khán giả thưởng thức mượt mà trên cả điện thoại, máy tính bảng lẫn màn hình lớn (${runtimeText}${totalEps ? `, tổng ${totalEps}` : ''}, trạng thái ${meta.statusDisplay}).`,
  ];

  const closingLines = [
    `Hãy lưu lại ${movie.name} vào mục yêu thích để theo dõi khi có tập mới và khám phá thêm nhiều phim ${genreText} cùng chủ đề ở ngay phía dưới trang.`,
    `Đừng quên đánh dấu trang và ghé mục phim cùng thể loại để tìm thêm những tác phẩm ${countryText} đặc sắc tương tự ${movie.name}.`,
    `Chúc bạn có những giờ phút thư giãn trọn vẹn cùng ${movie.name} tại Xóm Phim, nơi tổng hợp phim ${countryText} cập nhật nhanh mỗi ngày.`,
  ];

  const parts: string[] = [];
  if (cleanDesc) {
    parts.push(cleanDesc);
  }
  parts.push(openings[h % openings.length]);
  if (countWords(parts.join(' ')) < 120) {
    parts.push(castDirectorLines[(h >> 2) % castDirectorLines.length]);
  }
  if (countWords(parts.join(' ')) < 150) {
    parts.push(techLines[(h >> 4) % techLines.length]);
  }
  if (countWords(parts.join(' ')) < 155) {
    parts.push(closingLines[(h >> 6) % closingLines.length]);
  }
  if (countWords(parts.join(' ')) < 150) {
    parts.push(
      `Từ góc độ người yêu điện ảnh ${countryText}, điểm cộng dễ nhận thấy của ${movie.name} nằm ở cách sắp xếp tình tiết hợp lý, kết hợp hài hòa giữa yếu tố ${genreText} và nhịp điệu ${meta.classificationName.toLowerCase()} hiện đại.`
    );
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

// =========================================================================
// NORMALIZATION
// =========================================================================

function normalizeExternalRef(ref: unknown): ExternalRef | null {
  if (!ref || typeof ref !== 'object') return null;
  const r = ref as Record<string, unknown>;
  const safeUrl = isSafeHttpUrl(typeof r.url === 'string' ? r.url : '');
  if (!safeUrl && !r.id) return null;
  return {
    id: (typeof r.id === 'string' || typeof r.id === 'number') ? r.id : null,
    type: typeof r.type === 'string' ? r.type : null,
    season: typeof r.season === 'number' ? r.season : null,
    url: safeUrl || null,
  };
}

function normalizeMovie(raw: Record<string, unknown>): MovieItem | null {
  const slug = typeof raw.slug === 'string' ? raw.slug.trim() : '';
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!slug || !name) return null;

  const thumbRaw = isSafeHttpUrl(raw.thumb_url as string);
  const posterRaw = isSafeHttpUrl(raw.poster_url as string);
  const thumbWebp = isSafeHttpUrl(raw.thumb_url_webp as string);
  const posterWebp = isSafeHttpUrl(raw.poster_url_webp as string);

  // Prefer lightweight WebP from NguonC when available for better LCP
  const normalizedThumb = thumbWebp || thumbRaw || posterWebp || posterRaw || FALLBACK_POSTER;
  const normalizedPoster = posterWebp || posterRaw || thumbWebp || thumbRaw || FALLBACK_POSTER;

  const originalName =
    typeof raw.original_name === 'string' && raw.original_name.trim()
      ? raw.original_name.trim()
      : undefined;

  const yearVal =
    typeof raw.year === 'string' || typeof raw.year === 'number'
      ? String(raw.year).trim()
      : undefined;

  return {
    id: typeof raw.id === 'string' ? raw.id : undefined,
    name,
    slug,
    original_name: originalName,
    thumb_url: normalizedThumb,
    poster_url: normalizedPoster,
    thumb_url_webp: thumbWebp || undefined,
    poster_url_webp: posterWebp || undefined,
    year: yearVal && /^\d{4}$/.test(yearVal) ? yearVal : undefined,
    created: typeof raw.created === 'string' ? raw.created : undefined,
    modified: typeof raw.modified === 'string' ? raw.modified : undefined,
    description: typeof raw.description === 'string' ? stripHtml(raw.description) : '',
    total_episodes:
      typeof raw.total_episodes === 'number' || typeof raw.total_episodes === 'string'
        ? raw.total_episodes
        : undefined,
    current_episode: typeof raw.current_episode === 'string' ? raw.current_episode.trim() : undefined,
    time: typeof raw.time === 'string' ? raw.time.trim() : undefined,
    quality: typeof raw.quality === 'string' ? raw.quality.trim() : 'HD',
    language: typeof raw.language === 'string' ? raw.language.trim() : 'Vietsub',
    director: typeof raw.director === 'string' && raw.director.trim() ? raw.director.trim() : null,
    casts: typeof raw.casts === 'string' && raw.casts.trim() ? raw.casts.trim() : null,
    tmdb: normalizeExternalRef(raw.tmdb),
    imdb: normalizeExternalRef(raw.imdb),
    category: (raw.category && typeof raw.category === 'object')
      ? (raw.category as Record<string, CategoryGroup>)
      : undefined,
  };
}

function normalizeEpisodes(rawEpisodes: unknown): EpisodeServer[] {
  if (!Array.isArray(rawEpisodes)) return [];
  const servers: EpisodeServer[] = [];
  for (const srv of rawEpisodes) {
    if (!srv || typeof srv !== 'object') continue;
    const s = srv as Record<string, unknown>;
    const serverName = typeof s.server_name === 'string' ? s.server_name.trim() : 'Server #1';
    const rawItems = Array.isArray(s.items) ? s.items : [];
    const items: EpisodeItem[] = [];
    for (const ep of rawItems) {
      if (!ep || typeof ep !== 'object') continue;
      const e = ep as Record<string, unknown>;
      const epSlug = typeof e.slug === 'string' ? e.slug.trim() : '';
      const epName = typeof e.name === 'string' ? e.name.trim() : epSlug;
      const embedUrl = isSafeHttpUrl(typeof e.embed === 'string' ? e.embed : '');
      if (!epSlug || !embedUrl) continue;
      items.push({
        name: epName,
        slug: epSlug,
        embed: embedUrl,
        m3u8: isSafeHttpUrl(typeof e.m3u8 === 'string' ? e.m3u8 : '') || undefined,
      });
    }
    if (items.length > 0) {
      servers.push({ server_name: serverName, items });
    }
  }
  return servers;
}

function normalizeMovieDetail(raw: Record<string, unknown>): MovieDetail | null {
  const base = normalizeMovie(raw);
  if (!base) return null;
  return {
    ...base,
    episodes: normalizeEpisodes(raw.episodes),
  };
}

// =========================================================================
// SERVER-SIDE CACHE & FETCH (10s timeout, ISR TTL, graceful null on errors)
// =========================================================================

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

const serverCache = new Map<string, CacheEntry>();
const inFlightCache = new Map<string, Promise<unknown>>();

function setCache(key: string, data: unknown, ttlMs: number): void {
  if (serverCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = serverCache.keys().next().value;
    if (firstKey) serverCache.delete(firstKey);
  }
  serverCache.set(key, { data, expiresAt: Date.now() + ttlMs });
}

async function fetchNguonc<T>(pathClean: string, ttlMs: number): Promise<T | null> {
  const clean = pathClean.startsWith('/') ? pathClean.slice(1) : pathClean;
  const cached = serverCache.get(clean);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as T;
  }

  const existing = inFlightCache.get(clean);
  if (existing) {
    return existing as Promise<T | null>;
  }

  const task = (async (): Promise<T | null> => {
    const url = `${API_BASE_URL}/${clean}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json, text/plain, */*',
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Referer: 'https://phim.nguonc.com/',
        },
      });
      clearTimeout(timeout);

      if (res.status === 404 || res.status === 422) {
        return null;
      }

      if (res.status === 429 || !res.ok) {
        console.error(`[NguonC] HTTP ${res.status} for ${url}`);
        if (cached) return cached.data as T;
        return null;
      }

      const json = await res.json();
      if (!json || typeof json !== 'object') {
        console.error(`[NguonC] Invalid JSON for ${url}`);
        return cached ? (cached.data as T) : null;
      }

      setCache(clean, json, ttlMs);
      return json as T;
    } catch (err) {
      clearTimeout(timeout);
      console.error(`[NguonC] Fetch error for ${url}:`, err);
      if (cached) return cached.data as T;
      return null;
    } finally {
      inFlightCache.delete(clean);
    }
  })();

  inFlightCache.set(clean, task);
  return task;
}

  const url = `${API_BASE_URL}/${clean}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Referer: 'https://phim.nguonc.com/',
      },
    });
    clearTimeout(timeout);

    if (res.status === 404 || res.status === 422) {
      return null;
    }

    if (res.status === 429 || !res.ok) {
      console.error(`[NguonC] HTTP ${res.status} for ${url}`);
      if (cached) return cached.data as T;
      return null;
    }

    const json = await res.json();
    if (!json || typeof json !== 'object') {
      console.error(`[NguonC] Invalid JSON for ${url}`);
      return cached ? (cached.data as T) : null;
    }

    setCache(clean, json, ttlMs);
    return json as T;
  } catch (err) {
    clearTimeout(timeout);
    console.error(`[NguonC] Fetch error for ${url}:`, err);
    if (cached) return cached.data as T;
    return null;
  }
}

function normalizeListResponse(raw: Record<string, unknown> | null, fallbackPage: number): ApiResponseList | null {
  if (!raw || raw.status !== 'success') return null;
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items: MovieItem[] = [];
  const seen = new Set<string>();
  for (const item of rawItems) {
    if (!item || typeof item !== 'object') continue;
    const norm = normalizeMovie(item as Record<string, unknown>);
    if (norm && !seen.has(norm.slug)) {
      seen.add(norm.slug);
      items.push(norm);
    }
  }

  const p = (raw.paginate && typeof raw.paginate === 'object')
    ? (raw.paginate as Record<string, unknown>)
    : {};
  const paginate = {
    current_page: Math.max(1, Number(p.current_page) || fallbackPage),
    total_page: Math.max(1, Number(p.total_page) || 1),
    total_items: Math.max(items.length, Number(p.total_items) || items.length),
    items_per_page: Math.max(1, Number(p.items_per_page) || 10),
  };

  const cat = (raw.cat && typeof raw.cat === 'object')
    ? (raw.cat as { name: string; title: string; slug: string })
    : undefined;

  return {
    status: 'success',
    paginate,
    cat,
    items,
  };
}

function clampPage(page: number): number {
  if (!Number.isFinite(page) || page < 1) return 1;
  return Math.min(5000, Math.floor(page));
}

function isSafeSlug(slug: string): boolean {
  return /^[a-zA-Z0-9-]+$/.test(slug);
}

// =========================================================================
// PUBLIC SERVER API FUNCTIONS
// =========================================================================

export async function getNewMovies(page = 1): Promise<ApiResponseList | null> {
  const safePage = clampPage(page);
  const raw = await fetchNguonc<Record<string, unknown>>(
    `films/phim-moi-cap-nhat?page=${safePage}`,
    LIST_CACHE_TTL_MS
  );
  return normalizeListResponse(raw, safePage);
}

export async function getMoviesByType(typeSlug: string, page = 1): Promise<ApiResponseList | null> {
  if (!isSafeSlug(typeSlug)) return null;
  if (typeSlug === 'phim-moi-cap-nhat') return getNewMovies(page);
  const safePage = clampPage(page);
  const raw = await fetchNguonc<Record<string, unknown>>(
    `films/danh-sach/${encodeURIComponent(typeSlug)}?page=${safePage}`,
    LIST_CACHE_TTL_MS
  );
  return normalizeListResponse(raw, safePage);
}

export async function getMoviesByGenre(genreSlug: string, page = 1): Promise<ApiResponseList | null> {
  if (!isSafeSlug(genreSlug)) return null;
  const safePage = clampPage(page);
  const raw = await fetchNguonc<Record<string, unknown>>(
    `films/the-loai/${encodeURIComponent(genreSlug)}?page=${safePage}`,
    LIST_CACHE_TTL_MS
  );
  return normalizeListResponse(raw, safePage);
}

export async function getMoviesByCountry(countrySlug: string, page = 1): Promise<ApiResponseList | null> {
  if (!isSafeSlug(countrySlug)) return null;
  const safePage = clampPage(page);
  const raw = await fetchNguonc<Record<string, unknown>>(
    `films/quoc-gia/${encodeURIComponent(countrySlug)}?page=${safePage}`,
    LIST_CACHE_TTL_MS
  );
  return normalizeListResponse(raw, safePage);
}

export async function getMoviesByYear(year: string, page = 1): Promise<ApiResponseList | null> {
  if (!/^\d{4}$/.test(year)) return null;
  const safePage = clampPage(page);
  const raw = await fetchNguonc<Record<string, unknown>>(
    `films/nam-phat-hanh/${encodeURIComponent(year)}?page=${safePage}`,
    LIST_CACHE_TTL_MS
  );
  return normalizeListResponse(raw, safePage);
}

export async function getMoviesByLanguage(langSlug: string, page = 1): Promise<ApiResponseList | null> {
  if (!isSafeSlug(langSlug)) return null;
  const safePage = clampPage(page);
  const raw = await fetchNguonc<Record<string, unknown>>(
    `films/ngon-ngu/${encodeURIComponent(langSlug)}?page=${safePage}`,
    LIST_CACHE_TTL_MS
  );
  return normalizeListResponse(raw, safePage);
}

export async function searchMovies(keyword: string, page = 1): Promise<ApiResponseList | null> {
  const clean = keyword.trim().slice(0, 120);
  if (!clean) return null;
  const safePage = clampPage(page);
  const raw = await fetchNguonc<Record<string, unknown>>(
    `films/search?keyword=${encodeURIComponent(clean)}&page=${safePage}`,
    LIST_CACHE_TTL_MS
  );
  return normalizeListResponse(raw, safePage);
}

export async function getMovieDetail(slug: string): Promise<MovieDetail | null> {
  if (!isSafeSlug(slug)) return null;
  const raw = await fetchNguonc<ApiResponseDetail>(
    `film/${encodeURIComponent(slug)}`,
    DETAIL_CACHE_TTL_MS
  );
  if (!raw || raw.status !== 'success' || !raw.movie || typeof raw.movie !== 'object') {
    return null;
  }
  return normalizeMovieDetail(raw.movie as unknown as Record<string, unknown>);
}

/**
 * Fetches ~20 items per row (2 API pages) cleanly for home sliders.
 */
export async function getMoviesForRow(typeSlug: string, pages = 2): Promise<MovieItem[]> {
  const first = await getMoviesByType(typeSlug, 1);
  if (!first || first.items.length === 0) return [];
  const merged: MovieItem[] = [...first.items];
  const seen = new Set(merged.map((m) => m.slug));

  const maxPage = Math.min(pages, first.paginate.total_page);
  if (maxPage > 1) {
    const rest = await Promise.all(
      Array.from({ length: maxPage - 1 }, (_, i) => getMoviesByType(typeSlug, i + 2))
    );
    for (const r of rest) {
      if (!r) continue;
      for (const m of r.items) {
        if (!seen.has(m.slug)) {
          seen.add(m.slug);
          merged.push(m);
        }
      }
    }
  }
  return merged;
}

/**
 * Aggregates multiple NguonC API pages (default 10 items/page) to serve `perPage` items (default 30)
 * per display page while keeping accurate pagination metadata and avoiding wasted requests.
 */
export async function fetchMoviesPage(
  fetcher: (apiPage: number) => Promise<ApiResponseList | null>,
  displayPage = 1,
  perPage = LIST_PAGE_SIZE
): Promise<ApiResponseList | null> {
  const safeDisplayPage = clampPage(displayPage);
  const apiPerPage = 10;
  const pagesPerBatch = Math.max(1, Math.ceil(perPage / apiPerPage));
  const startApiPage = (safeDisplayPage - 1) * pagesPerBatch + 1;

  const first = await fetcher(startApiPage);
  if (!first) return null;

  const totalItems = Math.max(0, first.paginate.total_items || 0);
  const apiTotalPages = Math.max(1, first.paginate.total_page || 1);
  const displayTotalPages = Math.max(1, Math.ceil(totalItems / perPage));

  if (first.items.length === 0 || startApiPage > apiTotalPages) {
    return {
      status: 'success',
      cat: first.cat,
      items: [],
      paginate: {
        current_page: safeDisplayPage,
        total_page: displayTotalPages,
        total_items: totalItems,
        items_per_page: perPage,
      },
    };
  }

  const remainingPages: number[] = [];
  for (let i = 1; i < pagesPerBatch; i++) {
    const nextApiPage = startApiPage + i;
    if (nextApiPage <= apiTotalPages) {
      remainingPages.push(nextApiPage);
    }
  }

  const merged: MovieItem[] = [...first.items];
  const seen = new Set(merged.map((m) => m.slug));

  if (remainingPages.length > 0) {
    const rest = await Promise.all(remainingPages.map((p) => fetcher(p)));
    for (const res of rest) {
      if (!res) continue;
      for (const item of res.items) {
        if (!seen.has(item.slug)) {
          seen.add(item.slug);
          merged.push(item);
        }
      }
    }
  }

  const items = merged.slice(0, perPage);
  return {
    status: 'success',
    cat: first.cat,
    items,
    paginate: {
      current_page: safeDisplayPage,
      total_page: displayTotalPages,
      total_items: Math.max(totalItems, items.length),
      items_per_page: perPage,
    },
  };
}

/**
 * Fetches 6-12 related movies matching the movie's primary genre (or fallback new movies).
 */
export async function getRelatedMovies(movie: MovieDetail, limit = 12): Promise<MovieItem[]> {
  const meta = extractMovieMeta(movie);
  let res: ApiResponseList | null = null;
  if (meta.genres.length > 0) {
    res = await getMoviesByGenre(meta.genres[0].slug, 1);
    if (!res || res.items.length < 7) {
      const page2 = await getMoviesByGenre(meta.genres[0].slug, 2);
      if (res && page2) {
        res = { ...res, items: [...res.items, ...page2.items] };
      } else if (page2) {
        res = page2;
      }
    }
  }
  if (!res || res.items.length === 0) {
    res = await getNewMovies(1);
  }
  if (!res) return [];
  const seen = new Set<string>([movie.slug]);
  const out: MovieItem[] = [];
  for (const item of res.items) {
    if (!seen.has(item.slug)) {
      seen.add(item.slug);
      out.push(item);
      if (out.length >= limit) break;
    }
  }
  return out;
}

/**
 * Fetches newest movies across the first 25 pages (~250 movies) for dynamic /sitemap.xml.
 * Runs in small batches of 5 to avoid triggering upstream HTTP 429 rate limits.
 */
export async function getSitemapMovies(): Promise<{ slug: string; lastmod?: string }[]> {
  const cacheKey = '__sitemap_movies__';
  const cached = serverCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as { slug: string; lastmod?: string }[];
  }

  const out: { slug: string; lastmod?: string }[] = [];
  const seen = new Set<string>();
  const batchSize = 5;
  const maxPages = 25;

  for (let start = 1; start <= maxPages; start += batchSize) {
    const pages = Array.from({ length: Math.min(batchSize, maxPages - start + 1) }, (_, i) => start + i);
    const results = await Promise.all(pages.map((p) => getNewMovies(p)));
    let reachedEnd = false;
    for (const res of results) {
      if (!res || res.items.length === 0) {
        reachedEnd = true;
        continue;
      }
      for (const item of res.items) {
        if (!seen.has(item.slug)) {
          seen.add(item.slug);
          const lm = item.modified || item.created;
          out.push({
            slug: item.slug,
            lastmod: lm ? lm.slice(0, 10) : undefined,
          });
        }
      }
    }
    if (reachedEnd) break;
  }

  setCache(cacheKey, out, SITEMAP_CACHE_TTL_MS);
  return out;
}
