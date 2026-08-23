import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { Trophy, BookOpen, Users, Mic2, MessageSquare, Star, Loader2, Heart, ExternalLink, Sparkles } from 'lucide-react';
import { fetchJikan } from '../lib/cache';
import { JikanAnime, JikanCharacterBrief, JikanPersonBrief, JikanReview } from '../types';
import AnimeCard from './AnimeCard';

interface RankingsHubProps {
  theme: 'light' | 'dark';
  onSelectAnime: (anime: JikanAnime) => void;
  onSelectAnimeById: (malId: number) => void;
  favorites: JikanAnime[];
  onToggleFavorite: (e: React.MouseEvent, anime: JikanAnime) => void;
  onSelectCharacter: (character: JikanCharacterBrief) => void;
  onSelectPerson: (person: JikanPersonBrief) => void;
}

type RankTab = 'anime' | 'manga' | 'characters' | 'people' | 'reviews';

const TABS: Array<{ id: RankTab; label: string; icon: any }> = [
  { id: 'anime', label: 'Top Anime', icon: Trophy },
  { id: 'manga', label: 'Top Manga', icon: BookOpen },
  { id: 'characters', label: 'Top Characters', icon: Users },
  { id: 'people', label: 'Top Voice Actors', icon: Mic2 },
  { id: 'reviews', label: 'Community Reviews', icon: MessageSquare },
];

