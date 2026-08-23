import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Star,
  Tv,
  Users,
  Film,
  Calendar,
  Clock,
  ExternalLink,
  MessageSquare,
  AlarmClock,
  Heart,
  Loader2,
  AlertCircle,
  Check,
  Newspaper,
  BarChart3,
  Compass,
  Sparkles,
  Hash,
  GitBranch,
  Play,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { JikanAnime, AnimeCharacter, ViewingReminder, JikanCharacterBrief } from '../types';
import { fetchJikan } from '../lib/cache';
import ReviewSystem from './ReviewSystem';
import { renderTextWithGlossary } from './GlossaryTooltip';

interface AnimeDetailsProps {
  anime: JikanAnime;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent, anime: JikanAnime) => void;
  onAddReminder: (reminder: Omit<ViewingReminder, 'id' | 'active'>) => void;
  isOnline: boolean;
  onSelectStudio?: (studio: { id: number; name: string }) => void;
  onSelectCharacter?: (character: JikanCharacterBrief) => void;
}

export default function AnimeDetails({
  anime,
  onClose,
  isFavorite,
  onToggleFavorite,
  onAddReminder,
  isOnline,
  onSelectStudio,
  onSelectCharacter
}: AnimeDetailsProps) {
  const [activeTab, setActiveTab] = useState<
    'info' | 'characters' | 'episodes' | 'relations' | 'news' | 'statistics' | 'recommendations' | 'schedule' | 'reviews'
  >('info');
  const [isSynopsisExpanded, setIsSynopsisExpanded] = useState(false);

  const [characters, setCharacters] = useState<AnimeCharacter[]>([]);
  const [charsLoading, setCharsLoading] = useState(false);
  const [charsError, setCharsError] = useState<string | null>(null);

  const [episodes, setEpisodes] = useState<any[]>([]);
  const [episodesLoading, setEpisodesLoading] = useState(false);
  const [episodesError, setEpisodesError] = useState<string | null>(null);

  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [recsLoading, setRecsLoading] = useState(false);
  const [recsError, setRecsError] = useState<string | null>(null);

  const [relations, setRelations] = useState<any[]>([]);
  const [relationsLoading, setRelationsLoading] = useState(false);
  const [relationsError, setRelationsError] = useState<string | null>(null);

  const [news, setNews] = useState<any[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);

  const [statistics, setStatistics] = useState<any | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  const [streaming, setStreaming] = useState<any[]>([]);
  const [streamingLoading, setStreamingLoading] = useState(false);

  // Watch reminder state
  const [reminderEpisode, setReminderEpisode] = useState<number>(1);
  const [reminderDate, setReminderDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [reminderTime, setReminderTime] = useState<string>('20:00');
  const [reminderSuccess, setReminderSuccess] = useState(false);

  // Lazy Fetch Tab Specific Data
  useEffect(() => {
    if (activeTab === 'characters' && characters.length === 0) {
      setCharsLoading(true);
      setCharsError(null);
      fetchJikan<AnimeCharacter[]>(`/anime/${anime.mal_id}/characters`)
        .then((data) => {
          setCharacters(data.slice(0, 12)); // Take first 12 characters
        })
        .catch((err) => {
          console.error('Error fetching characters', err);
          setCharsError('Failed to fetch characters.');
        })
        .finally(() => {
          setCharsLoading(false);
        });
    }

    if (activeTab === 'episodes' && episodes.length === 0) {
      setEpisodesLoading(true);
      setEpisodesError(null);
      fetchJikan<any[]>(`/anime/${anime.mal_id}/episodes`)
        .then((data) => setEpisodes(data || []))
        .catch((err) => {
          console.error('Error fetching episodes', err);
          setEpisodesError('Failed to fetch episodes list.');
        })
        .finally(() => setEpisodesLoading(false));
    }

    if (activeTab === 'recommendations' && recommendations.length === 0) {
      setRecsLoading(true);
      setRecsError(null);
      fetchJikan<any[]>(`/anime/${anime.mal_id}/recommendations`)
        .then((data) => setRecommendations(data || []))
        .catch((err) => {
          console.error('Error fetching recommendations', err);
          setRecsError('Failed to fetch recommendations.');
        })
        .finally(() => setRecsLoading(false));
    }

    if (activeTab === 'relations' && relations.length === 0) {
      setRelationsLoading(true);
      setRelationsError(null);
      fetchJikan<any[]>(`/anime/${anime.mal_id}/relations`)
        .then((data) => setRelations(data || []))
        .catch((err) => {
          console.error('Error fetching relations', err);
          setRelationsError('Failed to fetch related titles.');
        })
        .finally(() => setRelationsLoading(false));
    }

    if (activeTab === 'news' && news.length === 0) {
      setNewsLoading(true);
      setNewsError(null);
      fetchJikan<any[]>(`/anime/${anime.mal_id}/news`)
        .then((data) => setNews(data || []))
        .catch((err) => {
          console.error('Error fetching news', err);
          setNewsError('Failed to fetch news headlines.');
        })
        .finally(() => setNewsLoading(false));
    }

    if (activeTab === 'statistics' && !statistics) {
      setStatsLoading(true);
      setStatsError(null);
      fetchJikan<any>(`/anime/${anime.mal_id}/statistics`)
        .then((data) => setStatistics(data))
        .catch((err) => {
          console.error('Error fetching statistics', err);
          setStatsError('Failed to fetch statistics.');
        })
        .finally(() => setStatsLoading(false));
    }
  }, [activeTab, anime.mal_id, characters.length, episodes.length, recommendations.length, relations.length, news.length, statistics]);

  // Fetch Streaming info
  useEffect(() => {
    if (activeTab === 'info' && streaming.length === 0) {
      setStreamingLoading(true);
      fetchJikan<any[]>(`/anime/${anime.mal_id}/streaming`)
        .then((data) => setStreaming(data || []))
        .catch(() => {})
        .finally(() => setStreamingLoading(false));
    }
  }, [activeTab, anime.mal_id]);

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const isoString = new Date(`${reminderDate}T${reminderTime}`).toISOString();
    
    onAddReminder({
      animeId: anime.mal_id,
      animeTitle: anime.title_english || anime.title,
      animeImage: anime.images?.jpg?.image_url || '',
      episodeNumber: reminderEpisode,
      reminderTime: isoString,
    });

    setReminderSuccess(true);
    setTimeout(() => {
      setReminderSuccess(false);
    }, 4000);
  };

  const animeTitle = anime.title_english || anime.title;
  const originalTitle = anime.title_japanese || anime.title;
  const coverUrl = anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url || '';

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto" id={`anime-details-modal-${anime.mal_id}`}>
      {/* Black Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/85 backdrop-blur-md cursor-zoom-out"
      />

      {/* Modal Window Container */}
      <div className="flex min-h-screen items-center justify-center p-3 sm:p-6 md:p-10 relative pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 180 }}
          className="w-full max-w-4xl bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/5 rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.08)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] flex flex-col md:flex-row pointer-events-auto relative"
          id="details-modal-window"
        >
          {/* Cover Art Left */}
          <div className="w-full md:w-1/3 shrink-0 relative bg-slate-100 dark:bg-slate-950">
            <div className="h-[250px] md:h-full relative overflow-hidden">
              <img
                src={coverUrl}
                alt={animeTitle}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                id="details-poster-image"
              />
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/80 via-black/40 md:via-transparent to-transparent" />
              
              {/* Floating Quick Stats */}
              <div className="absolute bottom-4 left-4 right-4 flex gap-2 flex-wrap md:flex-col md:gap-2.5">
                {anime.score && (
                  <div className="flex items-center gap-1.5 bg-black/85 border border-yellow-500/40 text-yellow-400 font-bold px-3 py-1.5 rounded-full text-xs w-fit shadow-md">
                    <Star className="w-4 h-4 fill-current" />
                    <span>{anime.score} MAL</span>
                  </div>
                )}
                {anime.rank && (
                  <div className="bg-black/85 border border-fuchsia-500/30 text-fuchsia-300 font-mono font-bold px-3 py-1.5 rounded-full text-xs w-fit shadow-md">
                    Ranked #{anime.rank}
                  </div>
                )}
                {anime.popularity && (
                  <div className="bg-black/85 border border-blue-500/30 text-blue-300 font-mono font-bold px-3 py-1.5 rounded-full text-xs w-fit shadow-md">
                    Popularity #{anime.popularity}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details & Information Right */}
          <div className="flex-grow flex flex-col h-full md:max-h-[85vh] overflow-y-auto min-w-0">
            {/* Modal Header Controls */}
            <div className="sticky top-0 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl p-5 border-b border-slate-200/80 dark:border-white/5 flex justify-between items-center z-10">
              <div className="min-w-0 pr-4">
                <h2 className="font-sans font-extrabold text-lg sm:text-xl text-slate-800 dark:text-slate-100 tracking-tight leading-tight truncate">
                  {animeTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-sans italic truncate mt-0.5">{originalTitle}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Favorite Toggle button */}
                <button
                  onClick={(e) => onToggleFavorite(e, anime)}
                  className={`p-2.5 rounded-full border transition-all cursor-pointer ${
                    isFavorite
                      ? 'bg-rose-50 dark:bg-rose-950/45 border-rose-400 text-rose-500 dark:text-rose-400 scale-105 shadow-sm'
                      : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100'
                  }`}
                  id="details-favorite-toggle"
                >
                  <Heart className={`w-4.5 h-4.5 ${isFavorite ? 'fill-current text-rose-500' : ''}`} />
                </button>

                {/* Close Button */}
                <button
                  onClick={onClose}
                  className="p-2.5 rounded-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 cursor-pointer transition-colors"
                  id="details-close-btn"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Navigation Tabs - Horizontally Scrollable */}
            <div className="flex border-b border-slate-200/80 dark:border-white/5 bg-white/80 dark:bg-slate-950 px-5 overflow-x-auto shrink-0 scrollbar-hide">
              {[
                { id: 'info', label: 'Synopsis', icon: Film },
                { id: 'characters', label: 'Characters', icon: Users },
                { id: 'episodes', label: 'Episodes', icon: Hash },
                { id: 'relations', label: 'Relations', icon: GitBranch },
                { id: 'news', label: 'News', icon: Newspaper },
                { id: 'statistics', label: 'Statistics', icon: BarChart3 },
                { id: 'recommendations', label: 'Recommendations', icon: Sparkles },
                { id: 'schedule', label: 'Schedule Watch', icon: AlarmClock },
                { id: 'reviews', label: 'Reviews', icon: MessageSquare },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-1.5 py-3.5 px-3 border-b-2 font-sans text-[10px] tracking-wider uppercase font-bold transition-all whitespace-nowrap cursor-pointer ${
                      activeTab === tab.id
                        ? 'border-blue-500 dark:border-fuchsia-500 text-blue-600 dark:text-fuchsia-400 bg-blue-50/20 dark:bg-fuchsia-950/10'
                        : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100/20 dark:hover:bg-white/5'
                    }`}
                    id={`details-tab-${tab.id}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Display Area */}
            <div className="p-6 flex-grow overflow-y-auto">
              {/* TAB 1: Synopsis */}
              {activeTab === 'info' && (
                <div className="space-y-6" id="tab-content-info">
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Synopsis</h3>
                    {anime.synopsis ? (
                      <div className="relative">
                        <motion.div
                          initial={false}
                          animate={{ 
                            height: isSynopsisExpanded || anime.synopsis.length <= 280 ? 'auto' : 96 
                          }}
                          transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
                          className="overflow-hidden relative"
                        >
                          <p className="text-slate-700 dark:text-slate-300 font-sans text-sm leading-relaxed whitespace-pre-line text-justify pb-1">
                            {renderTextWithGlossary(anime.synopsis)}
                          </p>
                          
                          {/* Premium fade out effect when collapsed */}
                          {!isSynopsisExpanded && anime.synopsis.length > 280 && (
                            <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white dark:from-slate-950 to-transparent pointer-events-none" />
                          )}
                        </motion.div>

                        {/* Read More / Read Less button */}
                        {anime.synopsis.length > 280 && (
                          <button
                            onClick={() => setIsSynopsisExpanded(!isSynopsisExpanded)}
                            className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-blue-500 dark:text-fuchsia-400 hover:text-blue-600 dark:hover:text-fuchsia-300 transition-colors focus:outline-none cursor-pointer"
                            id="btn-synopsis-toggle"
                          >
                            <span>{isSynopsisExpanded ? 'Read Less' : 'Read More'}</span>
                            {isSynopsisExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="text-slate-500 dark:text-slate-400 font-sans text-sm italic">
                        No synopsis available for this title.
                      </p>
                    )}
                  </div>

                  {/* Fact Sheet Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-50/80 dark:bg-white/5 p-4 rounded-2xl border border-slate-200/60 dark:border-white/5">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase block">Format</span>
                      <span className="text-xs text-slate-800 dark:text-slate-200 font-sans font-bold">{anime.type || 'N/A'}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase block">Episodes</span>
                      <span className="text-xs text-slate-800 dark:text-slate-200 font-sans font-bold">
                        {anime.episodes ? `${anime.episodes} episodes` : 'Continuous / Unknown'}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase block">Status</span>
                      <span className="text-xs text-slate-800 dark:text-slate-200 font-sans font-bold">{anime.status || 'N/A'}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase block">Season</span>
                      <span className="text-xs text-slate-800 dark:text-slate-200 font-sans font-bold uppercase">
                        {anime.season && anime.year ? `${anime.season} ${anime.year}` : 'TBA'}
                      </span>
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase block">Studios</span>
                      {anime.studios && anime.studios.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 mt-0.5">
                          {anime.studios.map((s) => (
                            <button
                              key={s.mal_id}
                              onClick={() => {
                                if (onSelectStudio) {
                                  onSelectStudio({ id: s.mal_id, name: s.name });
                                  onClose();
                                }
                              }}
                              className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:border-blue-500 hover:text-blue-500 dark:hover:border-fuchsia-400 dark:hover:text-fuchsia-400 text-xs font-sans font-bold transition-all cursor-pointer text-slate-700 dark:text-slate-300"
                              title={`View ${s.name} Studio Profile`}
                            >
                              {s.name}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-800 dark:text-slate-200 font-sans font-bold block">N/A</span>
                      )}
                    </div>
                  </div>

                  {/* Streaming Platforms */}
                  {streaming.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Available Streaming Networks</h3>
                      <div className="flex gap-2.5 flex-wrap">
                        {streaming.map((stream, idx) => (
                          <a
                            key={idx}
                            href={stream.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-white/5 border border-slate-200/50 dark:border-white/5 hover:border-blue-500 dark:hover:border-fuchsia-500/40 rounded-xl text-xs text-slate-700 dark:text-slate-300 font-sans font-bold transition-all shadow-sm group"
                          >
                            <Play className="w-3.5 h-3.5 fill-current text-blue-500 dark:text-fuchsia-400" />
                            <span>{stream.name}</span>
                            <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-blue-500 dark:group-hover:text-fuchsia-400 transition-colors" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Trailer Button */}
                  {anime.trailer?.url && (
                    <div className="pt-2">
                      <a
                        href={anime.trailer.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs tracking-wider uppercase transition-colors shadow-md cursor-pointer"
                        id="watch-trailer-link"
                      >
                        <Tv className="w-4 h-4" />
                        <span>Watch Trailer on YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: Characters */}
              {activeTab === 'characters' && (
                <div className="space-y-4" id="tab-content-characters">
                  {charsLoading && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                      <span className="text-xs font-mono">Retrieving character profiles...</span>
                    </div>
                  )}

                  {charsError && (
                    <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-center gap-2">
                      <AlertCircle className="w-10 h-10 text-rose-500" />
                      <p className="text-sm font-sans">{charsError}</p>
                    </div>
                  )}

                  {!charsLoading && !charsError && characters.length === 0 && (
                    <div className="text-center py-12 text-slate-400 text-sm">No character data available.</div>
                  )}

                  {!charsLoading && !charsError && characters.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {characters.map((char) => {
                        const cImg = char.character.images?.jpg?.image_url || char.character.images?.webp?.image_url || '';
                        return (
                          <button
                            key={char.character.mal_id}
                            onClick={() => onSelectCharacter?.(char.character)}
                            disabled={!onSelectCharacter}
                            className="text-left bg-slate-50 dark:bg-white/5 p-2.5 rounded-xl border border-slate-200/60 dark:border-white/5 flex gap-3 hover:border-blue-400/50 dark:hover:border-fuchsia-500/20 transition-all group disabled:cursor-default"
                          >
                            <div className="w-11 h-14 rounded overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-white/5">
                              <img src={cImg} alt={char.character.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                            <div className="min-w-0 flex flex-col justify-center">
                              <span className="font-bold text-slate-800 dark:text-slate-200 text-xs truncate group-hover:text-blue-500 dark:group-hover:text-fuchsia-300 transition-colors">
                                {char.character.name}
                              </span>
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5 uppercase tracking-wide">
                                {char.role}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Episodes */}
              {activeTab === 'episodes' && (
                <div className="space-y-4" id="tab-content-episodes">
                  {episodesLoading && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                      <span className="text-xs font-mono">Retrieving episode guide...</span>
                    </div>
                  )}
                  {episodesError && (
                    <div className="text-center py-12 text-slate-400">
                      <p className="text-sm font-sans">{episodesError}</p>
                    </div>
                  )}
                  {!episodesLoading && !episodesError && episodes.length === 0 && (
                    <div className="text-center py-12 text-slate-400 text-sm">No episode list available.</div>
                  )}
                  {!episodesLoading && !episodesError && episodes.length > 0 && (
                    <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-2">
                      {episodes.map((ep) => (
                        <div
                          key={ep.mal_id}
                          className="flex items-center justify-between bg-slate-50 dark:bg-white/5 p-3.5 rounded-xl border border-slate-200/60 dark:border-white/5 hover:border-blue-400/50 dark:hover:border-fuchsia-500/20 transition-all"
                        >
                          <div className="flex gap-3.5 items-center min-w-0">
                            <span className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-fuchsia-950/40 text-blue-600 dark:text-fuchsia-400 text-xs font-mono font-bold flex items-center justify-center shrink-0 shadow-sm">
                              #{ep.mal_id}
                            </span>
                            <div className="min-w-0">
                              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs truncate">
                                {ep.title || `Episode ${ep.mal_id}`}
                              </h4>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                                {ep.title_romanji ? `${ep.title_romanji} ` : ''}
                                {ep.aired ? `• Aired ${new Date(ep.aired).toLocaleDateString()}` : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {ep.filler && (
                              <span className="text-[9px] px-1.5 py-0.5 bg-yellow-100 dark:bg-yellow-950/40 text-yellow-700 dark:text-yellow-400 font-bold rounded-md font-sans">
                                Filler
                              </span>
                            )}
                            {ep.recap && (
                              <span className="text-[9px] px-1.5 py-0.5 bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 font-bold rounded-md font-sans">
                                Recap
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: Related Media (Relations) */}
              {activeTab === 'relations' && (
                <div className="space-y-4" id="tab-content-relations">
                  {relationsLoading && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                      <span className="text-xs font-mono">Tracing relational media tree...</span>
                    </div>
                  )}
                  {relationsError && (
                    <div className="text-center py-12 text-slate-400">
                      <p className="text-sm font-sans">{relationsError}</p>
                    </div>
                  )}
                  {!relationsLoading && !relationsError && relations.length === 0 && (
                    <div className="text-center py-12 text-slate-400 text-sm">No connected entries found in database.</div>
                  )}
                  {!relationsLoading && !relationsError && relations.length > 0 && (
                    <div className="space-y-4">
                      {relations.map((rel, idx) => (
                        <div key={idx} className="space-y-1.5">
                          <h4 className="text-[10px] font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                            {rel.relation}
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {rel.entry.map((ent: any) => (
                              <div
                                key={ent.mal_id}
                                className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-200/60 dark:border-white/5 flex justify-between items-center hover:border-blue-400/50 dark:hover:border-fuchsia-500/20 transition-all"
                              >
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate pr-2">
                                  {ent.name}
                                </span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400 font-mono font-bold shrink-0 uppercase">
                                  {ent.type}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: News Headlines */}
              {activeTab === 'news' && (
                <div className="space-y-4" id="tab-content-news">
                  {newsLoading && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                      <span className="text-xs font-mono">Scanning headlines...</span>
                    </div>
                  )}
                  {newsError && (
                    <div className="text-center py-12 text-slate-400">
                      <p className="text-sm font-sans">{newsError}</p>
                    </div>
                  )}
                  {!newsLoading && !newsError && news.length === 0 && (
                    <div className="text-center py-12 text-slate-400 text-sm">No recent headlines found.</div>
                  )}
                  {!newsLoading && !newsError && news.length > 0 && (
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                      {news.map((item, idx) => (
                        <a
                          key={idx}
                          href={item.forum_url}
                          target="_blank"
                          rel="noreferrer"
                          className="block bg-slate-50 dark:bg-white/5 p-4 rounded-xl border border-slate-200/60 dark:border-white/5 hover:border-blue-500/50 dark:hover:border-fuchsia-500/30 transition-all group cursor-pointer"
                        >
                          <div className="flex gap-4 items-start">
                            {item.images?.jpg?.image_url && (
                              <div className="w-16 h-16 rounded overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-white/5">
                                <img src={item.images.jpg.image_url} alt="news" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                            )}
                            <div className="min-w-0 flex-grow space-y-1">
                              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm line-clamp-1 group-hover:text-blue-500 dark:group-hover:text-fuchsia-400 transition-colors">
                                {item.title}
                              </h4>
                              <p className="text-slate-500 dark:text-slate-400 text-[11px] line-clamp-2 leading-relaxed">
                                {item.excerpt || 'Read details on the official forums...'}
                              </p>
                              <div className="flex gap-3 text-[10px] text-slate-400 dark:text-slate-500 font-mono pt-1">
                                <span>By {item.author_username}</span>
                                <span>•</span>
                                <span>{new Date(item.date).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: Statistics */}
              {activeTab === 'statistics' && (
                <div className="space-y-6" id="tab-content-stats">
                  {statsLoading && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                      <span className="text-xs font-mono">Aggregating user statistics...</span>
                    </div>
                  )}
                  {statsError && (
                    <div className="text-center py-12 text-slate-400">
                      <p className="text-sm font-sans">{statsError}</p>
                    </div>
                  )}
                  {!statsLoading && !statsError && !statistics && (
                    <div className="text-center py-12 text-slate-400 text-sm">No statistics data available.</div>
                  )}
                  {!statsLoading && !statsError && statistics && (
                    <div className="space-y-5">
                      {/* Watch States Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {[
                          { label: 'Watching', count: statistics.watching, color: 'bg-emerald-500' },
                          { label: 'Completed', count: statistics.completed, color: 'bg-blue-500' },
                          { label: 'On Hold', count: statistics.on_hold, color: 'bg-yellow-500' },
                          { label: 'Dropped', count: statistics.dropped, color: 'bg-rose-500' },
                          { label: 'Plan to Watch', count: statistics.plan_to_watch, color: 'bg-fuchsia-500' },
                          { label: 'Total Fans', count: statistics.total, color: 'bg-slate-500' },
                        ].map((item, idx) => (
                          <div key={idx} className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-200/60 dark:border-white/5 space-y-1 shadow-sm">
                            <div className="flex items-center gap-1.5">
                              <span className={`w-2 h-2 rounded-full ${item.color}`} />
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase">{item.label}</span>
                            </div>
                            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 block">
                              {item.count?.toLocaleString() || 'N/A'}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Score Breakdown */}
                      <div className="space-y-2.5 bg-slate-50/80 dark:bg-white/5 p-4 rounded-xl border border-slate-200/60 dark:border-white/5 shadow-sm">
                        <h4 className="text-[10px] font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase mb-2">
                          Score Distribution Breakdown
                        </h4>
                        <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                          {statistics.scores && [...statistics.scores].reverse().map((scoreObj: any) => (
                            <div key={scoreObj.score} className="flex items-center gap-3">
                              <span className="text-[11px] font-bold text-slate-400 w-12 text-right">
                                ⭐ {scoreObj.score}
                              </span>
                              <div className="flex-grow h-2 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-blue-500 to-fuchsia-500 rounded-full"
                                  style={{ width: `${scoreObj.percentage || 0}%` }}
                                />
                              </div>
                              <span className="text-[10px] font-mono text-slate-400 w-16 text-right">
                                {scoreObj.percentage?.toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: Similar Recommendations */}
              {activeTab === 'recommendations' && (
                <div className="space-y-4" id="tab-content-recs">
                  {recsLoading && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                      <span className="text-xs font-mono">Sifting recommended records...</span>
                    </div>
                  )}
                  {recsError && (
                    <div className="text-center py-12 text-slate-400">
                      <p className="text-sm font-sans">{recsError}</p>
                    </div>
                  )}
                  {!recsLoading && !recsError && recommendations.length === 0 && (
                    <div className="text-center py-12 text-slate-400 text-sm">No community recommendations found.</div>
                  )}
                  {!recsLoading && !recsError && recommendations.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {recommendations.slice(0, 12).map((rec, idx) => {
                        const recAnime = rec.entry;
                        const rImg = recAnime.images?.jpg?.image_url || recAnime.images?.webp?.image_url || '';
                        return (
                          <div
                            key={idx}
                            className="bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-200/60 dark:border-white/5 overflow-hidden flex flex-col hover:border-blue-500/50 dark:hover:border-fuchsia-500/30 transition-all group shadow-sm"
                          >
                            <div className="h-[120px] w-full relative bg-slate-100 dark:bg-slate-950">
                              <img src={rImg} alt={recAnime.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" referrerPolicy="no-referrer" />
                              <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-black/75 backdrop-blur-md rounded text-[8px] font-mono font-bold text-yellow-400 uppercase">
                                {rec.votes} Votes
                              </div>
                            </div>
                            <div className="p-2.5 flex-grow flex flex-col justify-between">
                              <span className="font-bold text-slate-800 dark:text-slate-200 text-xs line-clamp-2">
                                {recAnime.title}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 8: Schedule Watch Reminder */}
              {activeTab === 'schedule' && (
                <div id="tab-content-schedule">
                  <form onSubmit={handleCreateReminder} className="bg-slate-50/80 dark:bg-white/5 p-5 rounded-2xl border border-slate-200/60 dark:border-white/5 space-y-4">
                    <div className="flex gap-2.5 items-center">
                      <AlarmClock className="w-5 h-5 text-blue-500 dark:text-fuchsia-400 shrink-0" />
                      <div>
                        <h4 className="font-sans font-bold text-slate-800 dark:text-slate-200 text-sm">Personal Watch Session</h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
                          Configure a browser push alert and local system alert so you remember to watch upcoming episodes!
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3.5 pt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-slate-500 dark:text-slate-400 font-mono mb-1.5 uppercase">Episode Number</label>
                          <input
                            type="number"
                            min={1}
                            value={reminderEpisode}
                            onChange={(e) => setReminderEpisode(parseInt(e.target.value) || 1)}
                            className="w-full bg-white dark:bg-[#050508] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500 dark:focus:border-fuchsia-500/50"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 dark:text-slate-400 font-mono mb-1.5 uppercase">Viewing Date</label>
                          <input
                            type="date"
                            required
                            value={reminderDate}
                            onChange={(e) => setReminderDate(e.target.value)}
                            className="w-full bg-white dark:bg-[#050508] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500 dark:focus:border-fuchsia-500/50 [color-scheme:dark]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-500 dark:text-slate-400 font-mono mb-1.5 uppercase">Time Of Session</label>
                        <input
                          type="time"
                          required
                          value={reminderTime}
                          onChange={(e) => setReminderTime(e.target.value)}
                          className="w-full bg-white dark:bg-[#050508] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500 dark:focus:border-fuchsia-500/50 [color-scheme:dark]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-gradient-to-r from-blue-500 to-fuchsia-500 hover:opacity-95 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md tracking-wider uppercase flex items-center justify-center gap-1.5"
                    >
                      <AlarmClock className="w-4 h-4" />
                      <span>Create Reminder Session</span>
                    </button>

                    {reminderSuccess && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2"
                      >
                        <Check className="w-4 h-4 shrink-0" />
                        <span>Viewing Session successfully scheduled! We will notify you when it starts.</span>
                      </motion.div>
                    )}
                  </form>
                </div>
              )}

              {/* TAB 9: Community Review Feed */}
              {activeTab === 'reviews' && (
                <div id="tab-content-reviews">
                  <ReviewSystem anime={anime} />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
