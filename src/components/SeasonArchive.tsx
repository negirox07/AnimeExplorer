import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence } from 'motion/react';
import { Calendar, Snowflake, Flower2, Sun, Leaf, Sparkles } from 'lucide-react';
import { fetchJikan } from '../lib/cache';
import { JikanAnime, SeasonListEntry } from '../types';
import AnimeCard from './AnimeCard';

interface SeasonArchiveProps {
  theme: 'light' | 'dark';
  onSelect: (anime: JikanAnime) => void;
  favorites: JikanAnime[];
  onToggleFavorite: (e: React.MouseEvent, anime: JikanAnime) => void;
}

const SEASON_ORDER = ['winter', 'spring', 'summer', 'fall'];
const SEASON_ICONS: Record<string, any> = { winter: Snowflake, spring: Flower2, summer: Sun, fall: Leaf };

// Default to the most recently *completed* season — "now" is already covered by the Trending tab.
function getDefaultSelection() {
  const now = new Date();
  const idx = Math.floor(now.getMonth() / 3);
  if (idx === 0) return { year: now.getFullYear() - 1, season: 'fall' };
  return { year: now.getFullYear(), season: SEASON_ORDER[idx - 1] };
}

export default function SeasonArchive({ theme, onSelect, favorites, onToggleFavorite }: SeasonArchiveProps) {
  const defaultSelection = useMemo(getDefaultSelection, []);
  const [seasonsList, setSeasonsList] = useState<SeasonListEntry[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [year, setYear] = useState(defaultSelection.year);
  const [season, setSeason] = useState(defaultSelection.season);
  const [animeList, setAnimeList] = useState<JikanAnime[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isDark = theme === 'dark';

  // Fetch the archive of available years/seasons once, to populate the picker
  useEffect(() => {
    fetchJikan<SeasonListEntry[]>('/seasons')
      .then((data) => setSeasonsList(data || []))
      .catch((err) => console.error('Error fetching seasons archive list:', err))
      .finally(() => setListLoading(false));
  }, []);

  // Fetch the chosen year/season's anime lineup
  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMsg(null);

    fetchJikan<JikanAnime[]>(`/seasons/${year}/${season}?limit=24`)
      .then((data) => {
        if (active) setAnimeList(data || []);
      })
      .catch((err) => {
        console.error('Error fetching season archive:', err);
        if (active) setErrorMsg(`Could not load the ${season} ${year} lineup. Please try again.`);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [year, season]);

  const yearsAvailableForSeason = (s: string) => seasonsList.find((entry) => entry.year === year)?.seasons.includes(s) ?? true;

  return (
    <div className="space-y-6" id="season-archive-container">
      {/* Year picker */}
      <div className="space-y-2">
        <span className="text-[10px] font-mono uppercase text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" /> Browse by Broadcast Year
        </span>
        <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-hide">
          {listLoading
            ? Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="h-8 w-14 rounded-xl bg-slate-200 dark:bg-white/5 animate-pulse shrink-0" />
              ))
            : seasonsList.map((entry) => (
                <button
                  key={entry.year}
                  onClick={() => setYear(entry.year)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer border shrink-0 ${
                    year === entry.year
                      ? 'bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white border-transparent shadow-md shadow-blue-500/15'
                      : isDark
                      ? 'bg-white/3 border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                      : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {entry.year}
                </button>
              ))}
        </div>
      </div>

      {/* Season picker */}
      <div className="flex gap-2.5">
        {SEASON_ORDER.map((s) => {
          const Icon = SEASON_ICONS[s];
          const available = yearsAvailableForSeason(s);
          return (
            <button
              key={s}
              onClick={() => available && setSeason(s)}
              disabled={!available}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                season === s
                  ? 'bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white shadow-md shadow-blue-500/15'
                  : isDark
                  ? 'bg-white/5 hover:bg-white/10 text-slate-300'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
              id={`season-pill-${s}`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{s}</span>
            </button>
          );
        })}
      </div>

      <h2 className={`font-sans font-black text-lg tracking-tight capitalize ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
        {season} {year} Anime Lineup
      </h2>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6" id="season-loading-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="h-[255px] bg-slate-300 dark:bg-white/5 rounded-2xl w-full" />
              <div className="h-3 bg-slate-300 dark:bg-white/5 rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : errorMsg ? (
        <div className="text-center py-16 text-slate-400 text-xs">{errorMsg}</div>
      ) : animeList.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/10 border border-slate-850 rounded-2xl max-w-lg mx-auto p-6 space-y-3">
          <Calendar className="w-10 h-10 text-slate-750 mx-auto" />
          <h4 className="font-sans font-bold text-slate-300 text-sm tracking-wide uppercase capitalize">No {season} {year} data</h4>
          <p className="text-xs text-slate-500">Try a different year or season combination.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6" id="season-archive-grid">
          <AnimatePresence mode="popLayout">
            {animeList.map((anime) => (
              <AnimeCard
                key={anime.mal_id}
                anime={anime}
                onSelect={onSelect}
                isFavorite={favorites.some((f) => f.mal_id === anime.mal_id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* SEO / AdSense content-depth section */}
      <section
        className={`mt-8 p-6 sm:p-8 rounded-2xl border space-y-6 ${isDark ? 'bg-white/3 border-white/5' : 'bg-white border-slate-200'}`}
        id="season-archive-seo-section"
      >
        <div className="flex items-center gap-2 border-b border-slate-200/50 dark:border-white/5 pb-4">
          <Sparkles className="w-4 h-4 text-fuchsia-500" />
          <h3 className={`font-sans font-black text-base tracking-tight ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
            A Complete Archive of Anime Broadcast Seasons
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed text-justify text-slate-500 dark:text-slate-400">
          <p>
            Japanese television organizes anime into four broadcast windows a year — Winter, Spring, Summer, and Fall — each
            bringing dozens of new simulcasts. This archive lets you travel back through every season since the format began,
            so you can revisit a specific year's lineup or discover overlooked titles from a season you missed entirely.
          </p>
          <p>
            Whether you're researching "what came out in Summer 2015" or just want to relive a favorite broadcast year, every
            season here pulls live from the Jikan / MyAnimeList database, complete with studio, genre, and rating metadata for
            each title.
          </p>
        </div>
      </section>
    </div>
  );
}
