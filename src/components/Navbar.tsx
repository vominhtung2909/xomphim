import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Film,
  Search,
  Bookmark,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  PlayCircle,
  Tv,
  Clapperboard,
  Compass,
  Globe,
  History,
  Flame,
  ArrowRight,
  Heart,
  Crown,
  Brain,
  Smile,
  Shield,
  Rocket,
  Ghost,
  Atom,
  Wand2,
  Layers,
  Eye,
  GraduationCap,
  Music,
  Users,
  Video,
  Target,
  Trophy,
  Award,
  Check,
  ChevronRight,
  Languages,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { COUNTRIES, FALLBACK_POSTER, GENRES, LANGUAGES, MOVIE_TYPES } from '../lib/nguonc';
import type { MovieItem } from '../types/movie';

const GENRE_LIST_DATA: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; tagline: string; color: string }
> = {
  'hanh-dong': { icon: Flame, tagline: 'Hành động, gay cấn & kịch tính', color: 'text-red-400 bg-red-500/10 border-red-500/30' },
  'tinh-cam': { icon: Heart, tagline: 'Lãng mạn, ngọt ngào, tình yêu', color: 'text-pink-400 bg-pink-500/10 border-pink-500/30' },
  'co-trang': { icon: Crown, tagline: 'Kiếm hiệp, cung đấu, lịch sử', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  'tam-ly': { icon: Brain, tagline: 'Sâu sắc, lắng đọng cảm xúc', color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
  'hai-huoc': { icon: Smile, tagline: 'Vui nhộn, hóm hỉnh, giải trí', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' },
  'vo-thuat': { icon: Shield, tagline: 'Kungfu, võ thuật đỉnh cao', color: 'text-orange-400 bg-orange-500/10 border-orange-500/30' },
  'vien-tuong': { icon: Rocket, tagline: 'Sci-Fi, vũ trụ & tương lai', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' },
  'phieu-luu': { icon: Compass, tagline: 'Khám phá, thám hiểm mạo hiểm', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
  'kinh-di': { icon: Ghost, tagline: 'Rùng rợn, giật gân, hồi hộp', color: 'text-violet-400 bg-violet-500/10 border-violet-500/30' },
  'khoa-hoc': { icon: Atom, tagline: 'Khoa học, công nghệ hiện đại', color: 'text-teal-400 bg-teal-500/10 border-teal-500/30' },
  'than-thoai': { icon: Wand2, tagline: 'Tiên hiệp, phép thuật huyền bí', color: 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/30' },
  'chinh-kich': { icon: Layers, tagline: 'Kịch tính, đời thực, nhân văn', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30' },
  'bi-an': { icon: Eye, tagline: 'Trinh thám, phá án, bí ẩn', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
  'hoc-duong': { icon: GraduationCap, tagline: 'Thanh xuân, tuổi trẻ học đường', color: 'text-sky-400 bg-sky-500/10 border-sky-500/30' },
  'am-nhac': { icon: Music, tagline: 'Âm nhạc, giai điệu, thần tượng', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' },
  'gia-dinh': { icon: Users, tagline: 'Tình thân, gắn kết gia đình', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
  'tai-lieu': { icon: Video, tagline: 'Tư liệu, ký sự, đời thực', color: 'text-slate-400 bg-slate-500/10 border-slate-500/30' },
  'chien-tranh': { icon: Target, tagline: 'Chiến tranh, lịch sử hào hùng', color: 'text-red-400 bg-red-500/10 border-red-500/30' },
  'the-thao': { icon: Trophy, tagline: 'Thể thao, nhiệt huyết thi đấu', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  'kinh-dien': { icon: Award, tagline: 'Tác phẩm bất hủ vượt thời gian', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' },
};

const COUNTRY_LIST_DATA: Record<
  string,
  { tagline: string; color: string }
> = {
  'trung-quoc': { tagline: 'C-Drama • Hoa Ngữ • Cổ Trang', color: 'text-red-400 bg-red-500/10 border-red-500/30' },
  'han-quoc': { tagline: 'K-Drama • Hallyu • Tình Cảm', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
  'nhat-ban': { tagline: 'Anime • J-Drama • Live Action', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' },
  'au-my': { tagline: 'Hollywood • US-UK • Bom Tấn', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30' },
  'thai-lan': { tagline: 'T-Drama • Lakorn • Hài Hước', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  'viet-nam': { tagline: 'Phim Chiếu Rạp • Điện Ảnh Việt', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' },
  'dai-loan': { tagline: 'Phim Thần Tượng • Tâm Lý', color: 'text-teal-400 bg-teal-500/10 border-teal-500/30' },
  'hong-kong': { tagline: 'TVB • Võ Thuật • Kinh Điển', color: 'text-orange-400 bg-orange-500/10 border-orange-500/30' },
  'an-do': { tagline: 'Bollywood • Ca Vũ • Kịch Tính', color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
};

interface NavbarProps {
  currentPath: string;
  initialQuery?: string;
  onOpenFavorites: () => void;
  onOpenHistory: () => void;
  favoritesCount: number;
  historyCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  initialQuery = '',
  onOpenFavorites,
  onOpenHistory,
  favoritesCount,
  historyCount,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<MovieItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isGenreOpen, setIsGenreOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [drawerGenreOpen, setDrawerGenreOpen] = useState(true);
  const [drawerCountryOpen, setDrawerCountryOpen] = useState(true);

  const location = useLocation();
  const navigate = useNavigate();

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const genreDropdownRef = useRef<HTMLDivElement>(null);
  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMobileDrawerOpen(false);
    setIsMobileSearchOpen(false);
    setIsGenreOpen(false);
    setIsCountryOpen(false);
    setShowSuggestions(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setShowSuggestions(false);
    setIsMobileSearchOpen(false);
    navigate(`/tim-kiem?q=${encodeURIComponent(trimmed)}`);
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 15);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileDrawerOpen || isMobileSearchOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileDrawerOpen, isMobileSearchOpen]);

  useEffect(() => {
    if (isMobileSearchOpen) {
      setTimeout(() => mobileSearchInputRef.current?.focus(), 100);
    }
  }, [isMobileSearchOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
      if (genreDropdownRef.current && !genreDropdownRef.current.contains(event.target as Node)) {
        setIsGenreOpen(false);
      }
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setIsCountryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Server-proxied autocomplete search (/api/search) — browser never calls phim.nguonc.com
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { items?: MovieItem[] };
        setSuggestions(Array.isArray(data.items) ? data.items.slice(0, 6) : []);
        setShowSuggestions(true);
      } catch {
        // ignore abort/network error
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const isHome = currentPath === '/';
  const isGenreActive = currentPath.startsWith('/the-loai/');
  const isCountryActive = currentPath.startsWith('/quoc-gia/');

  return (
    <>
      <header
        id="main-header"
        className={`fixed top-0 left-0 right-0 w-full z-[1000] transition-all duration-300 ${
          isScrolled
            ? 'glass-nav py-2 lg:py-2.5 shadow-2xl shadow-black/80'
            : 'bg-gradient-to-b from-black/95 via-black/80 to-transparent py-2.5 lg:py-3.5'
        }`}
      >
        <div className="header-container w-full max-w-full px-3.5 sm:px-4 lg:px-4 xl:px-8 box-border">
          <div className="w-full flex items-center justify-between gap-2 lg:gap-2.5 xl:gap-6 flex-nowrap">
            {/* LEFT SECTION */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                id="btn-mobile-hamburger"
                type="button"
                onClick={() => setIsMobileDrawerOpen(true)}
                className="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:bg-purple-600/30 text-slate-200 hover:text-white border border-white/15 transition-all cursor-pointer shadow-sm"
                aria-label="Mở menu điều hướng"
                title="Menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link
                id="brand-logo"
                to="/"
                className="flex items-center gap-2 group text-left shrink-0 select-none"
                aria-label="Xóm Phim - Trang chủ"
              >
                <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 xl:w-10 xl:h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-pink-500 to-rose-500 p-0.5 shadow-lg shadow-purple-600/30 group-hover:scale-105 transition-transform duration-200 shrink-0">
                  <div className="w-full h-full bg-[#0a0a0a] rounded-[10px] flex items-center justify-center">
                    <Film className="w-4 h-4 sm:w-4.5 sm:h-4.5 xl:w-5 xl:h-5 text-purple-400 group-hover:text-pink-400 transition-colors" />
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="font-heading font-black text-lg sm:text-xl xl:text-2xl tracking-wider text-white leading-tight">
                    XÓM{' '}
                    <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent">
                      PHIM
                    </span>
                  </span>
                  <span className="text-[10.5px] text-slate-400 hidden xl:block tracking-wide leading-none mt-0.5">
                    Cả xóm cùng xem phim
                  </span>
                </div>
              </Link>
            </div>

            {/* CENTER NAV (>= 1024px) */}
            <nav
              aria-label="Điều hướng chính"
              className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 text-[12px] lg:text-[12.5px] xl:text-sm font-bold flex-1 justify-center max-w-fit"
            >
              <Link
                id="nav-home"
                to="/"
                className={`px-2 xl:px-3 py-1.5 xl:py-2 rounded-xl transition-all whitespace-nowrap ${
                  isHome
                    ? 'text-white bg-purple-600 shadow-md shadow-purple-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                Trang Chủ
              </Link>

              {MOVIE_TYPES.filter((type) => type.slug !== 'phim-moi-cap-nhat').map((type) => {
                const href = `/danh-sach/${type.slug}`;
                const active = currentPath === href;
                return (
                  <Link
                    key={type.slug}
                    id={`nav-type-${type.slug}`}
                    to={href}
                    className={`px-1.5 xl:px-2.5 py-1.5 xl:py-2 rounded-xl transition-all whitespace-nowrap ${
                      active
                        ? 'text-white bg-purple-600 shadow-md shadow-purple-600/30'
                        : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {type.name}
                  </Link>
                );
              })}

              {/* Thể Loại Dropdown */}
              <div className="relative" ref={genreDropdownRef}>
                <button
                  id="nav-genre-dropdown-btn"
                  type="button"
                  aria-expanded={isGenreOpen}
                  onClick={() => {
                    setIsGenreOpen(!isGenreOpen);
                    setIsCountryOpen(false);
                  }}
                  className={`flex items-center gap-0.5 xl:gap-1 px-1.5 xl:px-2.5 py-1.5 xl:py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                    isGenreActive
                      ? 'text-white bg-purple-600 shadow-md shadow-purple-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>Thể Loại</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isGenreOpen ? 'rotate-180' : ''}`} />
                </button>

                {isGenreOpen && (
                  <div className="absolute top-full left-0 mt-2 w-[460px] max-h-[460px] overflow-y-auto custom-scrollbar glass-panel rounded-2xl shadow-2xl p-3 z-50 border border-white/15">
                    <div className="px-2 py-1.5 text-xs font-bold text-slate-300 border-b border-white/10 mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-purple-400" />
                        <span>Danh Sách Thể Loại ({GENRES.length})</span>
                      </div>
                      <span className="text-[10.5px] text-purple-300 font-medium">Khám phá theo chủ đề</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {GENRES.map((g) => {
                        const info = GENRE_LIST_DATA[g.slug] || {
                          icon: Film,
                          tagline: 'Khám phá phim hay',
                          color: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
                        };
                        const IconComp = info.icon;
                        const href = `/the-loai/${g.slug}`;
                        const isSelected = currentPath === href;
                        return (
                          <Link
                            key={g.slug}
                            to={href}
                            className={`flex items-center justify-between p-2 rounded-xl text-left transition-all group ${
                              isSelected
                                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold shadow-md shadow-purple-600/30'
                                : 'bg-white/[0.03] hover:bg-white/10 text-slate-200 border border-white/5 hover:border-white/15'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div
                                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                                  isSelected ? 'bg-white/20 border-white/30 text-white' : info.color
                                }`}
                              >
                                <IconComp className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate group-hover:text-purple-300">
                                  {g.name}
                                </p>
                                <p className={`text-[9px] truncate ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>
                                  {info.tagline}
                                </p>
                              </div>
                            </div>
                            <div className="shrink-0 ml-1">
                              {isSelected ? (
                                <Check className="w-3.5 h-3.5 stroke-[3] text-white" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-300 group-hover:translate-x-0.5 transition-all" />
                              )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Quốc Gia Dropdown */}
              <div className="relative" ref={countryDropdownRef}>
                <button
                  id="nav-country-dropdown-btn"
                  type="button"
                  aria-expanded={isCountryOpen}
                  onClick={() => {
                    setIsCountryOpen(!isCountryOpen);
                    setIsGenreOpen(false);
                  }}
                  className={`flex items-center gap-0.5 xl:gap-1 px-1.5 xl:px-2.5 py-1.5 xl:py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                    isCountryActive
                      ? 'text-white bg-purple-600 shadow-md shadow-purple-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>Quốc Gia</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isCountryOpen ? 'rotate-180' : ''}`} />
                </button>

                {isCountryOpen && (
                  <div className="absolute top-full left-0 mt-2 w-80 max-h-[460px] overflow-y-auto custom-scrollbar glass-panel rounded-2xl shadow-2xl p-3 z-50 border border-white/15">
                    <div className="px-2 py-1.5 text-xs font-bold text-slate-300 border-b border-white/10 mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-blue-400" />
                        <span>Quốc Gia Sản Xuất ({COUNTRIES.length})</span>
                      </div>
                      <span className="text-[10.5px] text-blue-300 font-medium">Toàn cầu</span>
                    </div>
                    <div className="space-y-1">
                      {COUNTRIES.map((c) => {
                        const info = COUNTRY_LIST_DATA[c.slug] || {
                          tagline: 'Điện ảnh đặc sắc',
                          color: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
                        };
                        const href = `/quoc-gia/${c.slug}`;
                        const isSelected = currentPath === href;
                        return (
                          <Link
                            key={c.slug}
                            to={href}
                            className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all group ${
                              isSelected
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md shadow-blue-600/30'
                                : 'bg-white/[0.03] hover:bg-white/10 text-slate-200 border border-white/5 hover:border-white/15'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                                  isSelected ? 'bg-white/20 border-white/30 text-white' : info.color
                                }`}
                              >
                                <Globe className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate group-hover:text-blue-300">
                                  {c.name}
                                </p>
                                <p className={`text-[9.5px] truncate ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>
                                  {info.tagline}
                                </p>
                              </div>
                            </div>
                            <div className="shrink-0 ml-1">
                              {isSelected ? (
                                <Check className="w-3.5 h-3.5 stroke-[3] text-white" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-300 group-hover:translate-x-0.5 transition-all" />
                              )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </nav>

            {/* RIGHT SECTION */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-nowrap">
              {/* Desktop Search Form */}
              <div className="hidden lg:block relative shrink-0" ref={searchContainerRef}>
                <form action="/tim-kiem" method="GET" role="search" onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <input
                    id="search-input"
                    type="search"
                    name="q"
                    placeholder="Tìm phim..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => {
                      if (suggestions.length > 0) setShowSuggestions(true);
                    }}
                    className="w-[125px] lg:w-[140px] xl:w-[220px] bg-white/10 border border-white/15 focus:border-purple-500 rounded-full pl-7 xl:pl-8 pr-6 xl:pr-7 py-1.5 xl:py-2 text-xs xl:text-sm text-white placeholder-slate-400 outline-none transition-all duration-200 focus:bg-black/90 focus:ring-2 focus:ring-purple-500/40 focus:w-[170px] lg:focus:w-[185px] xl:focus:w-[260px] font-medium"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Xóa từ khóa"
                      onClick={() => {
                        setSearchQuery('');
                        setSuggestions([]);
                        setShowSuggestions(false);
                      }}
                      className="absolute right-2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </form>

                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full right-0 mt-2 w-72 lg:w-80 xl:w-96 glass-panel rounded-2xl shadow-2xl p-2.5 z-50 border border-white/15 overflow-hidden">
                    <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between border-b border-white/10">
                      <span>Gợi ý tìm kiếm</span>
                      {isSearching && <span className="text-purple-400 animate-pulse text-[10px]">Đang tìm...</span>}
                    </div>
                    <div className="divide-y divide-white/5 max-h-72 overflow-y-auto">
                      {suggestions.map((item) => (
                        <Link
                          key={item.slug}
                          to={`/phim/${encodeURIComponent(item.slug)}`}
                          className="w-full flex items-center gap-3 p-2 hover:bg-white/10 rounded-xl transition-colors text-left group"
                        >
                          <img
                            src={item.thumb_url || item.poster_url || FALLBACK_POSTER}
                            alt={item.name}
                            width={36}
                            height={48}
                            loading="lazy"
                            className="w-9 h-12 object-cover rounded-lg shrink-0 bg-slate-900"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = FALLBACK_POSTER;
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-white group-hover:text-purple-400 truncate">
                              {item.name}
                            </p>
                            <p className="text-[10.5px] text-slate-400 truncate">
                              {item.original_name || 'Full HD'}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-semibold">
                                {item.current_episode || item.quality || 'HD'}
                              </span>
                              <span className="text-[9.5px] text-slate-400">{item.time || ''}</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                    <Link
                      to={`/tim-kiem?q=${encodeURIComponent(searchQuery.trim())}`}
                      className="w-full mt-2 py-1.5 text-center text-xs font-bold text-purple-300 hover:text-white hover:bg-purple-600/30 rounded-xl transition-colors flex items-center justify-center gap-1"
                    >
                      Xem tất cả kết quả cho &quot;{searchQuery}&quot;
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Search Toggle */}
              <button
                id="btn-mobile-search-toggle"
                type="button"
                onClick={() => setIsMobileSearchOpen(true)}
                className="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:bg-purple-600/30 text-slate-200 hover:text-white border border-white/15 transition-all cursor-pointer shrink-0 shadow-sm"
                aria-label="Tìm kiếm phim"
                title="Tìm kiếm"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Favorites Button */}
              <button
                id="btn-favorites"
                type="button"
                onClick={onOpenFavorites}
                title="Phim Đã Lưu"
                aria-label="Phim Đã Lưu"
                className="relative flex items-center justify-center w-9 h-9 xl:w-10 xl:h-10 rounded-xl bg-white/10 hover:bg-white/20 active:bg-pink-600/30 text-slate-200 hover:text-pink-400 border border-white/15 hover:border-pink-500/30 transition-all cursor-pointer shrink-0 shadow-sm"
              >
                <Bookmark className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                {favoritesCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full bg-gradient-to-r from-pink-600 to-rose-600 text-white text-[9.5px] sm:text-[10px] font-black flex items-center justify-center shadow-md">
                    {favoritesCount > 9 ? '9+' : favoritesCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Search Overlay */}
      <AnimatePresence>
        {isMobileSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[1200] bg-black/95 backdrop-blur-xl flex flex-col p-4 sm:p-6"
          >
            <form action="/tim-kiem" method="GET" role="search" onSubmit={handleSearchSubmit} className="flex items-center gap-2.5 pb-3 border-b border-white/15">
              <div className="relative flex-1 flex items-center">
                <Search className="w-5 h-5 text-purple-400 absolute left-3 pointer-events-none" />
                <input
                  ref={mobileSearchInputRef}
                  type="search"
                  name="q"
                  placeholder="Nhập tên phim, diễn viên, đạo diễn..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 focus:border-purple-500 rounded-2xl pl-10 pr-10 py-3 text-sm text-white placeholder-slate-400 outline-none focus:bg-white/15 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Xóa từ khóa"
                    onClick={() => {
                      setSearchQuery('');
                      setSuggestions([]);
                    }}
                    className="absolute right-3 p-1 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsMobileSearchOpen(false)}
                className="px-3.5 py-3 rounded-2xl bg-white/10 text-slate-300 hover:text-white text-sm font-bold border border-white/10 cursor-pointer"
              >
                Đóng
              </button>
            </form>

            {searchQuery.trim() && (
              <Link
                to={`/tim-kiem?q=${encodeURIComponent(searchQuery.trim())}`}
                className="mt-3 flex items-center justify-between p-3 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-purple-200 text-xs sm:text-sm font-bold transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <Search className="w-4 h-4 text-purple-400 shrink-0" />
                  <span className="truncate">Tìm kiếm tất cả kết quả cho: &quot;{searchQuery}&quot;</span>
                </div>
                <ArrowRight className="w-4 h-4 text-purple-300 shrink-0" />
              </Link>
            )}

            <div className="flex-1 overflow-y-auto mt-3 divide-y divide-white/5">
              {isSearching && (
                <div className="py-6 text-center text-xs text-purple-400 flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                  <span>Đang tìm kiếm phim tương ứng...</span>
                </div>
              )}

              {!isSearching && suggestions.length > 0 && (
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 py-1">
                    Gợi ý nhanh
                  </p>
                  {suggestions.map((item) => (
                    <Link
                      key={item.slug}
                      to={`/phim/${encodeURIComponent(item.slug)}`}
                      className="w-full flex items-center gap-3 p-2.5 hover:bg-white/10 rounded-2xl transition-colors text-left group"
                    >
                      <img
                        src={item.thumb_url || item.poster_url || FALLBACK_POSTER}
                        alt={item.name}
                        width={48}
                        height={64}
                        loading="lazy"
                        className="w-12 h-16 object-cover rounded-xl shrink-0 bg-slate-900 shadow-md"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = FALLBACK_POSTER;
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white group-hover:text-purple-400 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate mt-0.5">
                          {item.original_name || 'Full HD'}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30 font-semibold">
                            {item.current_episode || item.quality || 'HD'}
                          </span>
                          {item.time && <span className="text-[10px] text-slate-400">{item.time}</span>}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {!isSearching && searchQuery.length >= 2 && suggestions.length === 0 && (
                <div className="py-10 text-center text-slate-400 text-xs">
                  Không tìm thấy gợi ý nhanh. Nhấn Enter hoặc chọn dòng tìm kiếm để quét toàn bộ thư viện phim.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hamburger Side Drawer (< 1024px) */}
      <AnimatePresence>
        {isMobileDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setIsMobileDrawerOpen(false)}
              className="fixed inset-0 z-[1100] bg-black/80 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-[1110] w-[82vw] max-w-[340px] bg-[#0c0c10] border-r border-white/15 shadow-2xl flex flex-col lg:hidden overflow-hidden"
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40">
                <Link to="/" className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 p-0.5 flex items-center justify-center shadow-md">
                    <div className="w-full h-full bg-[#0a0a0a] rounded-[10px] flex items-center justify-center">
                      <Film className="w-4 h-4 text-purple-400" />
                    </div>
                  </div>
                  <span className="font-heading font-black text-lg text-white">
                    XÓM <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">PHIM</span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  aria-label="Đóng menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onOpenFavorites();
                    }}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30 text-pink-300 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4 text-pink-400" />
                    <span>Yêu thích ({favoritesCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      onOpenHistory();
                    }}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-bold transition-all cursor-pointer"
                  >
                    <History className="w-4 h-4 text-purple-400" />
                    <span>Lịch sử ({historyCount})</span>
                  </button>
                </div>

                {/* Danh Mục Chính */}
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1">
                    Danh Mục Chính
                  </p>

                  <Link
                    to="/"
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      isHome ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <PlayCircle className="w-4 h-4 text-purple-400" />
                    <span>Trang Chủ</span>
                  </Link>

                  <Link
                    to="/danh-sach/phim-bo"
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      currentPath === '/danh-sach/phim-bo' ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Tv className="w-4 h-4 text-purple-400" />
                    <span>Phim Bộ</span>
                  </Link>

                  <Link
                    to="/danh-sach/phim-le"
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      currentPath === '/danh-sach/phim-le' ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Clapperboard className="w-4 h-4 text-pink-400" />
                    <span>Phim Lẻ</span>
                  </Link>

                  <Link
                    to="/danh-sach/hoat-hinh"
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      currentPath === '/danh-sach/hoat-hinh' ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-pink-400" />
                    <span>Hoạt Hình &amp; Anime</span>
                  </Link>

                  <Link
                    to="/danh-sach/tv-shows"
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      currentPath === '/danh-sach/tv-shows' ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Flame className="w-4 h-4 text-amber-400" />
                    <span>TV Shows</span>
                  </Link>
                </div>

                {/* Ngôn Ngữ */}
                <div className="pt-2 border-t border-white/10">
                  <div className="flex items-center gap-2 px-2 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Languages className="w-4 h-4 text-emerald-400" />
                    <span>Ngôn Ngữ</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {LANGUAGES.map((l) => (
                      <Link
                        key={l.slug}
                        to={`/ngon-ngu/${l.slug}`}
                        className={`text-center py-2 px-1 rounded-xl text-[11px] font-bold border transition-colors ${
                          currentPath === `/ngon-ngu/${l.slug}`
                            ? 'bg-emerald-600 text-white border-emerald-400'
                            : 'bg-white/[0.03] text-slate-300 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {l.name}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Thể Loại */}
                <div className="pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setDrawerGenreOpen(!drawerGenreOpen)}
                    className="w-full flex items-center justify-between px-2 py-2 text-xs sm:text-sm font-bold text-slate-300 hover:text-white cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Compass className="w-4 h-4 text-purple-400" />
                      <span>Thể Loại Phim ({GENRES.length})</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${drawerGenreOpen ? 'rotate-180 text-purple-400' : 'text-slate-500'}`} />
                  </button>

                  {drawerGenreOpen && (
                    <div className="mt-1.5 bg-white/[0.02] border border-white/10 rounded-2xl p-1.5 space-y-1 max-h-[340px] overflow-y-auto custom-scrollbar">
                      {GENRES.map((g) => {
                        const info = GENRE_LIST_DATA[g.slug] || {
                          icon: Film,
                          tagline: 'Khám phá phim hay',
                          color: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
                        };
                        const IconComp = info.icon;
                        const href = `/the-loai/${g.slug}`;
                        const isSelected = currentPath === href;
                        return (
                          <Link
                            key={g.slug}
                            to={href}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all group text-left ${
                              isSelected
                                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold shadow-md'
                                : 'bg-white/[0.03] hover:bg-white/10 text-slate-200 border border-white/5'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${isSelected ? 'bg-white/20 border-white/30 text-white' : info.color}`}>
                                <IconComp className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-bold truncate">{g.name}</p>
                                <p className={`text-[10px] truncate ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>{info.tagline}</p>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Quốc Gia */}
                <div className="pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setDrawerCountryOpen(!drawerCountryOpen)}
                    className="w-full flex items-center justify-between px-2 py-2 text-xs sm:text-sm font-bold text-slate-300 hover:text-white cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-blue-400" />
                      <span>Quốc Gia Sản Xuất ({COUNTRIES.length})</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${drawerCountryOpen ? 'rotate-180 text-blue-400' : 'text-slate-500'}`} />
                  </button>

                  {drawerCountryOpen && (
                    <div className="mt-1.5 bg-white/[0.02] border border-white/10 rounded-2xl p-1.5 space-y-1 max-h-[300px] overflow-y-auto custom-scrollbar">
                      {COUNTRIES.map((c) => {
                        const info = COUNTRY_LIST_DATA[c.slug] || {
                          tagline: 'Điện ảnh đặc sắc',
                          color: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
                        };
                        const href = `/quoc-gia/${c.slug}`;
                        const isSelected = currentPath === href;
                        return (
                          <Link
                            key={c.slug}
                            to={href}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all group text-left ${
                              isSelected
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md'
                                : 'bg-white/[0.03] hover:bg-white/10 text-slate-200 border border-white/5'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${isSelected ? 'bg-white/20 border-white/30 text-white' : info.color}`}>
                                <Globe className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-bold truncate">{c.name}</p>
                                <p className={`text-[10px] truncate ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>{info.tagline}</p>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-3 border-t border-white/10 bg-black/60 text-center">
                <p className="text-[11px] text-slate-500">Xóm Phim • Trải nghiệm xem phim sắc nét</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
