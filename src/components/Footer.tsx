import React from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import {
  COUNTRIES,
  GENRES,
  MOVIE_TYPES,
  TELEGRAM_URL,
} from '../lib/nguonc';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#050505] py-8 sm:py-12 text-slate-400 text-xs sm:text-sm">
      <div className="w-full max-w-full px-[15px] md:px-[40px] space-y-6 sm:space-y-8 box-border">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8">
          {/* Logo, Brand & Telegram CTA - Centered on mobile, left-aligned on tablet/desktop */}
          <div className="space-y-3.5 flex flex-col items-center text-center md:items-start md:text-left">
            <Link
              to="/"
              className="flex items-center justify-center md:justify-start gap-2.5 group"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-600 via-purple-600 to-indigo-600 flex items-center justify-center text-white font-black shadow-md">
                <Play className="w-4 h-4 fill-white translate-x-0.5" />
              </div>
              <span className="font-heading font-black text-xl text-white tracking-wider">
                XÓM{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-400">
                  PHIM
                </span>
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/30 tracking-wider">
                FULL HD
              </span>
            </Link>

            <p className="text-slate-400 text-xs sm:text-sm font-medium">
              Cả xóm cùng xem phim
            </p>

            {/* Telegram Community Button */}
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[20px] bg-[#229ED9] hover:bg-[#1e90c7] text-white font-bold text-xs sm:text-sm transition-all duration-200 hover:scale-105 hover:shadow-[0_0_20px_rgba(34,158,217,0.55)] shadow-md"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4 shrink-0"
                aria-hidden="true"
              >
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
              </svg>
              <span>Gia Nhập Nhóm Telegram</span>
            </a>
          </div>

          {/* Phân Loại - Hidden on mobile */}
          <div className="hidden md:block">
            <h3 className="font-bold text-white uppercase text-xs sm:text-sm tracking-wider mb-3">
              Phân Loại
            </h3>
            <ul className="space-y-2 text-slate-400">
              {MOVIE_TYPES.map((t) => (
                <li key={t.slug}>
                  <Link
                    to={`/danh-sach/${t.slug}`}
                    className="hover:text-purple-400 transition-colors"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Thể Loại Phim - Hidden on mobile */}
          <div className="hidden md:block">
            <h3 className="font-bold text-white uppercase text-xs sm:text-sm tracking-wider mb-3">
              Thể Loại Phim
            </h3>
            <ul className="space-y-2 text-slate-400">
              {GENRES.slice(0, 6).map((g) => (
                <li key={g.slug}>
                  <Link
                    to={`/the-loai/${g.slug}`}
                    className="hover:text-purple-400 transition-colors"
                  >
                    {g.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quốc Gia - Hidden on mobile */}
          <div className="hidden md:block">
            <h3 className="font-bold text-white uppercase text-xs sm:text-sm tracking-wider mb-3">
              Quốc Gia
            </h3>
            <ul className="space-y-2 text-slate-400">
              {COUNTRIES.slice(0, 6).map((c) => (
                <li key={c.slug}>
                  <Link
                    to={`/quoc-gia/${c.slug}`}
                    className="hover:text-purple-400 transition-colors"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 text-center sm:text-left">
          <p>&copy; 2026 Xóm Phim - Cả xóm cùng xem phim.</p>
          <p>Trải nghiệm xem phim trực tuyến tốc độ cao trên mọi thiết bị.</p>
        </div>
      </div>
    </footer>
  );
};
