import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  BookOpen,
  Star,
  Loader2,
  X,
  Users,
  Film,
  Award,
  Calendar,
  ExternalLink,
  MessageSquare,
  Sparkles,
  BarChart3,
  Newspaper,
  Compass,
  AlertCircle
} from 'lucide-react';
import { fetchJikan } from '../lib/cache';

interface MangaExplorerProps {
  theme: 'light' | 'dark';
}

interface MangaItem {
  mal_id: number;
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  images: {
    webp?: { large_image_url: string };
    jpg: { large_image_url: string };
  };
  chapters: number | null;
  volumes: number | null;
  status: string;
  publishing: boolean;
  score: number | null;
  rank: number | null;
  popularity: number | null;
  synopsis: string;
  authors: Array<{ mal_id: number; name: string; type: string }>;
  genres: Array<{ mal_id: number; name: string }>;
}

export default function MangaExplorer({ theme }: MangaExplorerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [genres, setGenres] = useState<any[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  
  const [mangaList, setMangaList] = useState<MangaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Selected Manga for detailed modal
  const [selectedManga, setSelectedManga] = useState<MangaItem | null>(null);
  const [mangaDetailTab, setMangaDetailTab] = useState<'info' | 'characters' | 'news' | 'stats' | 'recs' | 'reviews'>('info');

  // Sub-detail states for modal
  const [mangaChars, setMangaChars] = useState<any[]>([]);
  const [mangaCharsLoading, setMangaCharsLoading] = useState(false);
  const [mangaNews, setMangaNews] = useState<any[]>([]);
  const [mangaNewsLoading, setMangaNewsLoading] = useState(false);
  const [mangaRecs, setMangaRecs] = useState<any[]>([]);
  const [mangaRecsLoading, setMangaRecsLoading] = useState(false);
  const [mangaStats, setMangaStats] = useState<any | null>(null);
  const [mangaStatsLoading, setMangaStatsLoading] = useState(false);
  const [mangaReviews, setMangaReviews] = useState<any[]>([]);
  const [mangaReviewsLoading, setMangaReviewsLoading] = useState(false);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch genres on mount
  useEffect(() => {
    fetchJikan<any[]>('/genres/manga')
      .then((data) => {
        setGenres(data?.slice(0, 15) || []);
      })
      .catch((err) => console.error('Error fetching manga genres:', err));
  }, []);

  // Fetch manga list based on search and genre
  useEffect(() => {
    setIsLoading(true);
    setErrorMsg(null);

    let endpoint = '/top/manga?sfw=true';
    if (debouncedSearch.trim() !== '') {
      endpoint = `/manga?q=${encodeURIComponent(debouncedSearch)}&sfw=true`;
      if (selectedGenre) {
        endpoint += `&genres=${selectedGenre}`;
      }
    } else if (selectedGenre) {
      endpoint = `/manga?genres=${selectedGenre}&order_by=score&sort=desc&sfw=true`;
    }

    fetchJikan<any>(endpoint)
      .then((res) => {
        // If searching/filtering, response structure might be { data: [...] } directly returned by fetchJikan caching wrapper, or { data: [...] } from API
        // In fetchJikan caching, the response is already unwrapped to res.data if fetched normally, so let's handle both
        const list = Array.isArray(res) ? res : (res?.data || res || []);
        setMangaList(list);
      })
      .catch((err) => {
        console.error('Error fetching manga:', err);
        setErrorMsg('Could not fetch publications directory.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [debouncedSearch, selectedGenre]);

  // Handle Lazy loading of sub-details in the modal
  useEffect(() => {
    if (!selectedManga) return;

    if (mangaDetailTab === 'characters' && mangaChars.length === 0) {
      setMangaCharsLoading(true);
      fetchJikan<any[]>(`/manga/${selectedManga.mal_id}/characters`)
        .then((data) => setMangaChars(data?.slice(0, 12) || []))
        .catch((e) => console.error(e))
        .finally(() => setMangaCharsLoading(false));
    }

    if (mangaDetailTab === 'news' && mangaNews.length === 0) {
      setMangaNewsLoading(true);
      fetchJikan<any[]>(`/manga/${selectedManga.mal_id}/news`)
        .then((data) => setMangaNews(data || []))
        .catch((e) => console.error(e))
        .finally(() => setMangaNewsLoading(false));
    }

    if (mangaDetailTab === 'recs' && mangaRecs.length === 0) {
      setMangaRecsLoading(true);
      fetchJikan<any[]>(`/manga/${selectedManga.mal_id}/recommendations`)
        .then((data) => setMangaRecs(data || []))
        .catch((e) => console.error(e))
        .finally(() => setMangaRecsLoading(false));
    }

    if (mangaDetailTab === 'stats' && !mangaStats) {
      setMangaStatsLoading(true);
      fetchJikan<any>(`/manga/${selectedManga.mal_id}/statistics`)
        .then((data) => setMangaStats(data))
        .catch((e) => console.error(e))
        .finally(() => setMangaStatsLoading(false));
    }

    if (mangaDetailTab === 'reviews' && mangaReviews.length === 0) {
      setMangaReviewsLoading(true);
      fetchJikan<any[]>(`/manga/${selectedManga.mal_id}/reviews`)
        .then((data) => setMangaReviews(data || []))
        .catch((e) => console.error(e))
        .finally(() => setMangaReviewsLoading(false));
    }
  }, [selectedManga, mangaDetailTab]);

  // Reset modal state when closed or changed
  const handleOpenManga = (manga: MangaItem) => {
    setMangaChars([]);
    setMangaNews([]);
    setMangaRecs([]);
    setMangaStats(null);
    setMangaReviews([]);
    setMangaDetailTab('info');
    setSelectedManga(manga);
  };

  return (
    <div className="space-y-6" id="manga-explorer-container">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-grow">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search mangas, light novels, manhwa..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full text-xs rounded-xl pl-10 pr-4 py-3 focus:outline-none transition-all ${
              theme === 'light'
                ? 'bg-slate-100 border border-slate-200 focus:border-blue-400/50 focus:bg-white text-slate-800'
                : 'bg-white/5 border border-white/10 focus:border-blue-500/50 focus:bg-white/10 text-slate-200'
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-450 hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Genre Filter Pills */}
      {genres.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-hide">
          <button
            onClick={() => setSelectedGenre(null)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
              selectedGenre === null
                ? 'bg-blue-500 text-white'
                : 'bg-slate-100 dark:bg-white/5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10'
            }`}
          >
            All Genres
          </button>
          {genres.map((g) => (
            <button
              key={g.mal_id}
              onClick={() => setSelectedGenre(g.mal_id)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                selectedGenre === g.mal_id
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      )}

      {/* Main Grid display */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin text-blue-500 dark:text-fuchsia-400" />
          <span className="text-xs font-mono uppercase tracking-widest">Retrieving publications...</span>
        </div>
      ) : errorMsg ? (
        <div className="text-center py-16 text-slate-400">
          <p className="text-sm font-sans">{errorMsg}</p>
        </div>
      ) : mangaList.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/10 border border-slate-850 rounded-2xl max-w-lg mx-auto p-6 space-y-3">
          <BookOpen className="w-10 h-10 text-slate-750 mx-auto" />
          <h4 className="font-sans font-bold text-slate-300 text-sm tracking-wide uppercase">No manga found</h4>
          <p className="text-xs text-slate-500">Try adjusting your search query or genre filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {mangaList.map((manga) => {
            const coverImg = manga.images?.webp?.large_image_url || manga.images?.jpg?.large_image_url || '';
            const title = manga.title_english || manga.title;
            return (
              <motion.div
                key={manga.mal_id}
                whileHover={{ y: -4 }}
                className="bg-white/95 dark:bg-slate-900/95 border border-slate-200/60 dark:border-white/5 rounded-2xl overflow-hidden cursor-pointer group shadow-sm flex flex-col justify-between"
                onClick={() => handleOpenManga(manga)}
              >
                <div className="h-[200px] w-full relative overflow-hidden bg-slate-100 dark:bg-slate-950">
                  <img
                    src={coverImg}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  {manga.score && (
                    <div className="absolute top-2 left-2 flex items-center gap-0.5 bg-black/80 px-2 py-0.5 rounded-md text-[10px] font-bold text-yellow-400">
                      <Star className="w-3 h-3 fill-current" />
                      <span>{manga.score.toFixed(1)}</span>
                    </div>
                  )}
                  {manga.type && (
                    <div className="absolute bottom-2 right-2 bg-blue-600 px-1.5 py-0.5 rounded text-[8px] font-extrabold text-white uppercase tracking-wider">
                      {manga.type}
                    </div>
                  )}
                </div>
                <div className="p-3.5 flex-grow flex flex-col justify-between">
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm line-clamp-2 leading-tight group-hover:text-blue-500 transition-colors">
                      {title}
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                      {manga.authors?.map((a) => a.name).join(', ') || 'Unknown Author'}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Educational Article about Manga and Light Novels to Satisfy AdSense Content Depth */}
      <section className={`mt-12 p-6 sm:p-8 rounded-2xl border transition-all duration-300 space-y-8 ${
        theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/3 border-white/5'
      }`} id="manga-educational-guides">
        <div className="border-b border-slate-200/50 dark:border-white/5 pb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-500" />
            <h3 className={`font-sans font-black text-lg tracking-tight ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>
              Featured Publication Study: The Evolution of Manga & Light Novels
            </h3>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            An academic retrospective on sequential art lineages, publication ecosystems, and cross-media adaptations in modern Japan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs leading-relaxed text-justify">
          {/* Section 1 */}
          <div className="space-y-3">
            <h4 className={`font-sans font-extrabold text-sm ${theme === 'light' ? 'text-slate-900' : 'text-slate-200'}`}>
              1. Historical Lineage of Sequential Art
            </h4>
            <p className="text-slate-500 dark:text-slate-400">
              The roots of modern Japanese manga stretch back surprisingly deep, drawing inspiration from 12th-century scroll illustrations known as <em>Chōjū-jinbutsu-giga</em> (humorous animal-person caricatures). These scrolls laid the groundwork for dynamic, sequential visual storytelling. In the late Edo and Meiji periods, woodblock prints and traditional satirical publications began integrating narrative captions, forming a distinct artistic style.
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              Following World War II, legendary artist Osamu Tezuka revolutionized the medium. He introduced cinematic visual structures, dramatic panning shots, and multi-chapter narrative progression, defining the aesthetic blueprint that shapes modern manga and anime to this day.
            </p>
          </div>

          {/* Section 2 */}
          <div className="space-y-3">
            <h4 className={`font-sans font-extrabold text-sm ${theme === 'light' ? 'text-slate-900' : 'text-slate-200'}`}>
              2. The Weekly Magazine & Tankōbon Ecosystem
            </h4>
            <p className="text-slate-500 dark:text-slate-400">
              The commercial success of manga relies heavily on a unique publication system. Initial chapters are serialized weekly or monthly in dense, low-cost compilation anthologies (such as Shueisha's iconic <em>Weekly Shōnen Jump</em> or Kodansha's <em>Weekly Shōnen Magazine</em>). These magazines use reader voting surveys to gauge popularity in real time, deciding whether a series continues or is canceled.
            </p>
            <p className="text-slate-500 dark:text-slate-450">
              Popular series are subsequently compiled into high-quality standalone volumes known as <em>tankōbon</em>. This ecosystem ensures a highly responsive feedback loop between artists (mangaka) and their audience, refining pacing and narrative tension to sustain long-term engagement.
            </p>
          </div>

          {/* Section 3 */}
          <div className="space-y-3">
            <h4 className={`font-sans font-extrabold text-sm ${theme === 'light' ? 'text-slate-900' : 'text-slate-200'}`}>
              3. The Rise of Light Novels and Web Novel Adapts
            </h4>
            <p className="text-slate-500 dark:text-slate-400">
              In recent decades, Light Novels (pocket-sized novels targeting young adult demographics, commonly featuring anime-styled cover art and illustrations) have become a massive creative source for the anime industry. These novels often start as independent self-published web novels on platforms like <em>Shōsetsuka ni Narō</em> before being picked up by major publishing houses.
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              The light novel format is highly flexible, allowing authors to explore extensive internal monologues, detailed stat systems, and expansive world-building that are more challenging to express in manga. The success of genres like Isekai is directly tied to this lightweight publication model.
            </p>
          </div>
        </div>

        {/* FAQ */}
        <div className={`p-5 rounded-xl border space-y-4 ${
          theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/1 border-white/5'
        }`}>
          <h4 className={`font-sans font-black text-xs uppercase tracking-wider ${theme === 'light' ? 'text-blue-600' : 'text-fuchsia-400'}`}>
            Manga & Light Novel Industry FAQs
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-justify">
            <div className="space-y-1.5">
              <h5 className={`font-bold ${theme === 'light' ? 'text-slate-800' : 'text-slate-200'}`}>
                Q: Why do manga authors use pen names?
              </h5>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                A: Many mangaka prefer to maintain absolute separation between their demanding professional lives and personal privacy. This allows them to create freely across multiple genres without public pressure.
              </p>
            </div>
            <div className="space-y-1.5">
              <h5 className={`font-bold ${theme === 'light' ? 'text-slate-800' : 'text-slate-200'}`}>
                Q: What is the main difference between a light novel and a regular novel?
              </h5>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                A: Light novels are specifically designed for rapid readability, containing shorter paragraphs, conversational dialogue, simplified kanji readings (furigana), and accompanying anime-style illustrations that complement major character milestones.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MANGA DETAILS MODAL */}
      <AnimatePresence>
        {selectedManga && (
          <div className="fixed inset-0 z-50 overflow-y-auto" id="manga-details-overlay">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedManga(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md cursor-zoom-out"
            />

            {/* Container */}
            <div className="flex min-h-screen items-center justify-center p-3 sm:p-6 md:p-10 relative pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="w-full max-w-4xl bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/5 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row pointer-events-auto relative"
              >
                {/* Poster Left */}
                <div className="w-full md:w-1/3 shrink-0 relative bg-slate-100 dark:bg-slate-950">
                  <div className="h-[250px] md:h-full relative overflow-hidden">
                    <img
                      src={selectedManga.images?.webp?.large_image_url || selectedManga.images?.jpg?.large_image_url || ''}
                      alt={selectedManga.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/80 via-black/40 md:via-transparent to-transparent" />
                    
                    {/* Stats overlay */}
                    <div className="absolute bottom-4 left-4 right-4 flex gap-2 flex-wrap md:flex-col md:gap-2">
                      {selectedManga.score && (
                        <div className="flex items-center gap-1 bg-black/85 border border-yellow-500/40 text-yellow-400 font-bold px-3 py-1 rounded-full text-[10px] w-fit">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{selectedManga.score} MAL</span>
                        </div>
                      )}
                      {selectedManga.rank && (
                        <div className="bg-black/85 border border-fuchsia-500/30 text-fuchsia-300 font-mono font-bold px-3 py-1 rounded-full text-[10px] w-fit">
                          Ranked #{selectedManga.rank}
                        </div>
                      )}
                      {selectedManga.popularity && (
                        <div className="bg-black/85 border border-blue-500/30 text-blue-300 font-mono font-bold px-3 py-1 rounded-full text-[10px] w-fit">
                          Popularity #{selectedManga.popularity}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Content Right */}
                <div className="flex-grow flex flex-col h-full md:max-h-[85vh] overflow-y-auto min-w-0">
                  {/* Header */}
                  <div className="sticky top-0 bg-white/95 dark:bg-slate-950/95 p-5 border-b border-slate-200/80 dark:border-white/5 flex justify-between items-center z-10">
                    <div className="min-w-0 pr-4">
                      <h2 className="font-sans font-extrabold text-base sm:text-lg text-slate-800 dark:text-slate-100 tracking-tight leading-tight truncate">
                        {selectedManga.title_english || selectedManga.title}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-sans italic truncate mt-0.5">
                        {selectedManga.title_japanese || selectedManga.title}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedManga(null)}
                      className="p-2 rounded-full bg-slate-50 dark:bg-white/5 border border-slate-200/50 dark:border-white/10 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Tabs */}
                  <div className="flex border-b border-slate-200/80 dark:border-white/5 bg-white/80 dark:bg-slate-950 px-5 overflow-x-auto shrink-0 scrollbar-hide">
                    {[
                      { id: 'info', label: 'Synopsis', icon: Film },
                      { id: 'characters', label: 'Characters', icon: Users },
                      { id: 'news', label: 'News', icon: Newspaper },
                      { id: 'stats', label: 'Statistics', icon: BarChart3 },
                      { id: 'recs', label: 'Related Recs', icon: Sparkles },
                      { id: 'reviews', label: 'Reviews', icon: MessageSquare },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setMangaDetailTab(tab.id as any)}
                          className={`flex items-center gap-1 px-3.5 py-3 border-b-2 font-sans text-[10px] tracking-wider uppercase font-bold transition-all whitespace-nowrap cursor-pointer ${
                            mangaDetailTab === tab.id
                              ? 'border-blue-500 text-blue-600 dark:text-fuchsia-400'
                              : 'border-transparent text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Tab Display panels */}
                  <div className="p-6 flex-grow overflow-y-auto">
                    {mangaDetailTab === 'info' && (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-mono font-bold tracking-wider text-slate-500 uppercase">Synopsis</h4>
                          <p className="text-slate-700 dark:text-slate-300 font-sans text-xs sm:text-sm leading-relaxed whitespace-pre-line text-justify">
                            {selectedManga.synopsis || 'No synopsis data registered.'}
                          </p>
                        </div>

                        {/* Facts */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-50/80 dark:bg-white/5 p-4 rounded-xl border border-slate-200/60 dark:border-white/5">
                          <div>
                            <span className="text-[10px] text-slate-400 font-mono uppercase block">Format</span>
                            <span className="text-xs text-slate-800 dark:text-slate-200 font-sans font-bold">{selectedManga.type || 'N/A'}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-mono uppercase block">Volumes</span>
                            <span className="text-xs text-slate-800 dark:text-slate-200 font-sans font-bold">{selectedManga.volumes || 'Continuous / Unknown'}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-mono uppercase block">Chapters</span>
                            <span className="text-xs text-slate-800 dark:text-slate-200 font-sans font-bold">{selectedManga.chapters || 'Continuous / Unknown'}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-mono uppercase block">Publishing Status</span>
                            <span className="text-xs text-slate-800 dark:text-slate-200 font-sans font-bold">{selectedManga.status || 'N/A'}</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-[10px] text-slate-400 font-mono uppercase block">Author</span>
                            <span className="text-xs text-slate-800 dark:text-slate-200 font-sans font-bold block truncate">
                              {selectedManga.authors?.map((a) => a.name).join(', ') || 'N/A'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {mangaDetailTab === 'characters' && (
                      <div className="space-y-4">
                        {mangaCharsLoading ? (
                          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-blue-500" /></div>
                        ) : mangaChars.length === 0 ? (
                          <div className="text-center py-8 text-slate-450 text-xs">No characters registered in Jikan.</div>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {mangaChars.map((char, idx) => {
                              const img = char.character.images?.jpg?.image_url || '';
                              return (
                                <div key={idx} className="bg-slate-50 dark:bg-white/5 p-2 rounded-xl flex gap-3 border border-slate-200/50 dark:border-white/5">
                                  <div className="w-10 h-14 rounded overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-950">
                                    <img src={img} alt="character" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                  </div>
                                  <div className="min-w-0 flex flex-col justify-center">
                                    <span className="font-bold text-slate-800 dark:text-slate-200 text-xs truncate">{char.character.name}</span>
                                    <span className="text-[9px] text-slate-400 font-mono uppercase mt-0.5">{char.role}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {mangaDetailTab === 'news' && (
                      <div className="space-y-4">
                        {mangaNewsLoading ? (
                          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-blue-500" /></div>
                        ) : mangaNews.length === 0 ? (
                          <div className="text-center py-8 text-slate-450 text-xs">No related headlines found.</div>
                        ) : (
                          <div className="space-y-3">
                            {mangaNews.map((newsItem, idx) => (
                              <a
                                key={idx}
                                href={newsItem.forum_url}
                                target="_blank"
                                rel="noreferrer"
                                className="block bg-slate-50 dark:bg-white/5 p-4 rounded-xl border border-slate-200/50 dark:border-white/5 hover:border-blue-500/30 transition-all cursor-pointer"
                              >
                                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs line-clamp-1">{newsItem.title}</h4>
                                <p className="text-slate-500 text-[10px] line-clamp-2 mt-1">{newsItem.excerpt}</p>
                                <span className="text-[9px] text-slate-400 font-mono mt-2 block">By {newsItem.author_username} • {new Date(newsItem.date).toLocaleDateString()}</span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {mangaDetailTab === 'stats' && (
                      <div className="space-y-4">
                        {mangaStatsLoading ? (
                          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-blue-500" /></div>
                        ) : !mangaStats ? (
                          <div className="text-center py-8 text-slate-450 text-xs">No statistics logs available.</div>
                        ) : (
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                              <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl">
                                <span className="text-[10px] text-slate-400 font-mono uppercase block">Reading Fans</span>
                                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 block mt-1">{mangaStats.reading?.toLocaleString() || '0'}</span>
                              </div>
                              <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl">
                                <span className="text-[10px] text-slate-400 font-mono uppercase block">Completed Reads</span>
                                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 block mt-1">{mangaStats.completed?.toLocaleString() || '0'}</span>
                              </div>
                            </div>
                            {mangaStats.scores && (
                              <div className="bg-slate-50/80 dark:bg-white/5 p-4 rounded-xl border border-slate-200/50 dark:border-white/5 space-y-2">
                                <h5 className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">Reader Scores</h5>
                                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                                  {[...mangaStats.scores].reverse().slice(0, 5).map((scoreObj: any) => (
                                    <div key={scoreObj.score} className="flex items-center gap-3">
                                      <span className="text-[10px] font-bold text-slate-400 w-10 text-right">⭐ {scoreObj.score}</span>
                                      <div className="flex-grow h-2 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${scoreObj.percentage || 0}%` }} />
                                      </div>
                                      <span className="text-[9px] font-mono text-slate-400 w-12 text-right">{scoreObj.percentage?.toFixed(1)}%</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {mangaDetailTab === 'recs' && (
                      <div className="space-y-4">
                        {mangaRecsLoading ? (
                          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-blue-500" /></div>
                        ) : mangaRecs.length === 0 ? (
                          <div className="text-center py-8 text-slate-450 text-xs">No related recommendations.</div>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {mangaRecs.slice(0, 6).map((rec, idx) => (
                              <div key={idx} className="bg-slate-50 dark:bg-white/5 rounded-xl overflow-hidden border border-slate-200/50 dark:border-white/5">
                                <div className="h-28 w-full bg-slate-100 dark:bg-slate-950">
                                  <img src={rec.entry.images?.webp?.large_image_url || rec.entry.images?.jpg?.large_image_url || ''} alt="recommendation" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                </div>
                                <div className="p-2"><span className="font-bold text-slate-800 dark:text-slate-200 text-[11px] line-clamp-2">{rec.entry.title}</span></div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {mangaDetailTab === 'reviews' && (
                      <div className="space-y-4">
                        {mangaReviewsLoading ? (
                          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-blue-500" /></div>
                        ) : mangaReviews.length === 0 ? (
                          <div className="text-center py-8 text-slate-450 text-xs">No formal Jikan reviews found.</div>
                        ) : (
                          <div className="space-y-3">
                            {mangaReviews.slice(0, 3).map((rev, idx) => (
                              <div key={idx} className="bg-slate-50 dark:bg-white/5 p-4 rounded-xl border border-slate-200/50 dark:border-white/5">
                                <div className="flex justify-between items-center mb-2">
                                  <span className="font-extrabold text-xs text-blue-500">{rev.user?.username || 'Jikan Fan'}</span>
                                  <span className="text-[10px] font-mono text-yellow-500">⭐ {rev.score || '10'}/10</span>
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 text-xs line-clamp-3 italic leading-relaxed">{rev.review || 'No review synopsis text.'}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
