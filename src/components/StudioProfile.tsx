import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Award, 
  Tv, 
  Star, 
  BookOpen, 
  ChevronRight, 
  Loader2, 
  X, 
  History, 
  BarChart2, 
  Flame, 
  RefreshCw 
} from 'lucide-react';
import { JikanAnime } from '../types';
import { fetchJikan } from '../lib/cache';

interface StudioProfileProps {
  studio: { id: number; name: string };
  onClose: () => void;
  onSelectAnime: (anime: JikanAnime) => void;
  theme: 'light' | 'dark';
}

const POPULAR_STUDIOS = [
  { id: 569, name: 'MAPPA' },
  { id: 43, name: 'ufotable' },
  { id: 2, name: 'Kyoto Animation' },
  { id: 857, name: 'Wit Studio' },
  { id: 21, name: 'Studio Ghibli' },
  { id: 11, name: 'Madhouse' },
  { id: 4, name: 'Bones' },
  { id: 18, name: 'Toei Animation' },
];

export default function StudioProfile({ studio: initialStudio, onClose, onSelectAnime, theme }: StudioProfileProps) {
  const [currentStudio, setCurrentStudio] = useState(initialStudio);
  const [studioWorks, setStudioWorks] = useState<JikanAnime[]>([]);
  const [historyNarrative, setHistoryNarrative] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isDark = theme === 'dark';

  // Fetch Studio works and dynamic history
  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setIsHistoryLoading(true);
    setErrorMsg(null);

    // 1. Fetch works from Jikan
    const loadStudioWorks = async () => {
      try {
        const data = await fetchJikan<JikanAnime[]>(`/anime?producers=${currentStudio.id}&limit=12&order_by=score&sort=desc`);
        if (active) {
          setStudioWorks(data || []);
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Failed to load studio works:', err);
        if (active) {
          setErrorMsg('Failed to fetch the studio catalog. Please check your network connection.');
          setIsLoading(false);
        }
      }
    };

    // 2. Fetch AI-generated narrative from our server API
    const loadStudioHistory = async () => {
      try {
        const response = await fetch(`/api/studio/history?name=${encodeURIComponent(currentStudio.name)}`);
        if (response.ok) {
          const result = await response.json();
          if (active) {
            setHistoryNarrative(result.history || '');
            setIsHistoryLoading(false);
          }
        } else {
          throw new Error('Server returned non-ok status');
        }
      } catch (err) {
        console.error('Failed to load studio narrative:', err);
        if (active) {
          setHistoryNarrative(
            `Established as an industry leader, ${currentStudio.name} continues to be a cornerstone of Japanese animation. From adapting best-selling manga to producing cinematic-grade spectacles, their contributions are beloved globally.`
          );
          setIsHistoryLoading(false);
        }
      }
    };

    loadStudioWorks();
    loadStudioHistory();

    return () => {
      active = false;
    };
  }, [currentStudio]);

  // Compute stats on-the-fly from works
  const averageScore = studioWorks.length > 0
    ? (studioWorks.reduce((acc, curr) => acc + (curr.score || 0), 0) / studioWorks.filter(w => w.score).length).toFixed(2)
    : 'N/A';

  const mostFrequentGenre = React.useMemo(() => {
    if (studioWorks.length === 0) return 'N/A';
    const counts: Record<string, number> = {};
    studioWorks.forEach(w => {
      w.genres?.forEach(g => {
        counts[g.name] = (counts[g.name] || 0) + 1;
      });
    });
    let topGenre = 'N/A';
    let maxCount = 0;
    Object.entries(counts).forEach(([genre, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topGenre = genre;
      }
    });
    return topGenre;
  }, [studioWorks]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`p-6 sm:p-8 rounded-3xl border transition-all duration-300 ${
        isDark 
          ? 'bg-[#090911]/85 border-white/5 shadow-[0_12px_40px_rgba(0,0,0,0.4)] backdrop-blur-md' 
          : 'bg-white border-slate-200 shadow-xl shadow-slate-100'
      }`}
      id={`studio-profile-view-${currentStudio.id}`}
    >
      {/* Title block with back/close button */}
      <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-white/5 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-blue-600/10 to-fuchsia-600/10 text-blue-500 dark:text-fuchsia-400">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono tracking-widest text-blue-500 dark:text-fuchsia-400 uppercase font-bold">Studio Profile</span>
            <h2 className={`text-xl sm:text-2xl font-sans font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {currentStudio.name}
            </h2>
          </div>
        </div>

        <button
          onClick={onClose}
          className={`p-2 rounded-xl transition-all cursor-pointer ${
            isDark ? 'bg-white/5 hover:bg-white/10 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
          }`}
          id="btn-close-studio-profile"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Popular Studios Quick Selector Strip */}
      <div className="py-4 border-b border-slate-200/50 dark:border-white/5 space-y-2">
        <span className="text-[10px] font-mono uppercase text-slate-400 dark:text-slate-500 block">Explore Iconic Animation Studios</span>
        <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-white/10">
          {POPULAR_STUDIOS.map((st) => {
            const isCurrent = st.id === currentStudio.id;
            return (
              <button
                key={st.id}
                onClick={() => setCurrentStudio(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                  isCurrent
                    ? 'bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white border-transparent shadow-md shadow-blue-500/15'
                    : isDark
                    ? 'bg-white/3 border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                    : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {st.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
        {/* Left Column: AI-generated Studio History & Statistics */}
        <div className="lg:col-span-1 space-y-6">
          {/* Studio Statistics Card */}
          <div className={`p-5 rounded-2xl border ${
            isDark ? 'bg-white/3 border-white/5' : 'bg-slate-50 border-slate-200/50'
          }`}>
            <div className="flex items-center gap-2 mb-4">
              <BarChart2 className="w-4 h-4 text-blue-500 dark:text-fuchsia-400" />
              <h3 className={`font-sans font-bold text-xs uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                Dynamic Studio Metrics
              </h3>
            </div>

            {isLoading ? (
              <div className="space-y-4 py-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex justify-between items-center animate-pulse">
                    <div className="h-3 bg-slate-300 dark:bg-white/10 rounded w-1/3"></div>
                    <div className="h-4 bg-slate-300 dark:bg-white/10 rounded w-1/4"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200/30 dark:border-white/5 pb-2.5">
                  <span className="text-xs text-slate-400 dark:text-slate-400">Average Adaptation Score</span>
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-current text-yellow-500" />
                    <span className={`text-xs font-mono font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                      {averageScore}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-b border-slate-200/30 dark:border-white/5 pb-2.5">
                  <span className="text-xs text-slate-400 dark:text-slate-400">Primary Core Genre</span>
                  <span className={`text-xs font-sans font-bold text-blue-500 dark:text-fuchsia-400`}>
                    {mostFrequentGenre}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-1">
                  <span className="text-xs text-slate-400 dark:text-slate-400">Highest Score Work</span>
                  <span className={`text-xs font-sans font-bold truncate max-w-[150px] ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    {studioWorks[0]?.title_english || studioWorks[0]?.title || 'N/A'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* AI-Generated Studio History Column */}
          <div className={`p-5 rounded-2xl border relative overflow-hidden ${
            isDark ? 'bg-gradient-to-tr from-[#0b0c15] to-[#121424] border-white/5' : 'bg-gradient-to-tr from-blue-50/20 to-fuchsia-50/20 border-slate-200/50'
          }`}>
            <div className="flex items-center gap-2 mb-3.5">
              <History className="w-4 h-4 text-blue-500 dark:text-fuchsia-400" />
              <h3 className={`font-sans font-bold text-xs uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                Studio Legacy & History
              </h3>
            </div>

            {isHistoryLoading ? (
              <div className="space-y-3 py-1">
                <div className="h-3 bg-slate-300 dark:bg-white/10 rounded w-full animate-pulse"></div>
                <div className="h-3 bg-slate-300 dark:bg-white/10 rounded w-5/6 animate-pulse"></div>
                <div className="h-3 bg-slate-300 dark:bg-white/10 rounded w-11/12 animate-pulse"></div>
                <div className="h-3 bg-slate-300 dark:bg-white/10 rounded w-3/4 animate-pulse"></div>
                <div className="h-3 bg-slate-300 dark:bg-white/10 rounded w-full animate-pulse"></div>
              </div>
            ) : (
              <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 text-justify">
                {historyNarrative.split('\n\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}

            <div className="absolute top-2 right-2 opacity-5 pointer-events-none">
              <Building2 className="w-24 h-24 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Right Columns: Studio Masterpieces Catalog Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className={`font-sans font-bold text-xs uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Top Masterpieces Produced By {currentStudio.name}
            </h3>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase">
              {studioWorks.length} Titles Found
            </span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" id="studio-loading-grid">
              {[1, 2, 3, 4, 6].map((i) => (
                <div key={i} className="animate-pulse space-y-3">
                  <div className="h-44 bg-slate-300 dark:bg-white/5 rounded-2xl w-full"></div>
                  <div className="h-3 bg-slate-300 dark:bg-white/5 rounded w-3/4 mx-auto"></div>
                </div>
              ))}
            </div>
          ) : errorMsg ? (
            <div className="text-center py-12 p-6 bg-rose-500/5 border border-rose-500/10 rounded-2xl space-y-3">
              <p className="text-xs text-rose-500">{errorMsg}</p>
            </div>
          ) : studioWorks.length === 0 ? (
            <div className="text-center py-12 p-6 bg-slate-100/50 dark:bg-white/3 border border-slate-200 dark:border-white/5 rounded-2xl text-xs text-slate-400">
              No works recorded in catalog database for this studio.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" id="studio-works-grid">
              {studioWorks.map((anime) => {
                const animeTitle = anime.title_english || anime.title;
                const imageUrl = anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url || '';
                return (
                  <motion.div
                    key={anime.mal_id}
                    whileHover={{ scale: 1.025, translateY: -2 }}
                    className={`cursor-pointer overflow-hidden rounded-2xl border flex flex-col group transition-all duration-300 ${
                      isDark 
                        ? 'bg-white/3 border-white/5 hover:border-fuchsia-500/30' 
                        : 'bg-slate-50 border-slate-200/60 hover:border-blue-500/40 hover:shadow-md hover:shadow-slate-100'
                    }`}
                    onClick={() => onSelectAnime(anime)}
                  >
                    <div className="h-44 w-full overflow-hidden relative bg-slate-900/50">
                      <img 
                        src={imageUrl} 
                        alt={animeTitle} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      
                      {anime.score && (
                        <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 backdrop-blur-md px-1.5 py-0.5 rounded-lg text-[9px] font-bold text-yellow-400">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          <span>{anime.score.toFixed(1)}</span>
                        </div>
                      )}

                      {anime.type && (
                        <div className="absolute bottom-2 right-2 bg-gradient-to-r from-blue-500 to-fuchsia-500 px-1.5 py-0.5 rounded-md text-[8px] font-bold text-white uppercase tracking-wider">
                          {anime.type}
                        </div>
                      )}
                    </div>
                    
                    <div className="p-3 flex-grow flex flex-col justify-between">
                      <h4 className={`text-xs font-bold line-clamp-2 leading-snug group-hover:text-blue-500 dark:group-hover:text-fuchsia-400 transition-colors ${
                        isDark ? 'text-slate-200' : 'text-slate-800'
                      }`}>
                        {animeTitle}
                      </h4>
                      <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 block mt-1.5">
                        {anime.aired?.string ? anime.aired.string.split(' to ')[0] : 'TBA'}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