export default function RankingsHub({
  theme,
  onSelectAnime,
  onSelectAnimeById,
  favorites,
  onToggleFavorite,
  onSelectCharacter,
  onSelectPerson,
}: RankingsHubProps) {
  const [tab, setTab] = useState<RankTab>('anime');
  const [topAnime, setTopAnime] = useState<JikanAnime[] | null>(null);
  const [topManga, setTopManga] = useState<any[] | null>(null);
  const [topCharacters, setTopCharacters] = useState<JikanCharacterBrief[] | null>(null);
  const [topPeople, setTopPeople] = useState<JikanPersonBrief[] | null>(null);
  const [reviews, setReviews] = useState<JikanReview[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isDark = theme === 'dark';

  // Lazily fetch each leaderboard only the first time its tab is opened
  useEffect(() => {
    const alreadyLoaded =
      (tab === 'anime' && topAnime) ||
      (tab === 'manga' && topManga) ||
      (tab === 'characters' && topCharacters) ||
      (tab === 'people' && topPeople) ||
      (tab === 'reviews' && reviews);
    if (alreadyLoaded) return;

    let active = true;
    setIsLoading(true);
    setErrorMsg(null);

    const endpoints: Record<RankTab, string> = {
      anime: '/top/anime?limit=20',
      manga: '/top/manga?limit=20',
      characters: '/top/characters?limit=24',
      people: '/top/people?limit=24',
      reviews: '/reviews/anime?page=1',
    };

    fetchJikan<any>(endpoints[tab])
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.data || [];
        if (tab === 'anime') setTopAnime(list);
        else if (tab === 'manga') setTopManga(list);
        else if (tab === 'characters') setTopCharacters(list);
        else if (tab === 'people') setTopPeople(list);
        else if (tab === 'reviews') setReviews(list);
      })
      .catch((err) => {
        console.error('Error fetching ranking leaderboard:', err);
        if (active) setErrorMsg('Could not fetch this leaderboard. Please try again.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  return (
    <div className="space-y-6" id="rankings-hub-container">
      {/* Tab strip */}
      <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-hide">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white shadow-md shadow-blue-500/15'
                  : isDark
                  ? 'bg-white/5 hover:bg-white/10 text-slate-300'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
              id={`ranking-tab-${t.id}`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin text-blue-500 dark:text-fuchsia-400" />
          <span className="text-xs font-mono uppercase tracking-widest">Compiling leaderboard...</span>
        </div>
      ) : errorMsg ? (
        <div className="text-center py-16 text-slate-400 text-xs">{errorMsg}</div>
      ) : (
        <>
          {tab === 'anime' && topAnime && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6" id="rankings-anime-grid">
              <AnimatePresence mode="popLayout">
                {topAnime.map((anime) => (
                  <AnimeCard
                    key={anime.mal_id}
                    anime={anime}
                    onSelect={onSelectAnime}
                    isFavorite={favorites.some((f) => f.mal_id === anime.mal_id)}
                    onToggleFavorite={onToggleFavorite}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}

          {tab === 'manga' && topManga && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4" id="rankings-manga-grid">
              {topManga.map((manga, idx) => {
                const img = manga.images?.webp?.large_image_url || manga.images?.jpg?.large_image_url || '';
                const title = manga.title_english || manga.title;
                return (
                  <a
                    key={manga.mal_id}
                    href={manga.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group rounded-2xl overflow-hidden border transition-all duration-300 ${
                      isDark ? 'bg-white/3 border-white/5 hover:border-fuchsia-500/30' : 'bg-white border-slate-200/70 hover:border-blue-400/50 hover:shadow-md'
                    }`}
                  >
                    <div className="h-44 w-full relative overflow-hidden bg-slate-100 dark:bg-slate-950">
                      <img src={img} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                      <div className="absolute top-2 left-2 bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md">#{manga.rank ?? idx + 1}</div>
                      {manga.score && (
                        <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/75 backdrop-blur-md px-1.5 py-0.5 rounded-md text-[9px] font-bold text-yellow-400">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          <span>{manga.score.toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                    <div className="p-2.5 flex items-start justify-between gap-1">
                      <h4 className={`text-xs font-bold line-clamp-2 leading-snug group-hover:text-blue-500 dark:group-hover:text-fuchsia-400 transition-colors ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                        {title}
                      </h4>
                      <ExternalLink className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                    </div>
                  </a>
                );
              })}
            </div>
          )}

          {tab === 'characters' && topCharacters && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4" id="rankings-characters-grid">
              {topCharacters.map((char, idx) => {
                const img = char.images?.jpg?.image_url || char.images?.webp?.image_url || '';
                return (
                  <button
                    key={char.mal_id}
                    onClick={() => onSelectCharacter(char)}
                    className={`group text-left rounded-2xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                      isDark ? 'bg-white/3 border-white/5 hover:border-fuchsia-500/30' : 'bg-white border-slate-200/70 hover:border-blue-400/50 hover:shadow-md'
                    }`}
                  >
                    <div className="h-40 w-full relative overflow-hidden bg-slate-100 dark:bg-slate-950">
                      <img src={img} alt={char.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                      <div className="absolute top-2 left-2 bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md">#{idx + 1}</div>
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
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'people' && topPeople && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4" id="rankings-people-grid">
              {topPeople.map((person, idx) => {
                const img = person.images?.jpg?.image_url || '';
                return (
                  <button
                    key={person.mal_id}
                    onClick={() => onSelectPerson(person)}
                    className={`group text-left rounded-2xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                      isDark ? 'bg-white/3 border-white/5 hover:border-fuchsia-500/30' : 'bg-white border-slate-200/70 hover:border-blue-400/50 hover:shadow-md'
                    }`}
                  >
                    <div className="h-40 w-full relative overflow-hidden bg-slate-100 dark:bg-slate-950">
                      <img src={img} alt={person.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                      <div className="absolute top-2 left-2 bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md">#{idx + 1}</div>
                      {typeof person.favorites === 'number' && (
                        <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/75 backdrop-blur-md px-1.5 py-0.5 rounded-md text-[9px] font-bold text-rose-300">
                          <Heart className="w-2.5 h-2.5 fill-current" />
                          <span>{person.favorites.toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <h4 className={`text-xs font-bold line-clamp-2 leading-snug group-hover:text-blue-500 dark:group-hover:text-fuchsia-400 transition-colors ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                        {person.name}
                      </h4>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'reviews' && reviews && (
            <div className="space-y-3" id="rankings-reviews-list">
              {reviews.map((rev) => (
                <button
                  key={rev.mal_id}
                  onClick={() => onSelectAnimeById(rev.entry.mal_id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex gap-4 ${
                    isDark ? 'bg-white/3 border-white/5 hover:border-blue-500/20' : 'bg-white border-slate-200/70 hover:border-blue-400/40 hover:shadow-sm'
                  }`}
                >
                  <div className="w-14 h-20 rounded-lg overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-950">
                    <img src={rev.entry.images?.jpg?.image_url || ''} alt={rev.entry.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="min-w-0 space-y-1.5 flex-grow">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-bold text-xs truncate ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{rev.entry.title}</span>
                      {typeof rev.score === 'number' && (
                        <span className="text-[10px] font-mono text-yellow-500 shrink-0">⭐ {rev.score}/10</span>
                      )}
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 italic leading-relaxed">{rev.review}</p>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">
                      by {rev.user?.username || 'Anonymous'} • {new Date(rev.date).toLocaleDateString()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* SEO / AdSense content-depth section */}
      <section
        className={`mt-8 p-6 sm:p-8 rounded-2xl border space-y-6 ${isDark ? 'bg-white/3 border-white/5' : 'bg-white border-slate-200'}`}
        id="rankings-hub-seo-section"
      >
        <div className="flex items-center gap-2 border-b border-slate-200/50 dark:border-white/5 pb-4">
          <Sparkles className="w-4 h-4 text-fuchsia-500" />
          <h3 className={`font-sans font-black text-base tracking-tight ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
            How the Rankings Hub Leaderboards Are Calculated
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed text-justify text-slate-500 dark:text-slate-400">
          <p>
            Each leaderboard here mirrors MyAnimeList's community-driven rankings, aggregated live through the Jikan API. Anime
            and manga are ranked by a weighted Bayesian average of user scores, while character and voice actor rankings are
            ordered by total community favorites — a direct measure of how memorable a name is to the fandom.
          </p>
          <p>
            The Community Reviews tab surfaces the latest long-form write-ups submitted by MyAnimeList members, giving you a
            real-time pulse on what the community is discussing right now, beyond just the static all-time scores.
          </p>
        </div>
      </section>
    </div>
  );
}
