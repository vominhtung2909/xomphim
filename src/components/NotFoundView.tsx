import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Search, Compass, Film } from 'lucide-react';

interface NotFoundViewProps {
  path?: string;
  reason?: string;
}

const QUICK_LINKS = [
  { href: '/danh-sach/phim-moi-cap-nhat', label: 'Phim Mới Cập Nhật' },
  { href: '/danh-sach/phim-bo', label: 'Phim Bộ' },
  { href: '/danh-sach/phim-le', label: 'Phim Lẻ' },
  { href: '/danh-sach/hoat-hinh', label: 'Hoạt Hình & Anime' },
  { href: '/danh-sach/tv-shows', label: 'TV Shows' },
  { href: '/the-loai/hanh-dong', label: 'Phim Hành Động' },
  { href: '/the-loai/tinh-cam', label: 'Phim Tình Cảm' },
  { href: '/quoc-gia/han-quoc', label: 'Phim Hàn Quốc' },
  { href: '/quoc-gia/trung-quoc', label: 'Phim Trung Quốc' },
];

export const NotFoundView: React.FC<NotFoundViewProps> = ({ path, reason }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/tim-kiem?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <section className="w-full max-w-3xl mx-auto px-[15px] md:px-[40px] pt-28 pb-20 text-center space-y-6 box-border">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-600/20 to-pink-600/20 border border-purple-500/30 text-purple-300 shadow-lg">
        <Film className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <p className="text-5xl sm:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent font-heading">
          404
        </p>
        <h1 className="text-xl sm:text-2xl font-black text-white">
          Không tìm thấy trang bạn yêu cầu
        </h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
          {reason ||
            'Đường dẫn có thể đã bị thay đổi, xóa bỏ hoặc không tồn tại trên Xóm Phim.'}
          {path ? (
            <span className="block mt-1 font-mono text-xs text-slate-500 break-all">
              ({path})
            </span>
          ) : null}
        </p>
      </div>

      <form
        action="/tim-kiem"
        method="GET"
        role="search"
        onSubmit={handleSearch}
        className="max-w-md mx-auto flex items-center gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            name="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm phim khác trên Xóm Phim..."
            className="w-full bg-white/10 border border-white/15 focus:border-purple-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 outline-none"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold transition-colors cursor-pointer"
        >
          Tìm
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-sm font-black shadow-lg shadow-purple-600/30 transition-all"
        >
          <Home className="w-4 h-4" />
          <span>Về Trang Chủ</span>
        </Link>
      </div>

      <div className="pt-6 border-t border-white/10 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-purple-400" />
          Khám phá các mục chính
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-xs sm:text-sm text-slate-200 hover:text-purple-300 font-medium transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
