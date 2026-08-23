import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Heart, X, Users, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { fetchJikan } from '../lib/cache';
import { JikanCharacterBrief } from '../types';

interface CharacterDirectoryProps {
  theme: 'light' | 'dark';
  onSelectCharacter: (character: JikanCharacterBrief) => void;
}

export default function CharacterDirectory({ theme, onSelectCharacter }: CharacterDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [characters, setCharacters] = useState<JikanCharacterBrief[]>([]);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isDark = theme === 'dark';

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset to page 1 whenever the search term changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  // Fetch the character list (search or top-favorited ranking)
  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMsg(null);

    const endpoint =
      debouncedSearch.trim() !== ''
        ? `/characters?q=${encodeURIComponent(debouncedSearch)}&page=${page}&limit=24&order_by=favorites&sort=desc`
        : `/top/characters?page=${page}&limit=24`;

    fetchJikan<any>(endpoint)
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.data || [];
        setCharacters(list);
        setHasNextPage(!!res?.pagination?.has_next_page);
      })
      .catch((err) => {
        console.error('Error fetching character directory:', err);
        if (active) setErrorMsg('Could not fetch the character encyclopedia. Please try again.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, page]);

  return (
    <div className="space-y-6" id="character-directory-container">
      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search for a character by name (e.g. Lelouch, Nezuko, Levi)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={`w-full text-xs rounded-xl pl-10 pr-4 py-3 focus:outline-none transition-all ${
            isDark
              ? 'bg-white/5 border border-white/10 focus:border-blue-500/50 focus:bg-white/10 text-slate-200'
              : 'bg-slate-100 border border-slate-200 focus:border-blue-400/50 focus:bg-white text-slate-800'
          }`}
          id="character-search-input"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4" id="character-loading-grid">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="animate-pulse space-y-2">
              <div className="h-40 bg-slate-300 dark:bg-white/5 rounded-2xl w-full" />
              <div className="h-3 bg-slate-300 dark:bg-white/5 rounded w-3/4 mx-auto" />
            </div>
          ))}
        </div>
      ) : errorMsg ? (
        <div className="text-center py-16 text-slate-400 text-xs">{errorMsg}</div>
      ) : characters.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/10 border border-slate-850 rounded-2xl max-w-lg mx-auto p-6 space-y-3">
          <Users className="w-10 h-10 text-slate-750 mx-auto" />
          <h4 className="font-sans font-bold text-slate-300 text-sm tracking-wide uppercase">No characters found</h4>
          <p className="text-xs text-slate-500">Try a different name spelling or clear your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4" id="character-grid">
          <AnimatePresence mode="popLayout">
            {characters.map((char, idx) => {
              // Character portraits only expose a single `.image_url` per format (no large/small variants)
              const img = char.images?.jpg?.image_url || char.images?.webp?.image_url || '';
              return (
                <motion.button
                  key={char.mal_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  whileHover={{ y: -4 }}
                  onClick={() => onSelectCharacter(char)}
                  className={`group text-left rounded-2xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                    isDark ? 'bg-white/3 border-white/5 hover:border-fuchsia-500/30' : 'bg-white border-slate-200/70 hover:border-blue-400/50 hover:shadow-md'
                  }`}
                  id={`character-card-${char.mal_id}`}
                >
                  <div className="h-40 w-full relative overflow-hidden bg-slate-100 dark:bg-slate-950">
                    <img src={img} alt={char.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                    {debouncedSearch.trim() === '' && (
                      <div className="absolute top-2 left-2 bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-sm">
                        #{(page - 1) * 24 + idx + 1}
                      </div>
                    )}
                    {typeof char.favorites === 'number' && (
                      <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/75 backdrop-blur-md px-1.5 py-0.5 rounded-md text-[9px] font-bold text-rose-300">
                        <Heart className="w-2.5 h-2.5 fill-current" />
                        <span>{char.favorites.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <h4 className={`text-xs font-bold line-clamp-2 leading-snug group-hover:text-blue-500 dark:group-hover:text-fuchsia-400 transition-colors ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                      {char.name}
                    </h4>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !errorMsg && characters.length > 0 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-white/10 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono text-slate-400 dark:text-slate-500">Page {page}</span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={!hasNextPage}
            className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-white/10 transition-all cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SEO / AdSense content-depth section */}
      <section
        className={`mt-8 p-6 sm:p-8 rounded-2xl border space-y-6 ${isDark ? 'bg-white/3 border-white/5' : 'bg-white border-slate-200'}`}
        id="character-directory-seo-section"
      >
        <div className="flex items-center gap-2 border-b border-slate-200/50 dark:border-white/5 pb-4">
          <Sparkles className="w-4 h-4 text-fuchsia-500" />
          <h3 className={`font-sans font-black text-base tracking-tight ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
            The Anime Explorer Character Encyclopedia
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed text-justify text-slate-500 dark:text-slate-400">
          <p>
            Every unforgettable series is built on unforgettable characters. Our Character Encyclopedia indexes tens of thousands of
            profiles sourced directly from the Jikan / MyAnimeList database — from iconic protagonists to fan-favorite side casts —
            ranked by community favorites so the most beloved names always surface first.
          </p>
          <p>
            Open any profile to see which anime and manga a character appears in, which voice actors brought them to life across
            different languages, and how their popularity compares to the rest of the cast. It's the fastest way to go from "who is
            that character?" to a full cross-referenced history.
          </p>
        </div>
      </section>
    </div>
  );
}
