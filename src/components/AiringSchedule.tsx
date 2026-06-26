import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Calendar, Star, Play, Clock, ChevronRight } from 'lucide-react';
import { JikanAnime } from '../types';
import { fetchJikan } from '../lib/cache';

interface AiringScheduleProps {
  onSelect: (anime: JikanAnime) => void;
  theme: 'light' | 'dark';
}

const WEEKDAYS = [
  { id: 'monday', label: 'Mon' },
  { id: 'tuesday', label: 'Tue' },
  { id: 'wednesday', label: 'Wed' },
  { id: 'thursday', label: 'Thu' },
  { id: 'friday', label: 'Fri' },
  { id: 'saturday', label: 'Sat' },
  { id: 'sunday', label: 'Sun' },
];

export default function AiringSchedule({ onSelect, theme }: AiringScheduleProps) {
  const [scheduleData, setScheduleData] = useState<JikanAnime[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Default active day is today's weekday name
  const [activeDay, setActiveDay] = useState<string>(() => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const index = new Date().getDay();
    return days[index];
  });

  useEffect(() => {
    setIsLoading(true);
    setErrorMsg(null);
    
    // We fetch the upcoming schedules from Jikan
    fetchJikan<JikanAnime[]>('/schedules')
      .then((data) => {
        setScheduleData(data || []);
      })
      .catch((err) => {
        console.error('Error fetching airing schedules:', err);
        setErrorMsg('Failed to fetch schedules. Please try again.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  // Filtering airing anime matching the selected weekday
  const filteredAnime = scheduleData.filter((anime) => {
    if (!anime.broadcast || !anime.broadcast.day) return false;
    const dayName = anime.broadcast.day.toLowerCase().trim();
    
    // Support matching "Mondays" or "Monday" with our weekday id (monday)
    return dayName.includes(activeDay);
  });

  return (
    <div className="space-y-6" id="airing-schedule-container">
      {/* Weekday Switcher */}
      <div className={`p-1.5 rounded-2xl flex items-center justify-between gap-1 border overflow-x-auto scrollbar-hide shrink-0 ${
        theme === 'light' ? 'bg-slate-150 border-slate-200' : 'bg-white/5 border-white/5'
      }`} id="schedule-weekday-bar">
        {WEEKDAYS.map((day) => {
          const isActive = activeDay === day.id;
          return (
            <button
              key={day.id}
              onClick={() => setActiveDay(day.id)}
              className={`flex-grow px-3.5 py-3 rounded-xl text-xs font-extrabold tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-250 hover:bg-slate-100/20 dark:hover:bg-white/5'
              }`}
              id={`day-tab-${day.id}`}
            >
              {day.label}
            </button>
          );
        })}
      </div>

      {/* Loading Block */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin text-blue-500 dark:text-fuchsia-400" />
          <span className="text-xs font-mono uppercase tracking-widest">Retrieving global airing grids...</span>
        </div>
      )}

      {/* Error Block */}
      {errorMsg && !isLoading && (
        <div className="text-center py-16 text-slate-400 max-w-md mx-auto space-y-3">
          <p className="text-sm font-sans">{errorMsg}</p>
        </div>
      )}

      {/* Schedule Listing */}
      {!isLoading && !errorMsg && (
        <div className="space-y-3.5">
          {filteredAnime.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/10 border border-slate-850 rounded-2xl max-w-lg mx-auto p-6 space-y-3">
              <Calendar className="w-10 h-10 text-slate-700 mx-auto" />
              <h4 className="font-sans font-bold text-slate-300 text-sm tracking-wide uppercase">No Scheduled Airings</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-normal">
                There are no major titles scheduled to broadcast on {activeDay}s according to the Jikan DB.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {filteredAnime.map((anime) => {
                  const animeTitle = anime.title_english || anime.title;
                  const coverImg = anime.images?.webp?.large_image_url || anime.images?.jpg?.image_url || '';
                  return (
                    <motion.div
                      key={anime.mal_id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileHover={{ scale: 1.015 }}
                      className="bg-white/95 dark:bg-slate-900/90 border border-slate-200/60 dark:border-white/5 p-4 rounded-2xl flex gap-4 hover:border-blue-500/50 dark:hover:border-fuchsia-500/30 transition-all cursor-pointer group shadow-sm"
                      onClick={() => onSelect(anime)}
                      id={`schedule-item-${anime.mal_id}`}
                    >
                      {/* Image Thumbnail */}
                      <div className="w-20 h-28 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-white/5 relative">
                        <img
                          src={coverImg}
                          alt={animeTitle}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                        {anime.score && (
                          <div className="absolute top-1.5 left-1.5 flex items-center gap-0.5 bg-black/80 px-1.5 py-0.5 rounded-md text-[9px] font-bold text-yellow-400 shadow">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            <span>{anime.score.toFixed(1)}</span>
                          </div>
                        )}
                      </div>

                      {/* Info Panel */}
                      <div className="flex-grow flex flex-col justify-between min-w-0 py-1">
                        <div className="space-y-1.5">
                          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base line-clamp-1 group-hover:text-blue-500 dark:group-hover:text-fuchsia-400 transition-colors leading-tight">
                            {animeTitle}
                          </h4>
                          <div className="flex flex-wrap gap-1">
                            {anime.genres?.slice(0, 2).map((g) => (
                              <span
                                key={g.mal_id}
                                className="text-[9px] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 font-sans"
                              >
                                {g.name}
                              </span>
                            ))}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {anime.synopsis || 'No synopsis broadcast logs available.'}
                          </p>
                        </div>

                        {/* Broadcast Details */}
                        <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-2 mt-1">
                          <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500 text-[10px] font-mono">
                            <Clock className="w-3.5 h-3.5 text-blue-500 dark:text-fuchsia-400" />
                            <span>{anime.broadcast.time || 'TBA'} ({anime.broadcast.timezone || 'JST'})</span>
                          </div>
                          
                          <div className="flex items-center gap-1 text-blue-500 dark:text-fuchsia-400 font-extrabold text-[10px] uppercase tracking-wider group-hover:translate-x-0.5 transition-transform">
                            <span>Open Info</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
