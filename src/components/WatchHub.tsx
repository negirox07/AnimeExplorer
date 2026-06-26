import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Loader2, Play, Tv, MessageSquare, Star, ExternalLink, Flame } from 'lucide-react';
import { fetchJikan } from '../lib/cache';

interface WatchHubProps {
  onSelectAnime: (malId: number) => void;
  theme: 'light' | 'dark';
}

export default function WatchHub({ onSelectAnime, theme }: WatchHubProps) {
  const [activeSubTab, setActiveSubTab] = useState<'promos' | 'episodes' | 'reviews'>('promos');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [promos, setPromos] = useState<any[]>([]);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);

  useEffect(() => {
    setIsLoading(true);
    setErrorMsg(null);

    let endpoint = '';
    if (activeSubTab === 'promos') endpoint = '/watch/promos';
    else if (activeSubTab === 'episodes') endpoint = '/watch/episodes';
    else if (activeSubTab === 'reviews') endpoint = '/reviews/anime';

    fetchJikan<any>(endpoint)
      .then((res) => {
        // Handle unwrap
        const list = Array.isArray(res) ? res : (res?.data || res || []);
        if (activeSubTab === 'promos') setPromos(list);
        else if (activeSubTab === 'episodes') setEpisodes(list);
        else if (activeSubTab === 'reviews') setReviews(list);
      })
      .catch((err) => {
        console.error(`Error fetching ${activeSubTab}:`, err);
        setErrorMsg(`Unable to load ${activeSubTab}. Please try again later.`);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [activeSubTab]);

  return (
    <div className="space-y-6" id="watch-hub-container">
      {/* Sub tabs bar */}
      <div className="flex border-b border-slate-200/60 dark:border-white/5 bg-slate-100/40 dark:bg-slate-950 p-1.5 rounded-2xl gap-2 overflow-x-auto scrollbar-hide shrink-0">
        {[
          { id: 'promos', label: 'Official Teasers (PVs)', icon: Play },
          { id: 'episodes', label: 'Episode Releases', icon: Tv },
          { id: 'reviews', label: 'Global Fan Reviews', icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-slate-900 text-blue-500 dark:text-fuchsia-400 shadow'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Loading Block */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin text-blue-500 dark:text-fuchsia-400" />
          <span className="text-xs font-mono uppercase tracking-widest">Scanning media archives...</span>
        </div>
      )}

      {/* Error Block */}
      {errorMsg && !isLoading && (
        <div className="text-center py-16 text-slate-400">
          <p className="text-sm font-sans">{errorMsg}</p>
        </div>
      )}

      {/* Main Content Displays */}
      {!isLoading && !errorMsg && (
        <div className="space-y-4">
          {/* Sub-tab 1: PROMOS */}
          {activeSubTab === 'promos' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {promos.slice(0, 15).map((promo, idx) => {
                const anime = promo.entry;
                const youtubeImg = promo.trailer?.images?.maximum_image_url || promo.trailer?.images?.large_image_url || anime.images?.jpg?.large_image_url || '';
                const title = anime.title;
                const promoTitle = promo.title || 'Official PV';
                return (
                  <motion.div
                    key={idx}
                    whileHover={{ scale: 1.015 }}
                    className="bg-white/95 dark:bg-slate-900/95 border border-slate-200/50 dark:border-white/5 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between group"
                  >
                    <div className="h-[160px] w-full relative overflow-hidden bg-slate-150 dark:bg-slate-950">
                      <img src={youtubeImg} alt={title} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-all">
                        <a
                          href={promo.trailer?.url || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg hover:bg-rose-500 transition-colors cursor-pointer"
                        >
                          <Play className="w-6 h-6 fill-current text-white translate-x-0.5" />
                        </a>
                      </div>
                      <div className="absolute bottom-2.5 left-2.5 bg-black/75 backdrop-blur-md px-2 py-0.5 rounded text-[8px] font-mono font-bold text-yellow-400 uppercase tracking-widest">
                        {promoTitle}
                      </div>
                    </div>
                    <div className="p-3.5 flex-grow flex flex-col justify-between">
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm line-clamp-1">
                          {title}
                        </h4>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                          Watch on YouTube
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Sub-tab 2: EPISODES */}
          {activeSubTab === 'episodes' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {episodes.slice(0, 16).map((item, idx) => {
                const anime = item.entry;
                const title = anime.title;
                const cover = anime.images?.webp?.large_image_url || anime.images?.jpg?.image_url || '';
                return (
                  <div
                    key={idx}
                    className="bg-white/95 dark:bg-slate-900/95 border border-slate-200/60 dark:border-white/5 p-4 rounded-2xl flex gap-4 hover:border-blue-500/50 dark:hover:border-fuchsia-500/30 transition-all shadow-sm"
                  >
                    <div className="w-16 h-24 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-950">
                      <img src={cover} alt={title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div className="flex-grow flex flex-col justify-between min-w-0">
                      <div>
                        <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-xs sm:text-sm truncate">
                          {title}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-mono block mt-1">Recently Released Episodes</span>
                      </div>
                      <div className="flex gap-2.5 flex-wrap pt-2">
                        {item.episodes?.slice(0, 3).map((ep: any) => (
                          <a
                            key={ep.mal_id}
                            href={ep.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-950/40 border border-blue-100 dark:border-blue-900/30 text-blue-600 dark:text-blue-400 px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-bold cursor-pointer"
                          >
                            <span>EP {ep.mal_id}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sub-tab 3: REVIEWS */}
          {activeSubTab === 'reviews' && (
            <div className="space-y-4">
              {reviews.slice(0, 8).map((rev, idx) => {
                const anime = rev.entry;
                const cover = anime?.images?.webp?.large_image_url || anime?.images?.jpg?.image_url || '';
                return (
                  <div
                    key={idx}
                    className="bg-white/95 dark:bg-slate-900/95 border border-slate-200/60 dark:border-white/5 p-5 rounded-2xl flex flex-col sm:flex-row gap-5 hover:border-blue-500/30 transition-all shadow-sm"
                  >
                    {/* Cover */}
                    {anime && (
                      <div className="w-20 h-28 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-white/5 relative mx-auto sm:mx-0">
                        <img src={cover} alt={anime.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                    )}
                    
                    {/* Review text column */}
                    <div className="flex-grow min-w-0 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start flex-wrap gap-2">
                          <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm line-clamp-1">
                            {anime?.title || 'Unknown Anime'}
                          </h4>
                          <div className="flex items-center gap-1 px-2.5 py-0.5 bg-yellow-100 dark:bg-yellow-950/40 text-yellow-700 dark:text-yellow-400 font-bold rounded-full text-[10px]">
                            <Star className="w-3 h-3 fill-current" />
                            <span>{rev.score || 'N/A'} MAL Rating</span>
                          </div>
                        </div>
                        <p className="text-slate-650 dark:text-slate-300 text-xs line-clamp-3 italic leading-relaxed">
                          {rev.review || 'No review synopsis available.'}
                        </p>
                      </div>

                      {/* Author row */}
                      <div className="flex justify-between items-center border-t border-slate-100 dark:border-white/5 pt-3.5 mt-3 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                        <div className="flex gap-2">
                          <span>By <strong className="text-blue-500 dark:text-fuchsia-400">{rev.user?.username || 'MAL Reviewer'}</strong></span>
                          <span>•</span>
                          <span>{new Date(rev.date).toLocaleDateString()}</span>
                        </div>
                        {rev.url && (
                          <a
                            href={rev.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-500 dark:text-fuchsia-400 font-bold hover:underline cursor-pointer"
                          >
                            <span>Read Full</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
