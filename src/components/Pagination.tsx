import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import type { PaginateInfo } from '../types/movie';

interface PaginationProps {
  paginate: PaginateInfo;
  basePath: string;
  extraParams?: Record<string, string>;
}

function buildPageHref(basePath: string, page: number, extraParams?: Record<string, string>): string {
  const params = new URLSearchParams();
  if (extraParams) {
    for (const [k, v] of Object.entries(extraParams)) {
      if (v) params.set(k, v);
    }
  }
  if (page > 1) {
    params.set('page', String(page));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export const Pagination: React.FC<PaginationProps> = ({ paginate, basePath, extraParams }) => {
  const { current_page, total_page } = paginate;
  const navigate = useNavigate();
  const [jumpValue, setJumpValue] = useState('');

  if (total_page <= 1) return null;

  const handleJumpSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const target = Number.parseInt(jumpValue, 10);
    if (!Number.isFinite(target) || target < 1 || target > total_page) return;
    setJumpValue('');
    navigate(buildPageHref(basePath, target, extraParams));
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const delta = 2;
    const left = Math.max(1, current_page - delta);
    const right = Math.min(total_page, current_page + delta);

    if (left > 1) {
      pages.push(1);
      if (left > 2) pages.push('...');
    }

    for (let i = left; i <= right; i++) {
      pages.push(i);
    }

    if (right < total_page) {
      if (right < total_page - 1) pages.push('...');
      pages.push(total_page);
    }

    return pages;
  };

  return (
    <nav
      aria-label="Phân trang"
      className="flex flex-col md:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t border-white/10"
    >
      {/* Page Info */}
      <span className="text-xs sm:text-sm text-slate-400 font-medium">
        Trang <strong className="text-purple-400 font-bold">{current_page}</strong> /{' '}
        <strong className="text-white">{total_page}</strong> (
        {paginate.total_items.toLocaleString('vi-VN')} phim)
      </span>

      {/* Pagination Links */}
      <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 md:pb-0">
        {current_page > 1 && (
          <>
            <Link
              to={buildPageHref(basePath, 1, extraParams)}
              title="Trang đầu"
              aria-label="Trang đầu"
              className="hidden sm:inline-flex items-center justify-center p-2 rounded-xl bg-[#181818] hover:bg-white/10 hover:text-white border border-white/10 text-slate-400 transition-colors"
            >
              <ChevronsLeft className="w-4 h-4" />
            </Link>
            <Link
              to={buildPageHref(basePath, current_page - 1, extraParams)}
              rel="prev"
              className="inline-flex items-center gap-1 px-3 h-9 rounded-xl bg-[#181818] hover:bg-white/10 hover:text-white border border-white/10 text-slate-200 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Trang trước</span>
            </Link>
          </>
        )}

        {getPageNumbers().map((page, idx) => {
          if (page === '...') {
            return (
              <span key={`ellipsis-${idx}`} className="px-2 py-1 text-slate-600 text-xs font-mono">
                ...
              </span>
            );
          }

          const pageNum = Number(page);
          const isActive = pageNum === current_page;

          return isActive ? (
            <span
              key={`page-${pageNum}`}
              aria-current="page"
              className="min-w-[36px] h-9 px-2 inline-flex items-center justify-center rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 border border-purple-400"
            >
              {pageNum}
            </span>
          ) : (
            <Link
              key={`page-${pageNum}`}
              to={buildPageHref(basePath, pageNum, extraParams)}
              className="min-w-[36px] h-9 px-2 inline-flex items-center justify-center rounded-xl text-xs sm:text-sm font-bold bg-[#181818] border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              {pageNum}
            </Link>
          );
        })}

        {current_page < total_page && (
          <>
            <Link
              to={buildPageHref(basePath, current_page + 1, extraParams)}
              rel="next"
              className="inline-flex items-center gap-1 px-3 h-9 rounded-xl bg-[#181818] hover:bg-white/10 hover:text-white border border-white/10 text-slate-200 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>Trang sau</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              to={buildPageHref(basePath, total_page, extraParams)}
              title="Trang cuối"
              aria-label="Trang cuối"
              className="hidden sm:inline-flex items-center justify-center p-2 rounded-xl bg-[#181818] hover:bg-white/10 hover:text-white border border-white/10 text-slate-400 transition-colors"
            >
              <ChevronsRight className="w-4 h-4" />
            </Link>
          </>
        )}
      </div>

      {/* Real GET form jump-to-page with client-side router navigation */}
      <form
        action={basePath}
        method="GET"
        onSubmit={handleJumpSubmit}
        className="flex items-center gap-2 text-xs sm:text-sm"
      >
        {extraParams &&
          Object.entries(extraParams).map(([k, v]) =>
            v ? <input key={k} type="hidden" name={k} value={v} /> : null
          )}
        <label htmlFor="jump-page-input" className="text-slate-400 hidden lg:inline">
          Đi tới:
        </label>
        <input
          id="jump-page-input"
          type="number"
          name="page"
          min={1}
          max={total_page}
          value={jumpValue}
          onChange={(e) => setJumpValue(e.target.value)}
          placeholder="#"
          className="w-16 bg-[#181818] border border-white/10 focus:border-purple-500 rounded-xl px-2.5 py-1.5 text-center text-xs sm:text-sm text-white outline-none"
        />
        <button
          type="submit"
          className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors cursor-pointer"
        >
          Đi
        </button>
      </form>
    </nav>
  );
};
