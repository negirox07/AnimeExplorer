import React from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Map as MapIcon, 
  Sparkles, 
  Tv, 
  BookOpen, 
  Flame, 
  Star, 
  Calendar, 
  BookMarked, 
  Newspaper, 
  Compass, 
  Heart, 
  Bell, 
  Info,
  ChevronRight,
  ExternalLink,
  Trophy,
  Users,
  Mic2,
  History
} from 'lucide-react';
import { JikanAnime } from '../types';

interface ContentIndexProps {
  onClose: () => void;
  activeCategory: string;
  setActiveCategory: (cat: any) => void;
  animeList: JikanAnime[];
  onSelectAnimeById: (malId: number) => void;
  theme: 'light' | 'dark';
}

const CATEGORIES = [
  { id: 'season', label: 'Trending This Season', icon: Flame, desc: 'Hot simulcasts and newly released episodes' },
  { id: 'top', label: 'Rankings Hub', icon: Trophy, desc: 'Leaderboards for anime, manga, characters, voice actors & reviews' },
  { id: 'seasons', label: 'Season Archive', icon: History, desc: 'Browse every broadcast season on record' },
  { id: 'schedule', label: 'Airing Schedules', icon: Calendar, desc: 'Weekly broadcast synchronization' },
  { id: 'characters', label: 'Character Directory', icon: Users, desc: 'Search & browse the anime/manga cast, ranked by favorites' },
  { id: 'people', label: 'Voice Actors & Staff', icon: Mic2, desc: 'Search & browse seiyū, directors, and production staff' },
  { id: 'wiki', label: 'Trope Scholar Wiki', icon: BookMarked, desc: 'Narrative devices & otaku terminology dictionary' },
  { id: 'manga', label: 'Explore Manga & Novels', icon: BookOpen, desc: 'Publishing ecosystem & sequential art history' },
  { id: 'articles', label: 'Editorial & News', icon: Newspaper, desc: 'Socio-cultural reviews and essays' },
  { id: 'watch', label: 'Teasers & Reviews Feed', icon: Compass, desc: 'Community analytics & video previews' },
  { id: 'favorites', label: 'My Library Favorites', icon: Heart, desc: 'User curated collection folders' },
  { id: 'reminders', label: 'Active Watch List', icon: Bell, desc: 'Custom broadcast transmission alerts' },
  { id: 'about', label: 'About Us', icon: Info, desc: 'Our editorial board & publisher mission' },
];

const CURATED_CLASSICS = [
  { mal_id: 5114, title: 'Fullmetal Alchemist: Brotherhood', rating: '9.10', studio: 'Bones', genre: 'Action, Fantasy' },
  { mal_id: 9253, title: 'Steins;Gate', rating: '9.07', studio: 'White Fox', genre: 'Sci-Fi, Suspense' },
  { mal_id: 19, title: 'Monster', rating: '8.87', studio: 'Madhouse', genre: 'Mystery, Psychological' },
  { mal_id: 2904, title: 'Code Geass: Lelouch of the Rebellion', rating: '8.70', studio: 'Sunrise', genre: 'Action, Mecha, Sci-Fi' },
  { mal_id: 11061, title: 'Hunter x Hunter (2011)', rating: '9.04', studio: 'Madhouse', genre: 'Action, Adventure' },
  { mal_id: 1535, title: 'Death Note', rating: '8.62', studio: 'Madhouse', genre: 'Mystery, Supernatural, Thriller' },
  { mal_id: 16498, title: 'Attack on Titan', rating: '8.54', studio: 'Wit Studio', genre: 'Action, Drama' },
  { mal_id: 21, title: 'One Piece', rating: '8.72', studio: 'Toei Animation', genre: 'Action, Adventure, Fantasy' },
  { mal_id: 30, title: 'Neon Genesis Evangelion', rating: '8.35', studio: 'Gainax', genre: 'Drama, Mecha, Psychological' },
  { mal_id: 52991, title: 'Frieren: Beyond Journey\'s End', rating: '9.39', studio: 'Madhouse', genre: 'Adventure, Fantasy' },
];

const TROPE_SAMPLES = [
  { name: 'Tsundere', desc: 'Cold/hostile before revealing warm care' },
  { name: 'Isekai', desc: 'Rebirth or summoning into another world' },
  { name: 'Dandere', desc: 'Extremely silent, opening up to loved ones' },
  { name: 'Kuudere', desc: 'Cool, cynical, but soft-hearted inside' },
  { name: 'Tournament Arc', desc: 'Structured combat used to gauge power bounds' },
  { name: 'Iyashikei', desc: 'Healing, soothing slice-of-life narratives' },
];

