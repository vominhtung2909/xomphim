import { BookmarkItem, MovieDetail, MovieItem, WatchHistoryItem } from '../types/movie';

const BOOKMARKS_KEY = 'cineflix_bookmarks_v1';
const HISTORY_KEY = 'cineflix_history_v1';

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getBookmarks(): BookmarkItem[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isBookmarked(slug: string): boolean {
  if (!canUseStorage()) return false;
  const list = getBookmarks();
  return list.some((item) => item.slug === slug);
}

export function toggleBookmark(movie: MovieItem | MovieDetail): boolean {
  if (!canUseStorage()) return false;
  try {
    const list = getBookmarks();
    const index = list.findIndex((item) => item.slug === movie.slug);
    let newState = false;
    if (index >= 0) {
      list.splice(index, 1);
      newState = false;
    } else {
      const poster = movie.thumb_url || movie.poster_url;
      list.unshift({
        slug: movie.slug,
        name: movie.name,
        poster_url: poster,
        thumb_url: poster,
        original_name: movie.original_name,
        quality: movie.quality,
        current_episode: movie.current_episode,
        addedAt: Date.now(),
      });
      newState = true;
    }
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list));
    return newState;
  } catch {
    return false;
  }
}

export function getWatchHistory(): WatchHistoryItem[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveWatchProgress(
  movie: MovieDetail | MovieItem,
  serverIndex: number,
  serverName: string,
  episodeIndex: number,
  episodeName: string,
  episodeSlug: string
): void {
  if (!canUseStorage()) return;
  try {
    const list = getWatchHistory();
    const filtered = list.filter((item) => item.slug !== movie.slug);
    const poster = movie.thumb_url || movie.poster_url;
    const item: WatchHistoryItem = {
      slug: movie.slug,
      name: movie.name,
      poster_url: poster,
      thumb_url: poster,
      serverIndex,
      serverName,
      episodeIndex,
      episodeName,
      episodeSlug,
      timestamp: Date.now(),
      quality: movie.quality,
      current_episode: movie.current_episode,
    };
    filtered.unshift(item);
    // Keep maximum 30 items
    const limited = filtered.slice(0, 30);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(limited));
  } catch {
    // ignore storage quota errors
  }
}

export function removeWatchHistoryItem(slug: string): void {
  if (!canUseStorage()) return;
  try {
    const list = getWatchHistory().filter((item) => item.slug !== slug);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function clearWatchHistory(): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}

export function clearAllBookmarks(): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(BOOKMARKS_KEY);
  } catch {
    // ignore
  }
}