export default function ContentIndex({
  onClose,
  activeCategory,
  setActiveCategory,
  animeList,
  onSelectAnimeById,
  theme
}: ContentIndexProps) {
  const isDark = theme === 'dark';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
      id="content-index-overlay"
    >
      <motion.div
        initial={{ scale: 0.95, y: 15 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 15 }}
        className={`w-full max-w-4xl max-h-[85vh] overflow-hidden rounded-3xl border shadow-2xl flex flex-col ${
          isDark ? 'bg-[#0b0b14] border-white/5 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
        }`}
        id="content-index-card"
      >
        {/* Header */}
        <div className={`p-5 sm:p-6 border-b flex items-center justify-between shrink-0 ${
          isDark ? 'border-white/5 bg-[#0f0f1b]' : 'border-slate-100 bg-slate-50'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 text-purple-500 rounded-xl">
              <MapIcon className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="font-sans font-black text-sm sm:text-base uppercase tracking-wider">
                Sitemap & Content Index
              </h2>
              <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500">
                A search-engine optimized structural directory of categories, series, and academic glossaries.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-full transition-all border cursor-pointer hover:scale-105 active:scale-95 ${
              isDark 
                ? 'bg-white/5 border-white/10 hover:bg-white/15 text-slate-300' 
                : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-600'
            }`}
            aria-label="Close Content Index"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Directory Content */}
        <div className="flex-grow overflow-y-auto p-6 space-y-8 scrollbar-thin">
          
          {/* Section 1: Categories Site-Structure */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b pb-2 border-slate-200/50 dark:border-white/5">
              <Tv className="w-4 h-4 text-blue-500" />
              <h3 className="font-sans font-black text-xs uppercase tracking-wider text-purple-500 dark:text-purple-400">
                1. Navigational Channels & Core Categories
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isCurrent = activeCategory === cat.id;
                return (
                  <a
                    key={cat.id}
                    href={`?category=${cat.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveCategory(cat.id);
                      onClose();
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all hover:scale-[1.01] ${
                      isCurrent
                        ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-purple-500/40'
                        : isDark
                        ? 'bg-white/3 border-transparent hover:border-white/10 hover:bg-white/5'
                        : 'bg-slate-50 border-slate-100 hover:border-slate-200 hover:bg-slate-100/60'
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${
                      isCurrent 
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                        : isDark ? 'bg-white/5 text-slate-300' : 'bg-white text-slate-600 border border-slate-150'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`font-sans font-black text-xs ${
                          isCurrent 
                            ? 'text-purple-500 dark:text-purple-400' 
                            : isDark ? 'text-slate-200' : 'text-slate-800'
                        }`}>
                          {cat.label}
                        </span>
                        {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping shrink-0" />}
                      </div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 line-clamp-1 leading-normal">
                        {cat.desc}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Section 2: Anime Masterpiece Profiles (Static Deep-linking) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b pb-2 border-slate-200/50 dark:border-white/5">
              <Star className="w-4 h-4 text-amber-500" />
              <h3 className="font-sans font-black text-xs uppercase tracking-wider text-amber-500 dark:text-amber-400">
                2. Indexed Masterpiece Classic Profiles
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CURATED_CLASSICS.map((classic) => (
                <a
                  key={classic.mal_id}
                  href={`?anime=${classic.mal_id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectAnimeById(classic.mal_id);
                    onClose();
                  }}
                  className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all group ${
                    isDark
                      ? 'bg-white/2 border-transparent hover:border-purple-500/20 hover:bg-white/4'
                      : 'bg-slate-50 border-slate-100 hover:border-purple-400/30 hover:bg-white hover:shadow-sm'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <span className={`font-bold text-xs line-clamp-1 group-hover:text-purple-500 transition-colors ${
                      isDark ? 'text-slate-200' : 'text-slate-800'
                    }`}>
                      {classic.title}
                    </span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[9px] font-mono uppercase bg-purple-500/10 text-purple-500 px-1.5 rounded">
                        {classic.studio}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 line-clamp-1">
                        {classic.genre}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono font-black text-amber-500">
                      ★ {classic.rating}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-500 transition-colors" />
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Section 3: Dynamic Series (Currently Loaded / SFW Catalog) */}
          {animeList && animeList.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b pb-2 border-slate-200/50 dark:border-white/5">
                <Sparkles className="w-4 h-4 text-fuchsia-500" />
                <h3 className="font-sans font-black text-xs uppercase tracking-wider text-fuchsia-500 dark:text-fuchsia-400">
                  3. Dynamically Loaded Seasonal & Searched Series
                </h3>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                These titles are dynamically indexed from current active API streams. Select any to explore real-time community scoring, character casts, and studio production metadata.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {animeList.slice(0, 16).map((anime) => (
                  <a
                    key={anime.mal_id}
                    href={`?anime=${anime.mal_id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectAnimeById(anime.mal_id);
                      onClose();
                    }}
                    className={`p-2.5 rounded-xl border text-xs text-left truncate block transition-all hover:-translate-y-0.5 ${
                      isDark
                        ? 'bg-white/1 border-white/5 hover:border-fuchsia-500/30 hover:bg-white/3 text-slate-300'
                        : 'bg-white border-slate-200/60 hover:border-fuchsia-400/40 hover:shadow-sm text-slate-700'
                    }`}
                  >
                    <span className="font-medium hover:text-fuchsia-500 transition-colors">{anime.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Section 4: Narrative Archetypes & Scholar Glossaries */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b pb-2 border-slate-200/50 dark:border-white/5">
              <BookMarked className="w-4 h-4 text-purple-500" />
              <h3 className="font-sans font-black text-xs uppercase tracking-wider text-purple-500 dark:text-purple-400">
                4. Narratological Tropes & Archetype Index
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TROPE_SAMPLES.map((trope, idx) => (
                <a
                  key={idx}
                  href="?category=wiki"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveCategory('wiki');
                    onClose();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`p-3 rounded-2xl border text-left block transition-all hover:scale-[1.01] ${
                    isDark
                      ? 'bg-white/2 border-transparent hover:border-purple-500/20 hover:bg-white/4'
                      : 'bg-slate-50 border-slate-100 hover:border-purple-400/30 hover:bg-white hover:shadow-sm'
                  }`}
                >
                  <span className={`font-black text-xs block ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    {trope.name}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-1 mt-0.5">
                    {trope.desc}
                  </span>
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Footer info banner */}
        <div className={`p-4 border-t flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[10px] text-slate-400 dark:text-slate-500 ${
          isDark ? 'border-white/5 bg-[#08080f]' : 'border-slate-150 bg-slate-50/50'
        }`}>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-500 animate-pulse" />
            <span>Search engines recursively traverse this index tree to map all deep metadata states.</span>
          </div>
          <div className="flex items-center gap-1">
            <span>Powered by Jikan Database</span>
            <ExternalLink className="w-3 h-3" />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
