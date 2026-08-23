import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Tv,
  Heart,
  Bell,
  Sun,
  Moon,
  Loader2,
  Wifi,
  WifiOff,
  Flame,
  Compass,
  Sparkles,
  Info,
  Calendar,
  X,
  Volume2,
  Dice5,
  BookOpen,
  Mic,
  MicOff,
  Github,
  Newspaper,
  ChevronRight,
  BookMarked,
  Map as MapIcon,
  Shield,
  Users,
  Mic2,
  Trophy,
  History
} from 'lucide-react';
import { JikanAnime, ViewingReminder, InAppNotification, JikanCharacterBrief, JikanCharacterFull, JikanPersonBrief, JikanPersonFull } from './types';
import ContentIndex from './components/ContentIndex';
import { fetchJikan, cache } from './lib/cache';
import ThreeDBackground from './components/ThreeDBackground';
import ThreeDCarousel from './components/ThreeDCarousel';
import AnimeCard from './components/AnimeCard';
import AnimeDetails from './components/AnimeDetails';
import RemindersDrawer from './components/RemindersDrawer';
import AiringSchedule from './components/AiringSchedule';
import MangaExplorer from './components/MangaExplorer';
import WatchHub from './components/WatchHub';
import AboutUs from './components/AboutUs';
import EditorialArticles from './components/EditorialArticles';
import SEOManager from './components/SEOManager';
import TrendingAnalytics from './components/TrendingAnalytics';
import StudioProfile from './components/StudioProfile';
import WikiContext from './components/WikiContext';
import PrivacyPolicyModal, { CookieConsentBanner } from './components/PrivacyPolicyModal';
import { setAdsPaused } from './lib/ads';
import CharacterDirectory from './components/CharacterDirectory';
import CharacterProfile from './components/CharacterProfile';
import PeopleDirectory from './components/PeopleDirectory';
import PersonProfile from './components/PersonProfile';
import SeasonArchive from './components/SeasonArchive';
import RankingsHub from './components/RankingsHub';

export default function App() {
  // Navigation & Category states
  const [activeCategory, setActiveCategory] = useState<'season' | 'top' | 'favorites' | 'reminders' | 'schedule' | 'manga' | 'watch' | 'about' | 'articles' | 'wiki' | 'characters' | 'people' | 'seasons'>('season');
  const [isRollingRandom, setIsRollingRandom] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | '3d'>('grid');
  const [backgroundStyle, setBackgroundStyle] = useState<'constellation' | 'warp'>('constellation');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [animeList, setAnimeList] = useState<JikanAnime[]>([]);
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  const [selectedStudioId, setSelectedStudioId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'default' | 'rating' | 'popularity' | 'release'>('default');
  const [activeStudioProfile, setActiveStudioProfile] = useState<{ id: number; name: string } | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<JikanCharacterBrief | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<JikanPersonBrief | null>(null);
  const [isContentIndexOpen, setIsContentIndexOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  
  // Prevent duplicate keys when rendering arrays of anime elements
  const uniqueAnimeList = useMemo(() => {
    const seen = new Set<number>();
    return animeList.filter((anime) => {
      if (!anime || !anime.mal_id) return false;
      if (seen.has(anime.mal_id)) return false;
      seen.add(anime.mal_id);
      return true;
    });
  }, [animeList]);

  // Extract unique genres present in the current anime list
  const availableGenres = useMemo(() => {
    const genreMap = new Map<number, string>();
    uniqueAnimeList.forEach((anime) => {
      if (anime.genres) {
        anime.genres.forEach((g) => {
          if (g && g.mal_id && g.name) {
            genreMap.set(g.mal_id, g.name);
          }
        });
      }
    });
    return Array.from(genreMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [uniqueAnimeList]);

  // Extract unique studios present in the current anime list
  const availableStudios = useMemo(() => {
    const studioMap = new Map<number, string>();
    uniqueAnimeList.forEach((anime) => {
      if (anime.studios) {
        anime.studios.forEach((s) => {
          if (s && s.mal_id && s.name) {
            studioMap.set(s.mal_id, s.name);
          }
        });
      }
    });
    return Array.from(studioMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [uniqueAnimeList]);

  // Filter currently displayed anime list by genre and studio
  const filteredAnimeList = useMemo(() => {
    let list = uniqueAnimeList;
    if (selectedGenreId) {
      list = list.filter((anime) => {
        return anime.genres?.some((g) => g.mal_id === selectedGenreId);
      });
    }
    if (selectedStudioId) {
      list = list.filter((anime) => {
        return anime.studios?.some((s) => s.mal_id === selectedStudioId);
      });
    }
    return list;
  }, [uniqueAnimeList, selectedGenreId, selectedStudioId]);

  // Sort currently displayed anime list by rating, popularity, or release date
  const sortedAnimeList = useMemo(() => {
    const list = [...filteredAnimeList];
    if (sortBy === 'default') return list;

    if (sortBy === 'rating') {
      return list.sort((a, b) => {
        const scoreA = a.score ?? -1;
        const scoreB = b.score ?? -1;
        return scoreB - scoreA;
      });
    }

    if (sortBy === 'popularity') {
      return list.sort((a, b) => {
        const popA = a.popularity ?? 999999;
        const popB = b.popularity ?? 999999;
        return popA - popB;
      });
    }

    if (sortBy === 'release') {
      return list.sort((a, b) => {
        const yearA = a.year ?? ((a.aired as any)?.from ? new Date((a.aired as any).from).getFullYear() : 0);
        const yearB = b.year ?? ((b.aired as any)?.from ? new Date((b.aired as any).from).getFullYear() : 0);
        if (yearB !== yearA) {
          return yearB - yearA;
        }
        const dateA = (a.aired as any)?.from ? new Date((a.aired as any).from).getTime() : 0;
        const dateB = (b.aired as any)?.from ? new Date((b.aired as any).from).getTime() : 0;
        return dateB - dateA;
      });
    }

    return list;
  }, [filteredAnimeList, sortBy]);

  const [selectedAnime, setSelectedAnime] = useState<JikanAnime | null>(null);

  // Loading & Network status
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isShowingCachedData, setIsShowingCachedData] = useState(false);

  // UI state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Persistent User Data States (Synced with localStorage)
  const [favorites, setFavorites] = useState<JikanAnime[]>([]);
  const [reminders, setReminders] = useState<ViewingReminder[]>([]);
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [activeToast, setActiveToast] = useState<{ title: string; message: string; animeImage?: string } | null>(null);

  // Track offline status dynamically
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setIsShowingCachedData(false);
      // Re-trigger active category fetch
      loadCategoryData();
    };
    const handleOffline = () => {
      setIsOnline(false);
      // Switch categories if currently on search to prevent crash
      loadCategoryData();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [activeCategory, debouncedSearch]);

  // AdSense Auto Ads policy guard: pause ad requests while the app is on a
  // screen with no/low publisher content or one whose purpose is purely
  // navigation/alerts (loading, network error, or the Sitemap / Reminders
  // overlays), and resume them once real editorial/anime content is showing.
  useEffect(() => {
    const isLowContentScreen = isLoading || !!errorMsg || isContentIndexOpen || isDrawerOpen || isPrivacyOpen;
    setAdsPaused(isLowContentScreen);
  }, [isLoading, errorMsg, isContentIndexOpen, isDrawerOpen, isPrivacyOpen]);

  // Handle Search Debouncing (wait 600ms to avoid overwhelming API)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 600);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Sync favorites, reminders, and notifications from localStorage on mount
  useEffect(() => {
    const savedFavs = localStorage.getItem('anime_favorites');
    if (savedFavs) {
      try { setFavorites(JSON.parse(savedFavs)); } catch (e) { console.error(e); }
    }

    const savedReminders = localStorage.getItem('anime_reminders');
    if (savedReminders) {
      try { setReminders(JSON.parse(savedReminders)); } catch (e) { console.error(e); }
    }

    const savedNotifs = localStorage.getItem('anime_notifications');
    if (savedNotifs) {
      try { setNotifications(JSON.parse(savedNotifs)); } catch (e) { console.error(e); }
    }

    const savedTheme = localStorage.getItem('anime_theme');
    if (savedTheme === 'light') {
      setTheme('light');
    }

    // Parse deep-linking query params for Google sitemap sitemap indexability
    const params = new URLSearchParams(window.location.search);
    const articleId = params.get('article');
    if (articleId) {
      setActiveCategory('articles');
    }

    const catParam = params.get('category') || params.get('cat');
    if (catParam) {
      const validCats = ['season', 'top', 'favorites', 'reminders', 'schedule', 'manga', 'watch', 'about', 'articles', 'wiki', 'characters', 'people', 'seasons'];
      if (validCats.includes(catParam)) {
        setActiveCategory(catParam as any);
      }
    }

    const studioParam = params.get('studio');
    if (studioParam) {
      const studioId = parseInt(studioParam, 10);
      if (!isNaN(studioId)) {
        const knownStudios = [
          { id: 569, name: 'MAPPA' },
          { id: 43, name: 'ufotable' },
          { id: 2, name: 'Kyoto Animation' },
          { id: 857, name: 'Wit Studio' },
          { id: 21, name: 'Studio Ghibli' },
          { id: 11, name: 'Madhouse' },
          { id: 4, name: 'Bones' },
          { id: 18, name: 'Toei Animation' },
        ];
        const found = knownStudios.find(s => s.id === studioId);
        if (found) {
          setActiveStudioProfile(found);
        } else {
          setActiveStudioProfile({ id: studioId, name: 'Studio' });
        }
      }
    }

    const animeIdStr = params.get('anime') || params.get('id');
    if (animeIdStr) {
      const animeId = parseInt(animeIdStr, 10);
      if (!isNaN(animeId)) {
        setTimeout(() => {
          handleSelectAnimeById(animeId);
        }, 500);
      }
    }

    // Deep-link into a Character or Person profile. Only the mal_id is known
    // from the URL alone, so we seed a placeholder name/image — the profile
    // overlay fetches the full record on mount and reports back via
    // onLoaded, which fills in the real name for SEO metadata.
    const characterIdStr = params.get('character');
    if (characterIdStr) {
      const characterId = parseInt(characterIdStr, 10);
      if (!isNaN(characterId)) {
        setSelectedCharacter({ mal_id: characterId, name: 'Character' });
      }
    }

    const personIdStr = params.get('person');
    if (personIdStr) {
      const personId = parseInt(personIdStr, 10);
      if (!isNaN(personId)) {
        setSelectedPerson({ mal_id: personId, name: 'Person' });
      }
    }
  }, []);

  // Update light/dark mode class on body element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
      root.style.colorScheme = 'light';
    } else {
      root.classList.remove('light');
      root.style.colorScheme = 'dark';
    }
    localStorage.setItem('anime_theme', theme);
  }, [theme]);

  // Sync activeCategory to URL query parameters for SEO crawlers and shareability.
  // 'season' is the default landing view, so it's treated as equivalent to the
  // bare homepage — otherwise every fresh visit to "/" would immediately rewrite
  // itself to "/?category=season" and the homepage would never keep its own
  // canonical URL (see SEOManager.tsx for the matching canonical-tag fix).
  useEffect(() => {
    const url = new URL(window.location.href);
    if (activeCategory === 'season') {
      if (url.searchParams.has('category')) {
        url.searchParams.delete('category');
        window.history.replaceState({}, '', url.toString());
      }
    } else if (url.searchParams.get('category') !== activeCategory) {
      url.searchParams.set('category', activeCategory);
      window.history.pushState({}, '', url.toString());
    }
  }, [activeCategory]);

  // Sync activeStudioProfile to URL query parameters for SEO crawlers and shareability
  useEffect(() => {
    const url = new URL(window.location.href);
    if (activeStudioProfile) {
      if (url.searchParams.get('studio') !== activeStudioProfile.id.toString()) {
        url.searchParams.set('studio', activeStudioProfile.id.toString());
        window.history.pushState({}, '', url.toString());
      }
    } else {
      if (url.searchParams.has('studio')) {
        url.searchParams.delete('studio');
        window.history.pushState({}, '', url.toString());
      }
    }
  }, [activeStudioProfile]);

  // Sync selectedCharacter/selectedPerson to URL query parameters for SEO crawlers and shareability
  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedCharacter) {
      if (url.searchParams.get('character') !== selectedCharacter.mal_id.toString()) {
        url.searchParams.set('character', selectedCharacter.mal_id.toString());
        window.history.pushState({}, '', url.toString());
      }
    } else if (url.searchParams.has('character')) {
      url.searchParams.delete('character');
      window.history.pushState({}, '', url.toString());
    }
  }, [selectedCharacter]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedPerson) {
      if (url.searchParams.get('person') !== selectedPerson.mal_id.toString()) {
        url.searchParams.set('person', selectedPerson.mal_id.toString());
        window.history.pushState({}, '', url.toString());
      }
    } else if (url.searchParams.has('person')) {
      url.searchParams.delete('person');
      window.history.pushState({}, '', url.toString());
    }
  }, [selectedPerson]);

  // Web Speech API Voice Search Support
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
    }
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (!recognitionRef.current) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          const query = transcript.trim().replace(/\.$/, '');
          setSearchQuery(query);
          setActiveToast({
            title: 'Voice Search Filled',
            message: `Recognized: "${query}"`,
          });
        }
      };

      rec.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setActiveToast({
            title: 'Mic Permission Required',
            message: 'Microphone access is denied. Please allow microphone permissions in browser header settings.',
          });
        } else if (event.error !== 'aborted') {
          setActiveToast({
            title: 'Voice Search Interrupted',
            message: `Could not capture voice: ${event.error}`,
          });
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }

    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn('Speech recognition start issue', err);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.warn('Speech recognition stop issue', err);
      }
    }
    setIsListening(false);
  };

  const toggleVoiceSearch = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Load appropriate data based on category or search query
  const loadCategoryData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setIsShowingCachedData(false);

    try {
      // 1. Search Mode
      if (debouncedSearch.trim() !== '') {
        const results = await fetchJikan<JikanAnime[]>(`/anime?q=${encodeURIComponent(debouncedSearch)}&sfw=true&limit=15`);
        setAnimeList(results);
        setIsLoading(false);
        return;
      }

      // 1.5 Premium Custom sub-portals (Schedules, Manga, Teasers, About, Articles, Rankings, Characters, People, Season Archive)
      // — these self-contained hubs manage their own Jikan fetching internally.
      if (['schedule', 'manga', 'watch', 'about', 'articles', 'top', 'characters', 'people', 'seasons'].includes(activeCategory)) {
        setIsLoading(false);
        return;
      }

      // 2. Regular categories
      if (activeCategory === 'season') {
        const seasonData = await fetchJikan<JikanAnime[]>('/seasons/now?limit=20');
        setAnimeList(seasonData);
      } else if (activeCategory === 'favorites') {
        setAnimeList(favorites);
      } else if (activeCategory === 'reminders') {
        // Find Jikan anime matching active reminders
        const reminderAnimeIds = Array.from(new Set(reminders.map(r => r.animeId)));
        // Grab cached items for immediate display, else online fetch if needed
        const matchingAnimeList: JikanAnime[] = [];
        for (const malId of reminderAnimeIds) {
          const cachedItem = cache.get<JikanAnime>(`_anime_${malId}`);
          if (cachedItem) {
            matchingAnimeList.push(cachedItem);
          } else if (isOnline) {
            try {
              const fetched = await fetchJikan<JikanAnime>(`/anime/${malId}`);
              matchingAnimeList.push(fetched);
            } catch (err) {}
          }
        }
        setAnimeList(matchingAnimeList);
      }
    } catch (err: any) {
      console.error('Error loading anime portal content', err);
      
      // Fallback: If offline and no fresh cache, load all cached anime in history
      if (!isOnline || err.message === 'offline_no_cache') {
        const cachedAnime = cache.getAllCachedAnime();
        if (cachedAnime.length > 0) {
          // Filter to match category if relevant or just show all
          setAnimeList(cachedAnime.slice(0, 24));
          setIsShowingCachedData(true);
        } else {
          setAnimeList([]);
          setErrorMsg('Offline Mode Active: No offline cached anime found yet. Browse some titles while online to cache them!');
        }
      } else {
        setErrorMsg('We encountered an issue connecting to the database. Please try reloading.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Re-run whenever category, search, or favorites list changes
  useEffect(() => {
    setSelectedGenreId(null);
    setSelectedStudioId(null);
    setActiveStudioProfile(null);
    setSortBy('default');
    loadCategoryData();
  }, [activeCategory, debouncedSearch, favorites.length]);

  // Active Reminder Engine (Interval Polling every 5 seconds)
  useEffect(() => {
    const pollReminders = () => {
      const now = Date.now();
      let changed = false;

      const updatedReminders = reminders.map((rem) => {
        if (rem.active && new Date(rem.reminderTime).getTime() <= now) {
          // Trigger viewing notification!
          changed = true;
          triggerNotification(rem);
          return { ...rem, active: false };
        }
        return rem;
      });

      if (changed) {
        setReminders(updatedReminders);
        localStorage.setItem('anime_reminders', JSON.stringify(updatedReminders));
      }
    };

    const intervalId = setInterval(pollReminders, 5000);
    return () => clearInterval(intervalId);
  }, [reminders, notifications]);

  // Trigger internal notifications + system notification
  const triggerNotification = (reminder: ViewingReminder) => {
    const title = 'Viewing Session Commencing! 🎬';
    const message = `Time to tune in! Episode ${reminder.episodeNumber} of "${reminder.animeTitle}" is starting right now.`;

    // 1. In-App Toast Alert
    setActiveToast({
      title,
      message,
      animeImage: reminder.animeImage,
    });
    setTimeout(() => {
      setActiveToast(null);
    }, 6000);

    // 2. Persistent Notification Tab Log
    const newNotif: InAppNotification = {
      id: Date.now().toString(),
      title,
      message,
      animeId: reminder.animeId,
      animeImage: reminder.animeImage,
      type: 'reminder',
      date: new Date().toISOString(),
      read: false,
    };

    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);
    localStorage.setItem('anime_notifications', JSON.stringify(updatedNotifs));

    // 3. Browser Push Alert
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: reminder.animeImage || '/favicon.ico',
      });
    }
  };

  // Mock a new Episode release notification (Satisfying user interactive simulation)
  const handleTriggerMockRelease = () => {
    const titles = [
      { id: 21, name: 'One Piece', img: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=100' },
      { id: 31964, name: 'My Hero Academia', img: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=100' },
      { id: 40010, name: 'Jujutsu Kaisen', img: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=100' },
    ];
    const picked = titles[Math.floor(Math.random() * titles.length)];
    const ep = Math.floor(Math.random() * 12) + 1;

    const title = 'New Episode Released! ⚡';
    const message = `Official Subtitle Release: Season finale Episode ${ep} of "${picked.name}" is now online! Watch now.`;

    // Trigger Toast
    setActiveToast({
      title,
      message,
      animeImage: picked.img,
    });
    setTimeout(() => {
      setActiveToast(null);
    }, 6000);

    // Save Notification
    const newNotif: InAppNotification = {
      id: Date.now().toString(),
      title,
      message,
      animeId: picked.id,
      animeImage: picked.img,
      type: 'release',
      date: new Date().toISOString(),
      read: false,
    };

    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);
    localStorage.setItem('anime_notifications', JSON.stringify(updatedNotifs));

    // Browser Push
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: picked.img,
      });
    }
  };

  // Favorites Handlers
  const handleToggleFavorite = (e: React.MouseEvent, anime: JikanAnime) => {
    e.stopPropagation(); // Avoid opening modal

    const isFav = favorites.some((f) => f.mal_id === anime.mal_id);
    let updatedFavorites: JikanAnime[] = [];

    if (isFav) {
      updatedFavorites = favorites.filter((f) => f.mal_id !== anime.mal_id);
    } else {
      updatedFavorites = [...favorites, anime];
      // Keep anime detail fully cached for offline browse
      cache.set(`_anime_${anime.mal_id}`, anime);
    }

    setFavorites(updatedFavorites);
    localStorage.setItem('anime_favorites', JSON.stringify(updatedFavorites));
  };

  // Add Watch Reminders Handlers
  const handleAddReminder = (reminderData: Omit<ViewingReminder, 'id' | 'active'>) => {
    const newReminder: ViewingReminder = {
      ...reminderData,
      id: Date.now().toString(),
      active: true,
    };

    const updatedReminders = [newReminder, ...reminders];
    setReminders(updatedReminders);
    localStorage.setItem('anime_reminders', JSON.stringify(updatedReminders));
  };

  // Remove Watch Reminder
  const handleRemoveReminder = (id: string) => {
    const updated = reminders.filter((r) => r.id !== id);
    setReminders(updated);
    localStorage.setItem('anime_reminders', JSON.stringify(updated));
  };

  // Clear all notifications log
  const handleClearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem('anime_notifications');
  };

  // Mark all notifications as read
  const handleMarkAllRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem('anime_notifications', JSON.stringify(updated));
  };

  // Select anime detail directly
  const handleSelectAnime = (anime: JikanAnime) => {
    // Only one detail overlay is shown at a time
    setSelectedCharacter(null);
    setSelectedPerson(null);
    setSelectedAnime(anime);
    // Force cache current anime details so it can be browsed offline later
    cache.set(`_anime_${anime.mal_id}`, anime);
    // Update URL query parameters for Google indexing deep content
    const url = new URL(window.location.href);
    url.searchParams.set('anime', anime.mal_id.toString());
    window.history.pushState({}, '', url.toString());
  };

  const handleSelectAnimeById = async (malId: number) => {
    setSelectedCharacter(null);
    setSelectedPerson(null);

    // Look in cache first
    const cached = cache.get<JikanAnime>(`_anime_${malId}`);
    if (cached) {
      setSelectedAnime(cached);
      const url = new URL(window.location.href);
      url.searchParams.set('anime', malId.toString());
      window.history.pushState({}, '', url.toString());
      return;
    }

    if (!isOnline) {
      setActiveToast({
        title: 'Offline Action Restricted',
        message: 'This anime profile is not cached yet. Reconnect to the internet to fetch details.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await fetchJikan<JikanAnime>(`/anime/${malId}`);
      setSelectedAnime(result);
      const url = new URL(window.location.href);
      url.searchParams.set('anime', malId.toString());
      window.history.pushState({}, '', url.toString());
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseAnimeDetails = () => {
    setSelectedAnime(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('anime');
    url.searchParams.delete('id');
    window.history.pushState({}, '', url.toString());
  };

  const handleSelectCharacter = (character: JikanCharacterBrief) => {
    // Only one detail overlay is shown at a time
    setSelectedAnime(null);
    setSelectedPerson(null);
    setSelectedCharacter(character);
  };

  const handleCloseCharacterProfile = () => {
    setSelectedCharacter(null);
  };

  const handleSelectPerson = (person: JikanPersonBrief) => {
    setSelectedAnime(null);
    setSelectedCharacter(null);
    setSelectedPerson(person);
  };

  const handleClosePersonProfile = () => {
    setSelectedPerson(null);
  };

  const handleRollRandom = async () => {
    if (isRollingRandom) return;
    setIsRollingRandom(true);
    try {
      const result = await fetchJikan<any>('/random/anime', true);
      // Extra suspense timeout for premium dice roll feeling
      await new Promise((r) => setTimeout(r, 700));
      if (result) {
        setSelectedAnime(result);
        setActiveToast({
          title: '🎲 Fate Chosen!',
          message: `Randomly selected: ${result.title_english || result.title}`,
          animeImage: result.images?.jpg?.image_url || '',
        });
      }
    } catch (err) {
      console.error('Error rolling random anime', err);
    } finally {
      setIsRollingRandom(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className={`min-h-screen relative overflow-x-hidden font-sans transition-colors duration-500 ${
      theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#050508] text-slate-100'
    }`} id="main-app-container">
      
      {/* Dynamic SEO & OpenGraph Meta tags manager */}
      <SEOManager
        selectedAnime={selectedAnime}
        activeStudioProfile={activeStudioProfile}
        activeCategory={activeCategory}
        selectedCharacter={selectedCharacter}
        selectedPerson={selectedPerson}
      />
      
      {/* 3D Interactive Background (Supports Constellation & Warp Field Modes) */}
      <ThreeDBackground mode={backgroundStyle} />

      {/* Ambient gradient overlay for Frosted Glass effect */}
      {theme === 'dark' && (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/10 via-transparent to-fuchsia-950/10 pointer-events-none -z-10" />
      )}

      {/* Decorative Gradient overlays for light mode ambient background */}
      {theme === 'light' && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.05),transparent_50%),radial-gradient(circle_at_20%_80%,rgba(236,72,153,0.05),transparent_50%)] pointer-events-none -z-10" />
      )}

      {/* Connection Indicator Bar */}
      {!isOnline && (
        <div className="bg-amber-500 text-black py-2.5 px-4 text-xs font-bold text-center flex items-center justify-center gap-2 relative z-30 shadow-md border-b border-amber-600 animate-pulse" id="offline-bar">
          <WifiOff className="w-4.5 h-4.5" />
          <span>Offline Mode Active. Showing cached anime titles. You can still set viewing sessions and write reviews!</span>
        </div>
      )}

      {/* Main Container Header */}
      <header className={`sticky top-0 z-30 border-b transition-all duration-300 backdrop-blur-xl ${
        theme === 'light' ? 'bg-white/70 border-slate-200/80' : 'bg-white/5 border-white/5 shadow-[0_4px_30px_rgba(0,0,0,0.1)]'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex justify-between items-center gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="bg-gradient-to-tr from-blue-600 to-fuchsia-500 p-2 rounded-2xl shadow-lg shadow-blue-500/20 flex items-center justify-center">
              <Tv className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-sans font-black text-md sm:text-lg tracking-tighter bg-gradient-to-r from-blue-400 via-pink-400 to-fuchsia-500 bg-clip-text text-transparent uppercase italic">
                Anime Explorer
              </span>
              <span className={`hidden sm:inline-block text-[10px] font-mono tracking-widest uppercase ml-2 select-none border rounded px-1 py-0.2 text-center ${
                theme === 'light' ? 'border-slate-200 text-slate-500' : 'border-white/10 text-slate-400'
              }`}>
                v4 API
              </span>
            </div>
          </div>

          {/* Quick Search Bar */}
          <div className="flex-grow max-w-sm relative hidden md:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search anime, genres, titles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full text-xs rounded-full pl-10 ${
                speechSupported ? (searchQuery ? 'pr-16' : 'pr-10') : (searchQuery ? 'pr-10' : 'pr-4')
              } py-2.5 focus:outline-none transition-all ${
                theme === 'light'
                  ? 'bg-slate-100 border border-slate-200 focus:border-blue-400/50 focus:bg-white text-slate-800'
                  : 'bg-white/5 border border-white/10 focus:border-blue-500/50 focus:bg-white/10 text-slate-200 backdrop-blur-md'
              }`}
              id="search-input-desktop"
            />
            {speechSupported && (
              <button
                onClick={toggleVoiceSearch}
                style={{ right: searchQuery ? '36px' : '12px' }}
                className={`absolute top-1/2 -translate-y-1/2 p-1 rounded-full transition-all duration-300 cursor-pointer ${
                  isListening
                    ? 'text-red-500 bg-red-500/15 animate-pulse scale-110'
                    : theme === 'light'
                    ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/10'
                }`}
                title={isListening ? 'Listening... Click to stop' : 'Search by Voice'}
                id="voice-search-desktop"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
            )}
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Controls Right */}
          <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
            
            {/* Random Dice Roll Button */}
            <button
              onClick={handleRollRandom}
              disabled={isRollingRandom}
              className={`p-2.5 rounded-full border cursor-pointer transition-all hover:scale-105 active:scale-95 flex items-center justify-center ${
                isRollingRandom ? 'animate-spin' : ''
              } ${
                theme === 'light' 
                  ? 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200' 
                  : 'bg-white/5 border-white/10 text-slate-300 hover:text-slate-100 hover:bg-white/10'
              }`}
              title="Roll a Random Anime (Dice Roll)"
              id="random-roll-btn"
            >
              <Dice5 className={`w-4 h-4 ${isRollingRandom ? 'text-purple-400' : 'text-emerald-500 dark:text-emerald-400'}`} />
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-2.5 rounded-full border cursor-pointer transition-all hover:scale-105 active:scale-95 ${
                theme === 'light' 
                  ? 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200' 
                  : 'bg-white/5 border-white/10 text-slate-300 hover:text-slate-100 hover:bg-white/10'
              }`}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              id="theme-toggle-btn"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification Alert Bell */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className={`p-2.5 rounded-full border cursor-pointer relative transition-all hover:scale-105 active:scale-95 ${
                theme === 'light' 
                  ? 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200' 
                  : 'bg-white/5 border-white/10 text-slate-300 hover:text-slate-100 hover:bg-white/10'
              }`}
              title="Notifications & Watch Reminders"
              id="notifications-bell-btn"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border border-black animate-pulse shadow-md">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 min-h-[calc(100vh-80px)]">
        
        {/* Mobile Search input (shows only on mobile) */}
        <div className="relative md:hidden w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search anime..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full text-xs rounded-full pl-10 ${
              speechSupported ? (searchQuery ? 'pr-16' : 'pr-10') : (searchQuery ? 'pr-10' : 'pr-4')
            } py-2.5 focus:outline-none transition-all ${
              theme === 'light'
                ? 'bg-slate-100 border border-slate-200 focus:border-blue-400/50 focus:bg-white text-slate-800'
                : 'bg-white/5 border border-white/10 focus:border-blue-500/50 focus:bg-white/10 text-slate-200 backdrop-blur-md'
            }`}
            id="search-input-mobile"
          />
          {speechSupported && (
            <button
              onClick={toggleVoiceSearch}
              style={{ right: searchQuery ? '38px' : '14px' }}
              className={`absolute top-1/2 -translate-y-1/2 p-1 rounded-full transition-all duration-300 cursor-pointer ${
                isListening
                  ? 'text-red-500 bg-red-500/15 animate-pulse scale-110'
                  : theme === 'light'
                  ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-white/10'
              }`}
              title={isListening ? 'Listening... Click to stop' : 'Search by Voice'}
              id="voice-search-mobile"
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
          )}
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Feature Navigation Category Carousel */}
        <div className="flex gap-2.5 overflow-x-auto pb-1.5 scrollbar-hide shrink-0" id="category-scroller">
          {[
            { id: 'season', label: 'Trending This Season', icon: Flame },
            { id: 'top', label: 'Rankings Hub', icon: Trophy },
            { id: 'seasons', label: 'Season Archive', icon: History },
            { id: 'schedule', label: 'Airing Schedules', icon: Calendar },
            { id: 'characters', label: 'Character Directory', icon: Users },
            { id: 'people', label: 'Voice Actors & Staff', icon: Mic2 },
            { id: 'wiki', label: 'Trope Scholar Wiki', icon: BookMarked },
            { id: 'manga', label: 'Explore Manga & Novels', icon: BookOpen },
            { id: 'articles', label: 'Editorial & News', icon: Newspaper },
            { id: 'watch', label: 'Teasers & Reviews Feed', icon: Compass },
            { id: 'favorites', label: 'My Library Favorites', icon: Heart },
            { id: 'reminders', label: 'Active Watch List', icon: Bell },
            { id: 'about', label: 'About Us', icon: Info },
          ].map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id && searchQuery.trim() === '';
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory(cat.id as any);
                }}
                className={`flex items-center gap-2 px-4.5 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer hover:scale-103 active:scale-98 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white shadow-lg shadow-blue-500/15'
                    : theme === 'light'
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    : 'bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300'
                }`}
                id={`cat-btn-${cat.id}`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'animate-pulse' : ''}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Manual banner slot intentionally omitted: no real AdSense ad-unit
            ID exists for this placement yet. Google Auto Ads (index.html)
            handles ad placement sitewide instead — see src/lib/ads.ts. */}

        {/* Active Title Banner */}
        <div className="flex justify-between items-center flex-wrap gap-4 border-b border-slate-200/60 dark:border-white/5 pb-5">
          <div>
            <h1 className={`font-sans font-extrabold text-xl sm:text-2xl tracking-tight leading-none ${
              theme === 'light' ? 'text-slate-850' : 'text-slate-100'
            }`}>
              {searchQuery.trim() !== '' ? (
                <span>Search results for "{searchQuery}"</span>
              ) : activeCategory === 'season' ? (
                <span>Trending This Season</span>
              ) : activeCategory === 'top' ? (
                <span>Rankings Hub</span>
              ) : activeCategory === 'seasons' ? (
                <span>Season Archive</span>
              ) : activeCategory === 'schedule' ? (
                <span>Weekly Airing Schedules</span>
              ) : activeCategory === 'characters' ? (
                <span>Character Directory</span>
              ) : activeCategory === 'people' ? (
                <span>Voice Actors & Staff Directory</span>
              ) : activeCategory === 'wiki' ? (
                <span>Trope Scholar Wiki</span>
              ) : activeCategory === 'manga' ? (
                <span>Explore Manga & Light Novels</span>
              ) : activeCategory === 'articles' ? (
                <span>Editorial & News Articles</span>
              ) : activeCategory === 'watch' ? (
                <span>Trailers & Reviews Hub</span>
              ) : activeCategory === 'favorites' ? (
                <span>My Library Favorites</span>
              ) : activeCategory === 'reminders' ? (
                <span>Active Watch List</span>
              ) : (
                <span>About Developer & Showcase</span>
              )}
            </h1>
            <p className={`text-xs mt-1.5 font-sans leading-relaxed ${
              theme === 'light' ? 'text-slate-500' : 'text-slate-400'
            }`}>
              {activeCategory === 'about'
                ? 'Connect with us, check out published NuGet libraries, and visit our ecosystem.'
                : activeCategory === 'top'
                ? 'Community-driven leaderboards for anime, manga, characters, voice actors, and the latest reviews.'
                : activeCategory === 'seasons'
                ? 'Browse every broadcast season on record, all the way back to the earliest years of television anime.'
                : activeCategory === 'characters'
                ? 'Search and browse the cast of the anime & manga universe, ranked by community favorites.'
                : activeCategory === 'people'
                ? 'Search and browse the voice actors, directors, and staff who bring anime to life.'
                : isShowingCachedData
                ? 'Displaying offline cached versions. Establish an internet connection to refresh.'
                : 'Instantly synced with standard Jikan JCS metadata.'}
            </p>
          </div>

          {/* Controls Container */}
          {!['schedule', 'manga', 'watch', 'about', 'articles', 'wiki', 'top', 'seasons', 'characters', 'people'].includes(activeCategory) && (
            <div className="flex items-center gap-3.5 flex-wrap">
              {/* Genre Filter Dropdown */}
              {availableGenres.length > 0 && (
                <div className="flex items-center gap-2" id="genre-filter-container">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Genre:
                  </span>
                  <select
                    id="genre-select"
                    value={selectedGenreId || ''}
                    onChange={(e) => setSelectedGenreId(e.target.value ? Number(e.target.value) : null)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer outline-none focus:ring-1 focus:ring-purple-500/50 ${
                      theme === 'light'
                        ? 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                        : 'bg-[#12121e] border-white/5 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <option value="" className={theme === 'light' ? 'text-slate-850' : 'bg-slate-950 text-slate-200'}>
                      All Genres ({uniqueAnimeList.length})
                    </option>
                    {availableGenres.map((genre) => {
                      const count = uniqueAnimeList.filter((anime) =>
                        anime.genres?.some((g) => g.mal_id === genre.id)
                      ).length;
                      return (
                        <option
                          key={genre.id}
                          value={genre.id}
                          className={theme === 'light' ? 'text-slate-850' : 'bg-slate-950 text-slate-200'}
                        >
                          {genre.name} ({count})
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {/* Studio Filter Dropdown */}
              {availableStudios.length > 0 && (
                <div className="flex items-center gap-2" id="studio-filter-container">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Studio:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <select
                      id="studio-select"
                      value={selectedStudioId || ''}
                      onChange={(e) => setSelectedStudioId(e.target.value ? Number(e.target.value) : null)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer outline-none focus:ring-1 focus:ring-purple-500/50 ${
                        theme === 'light'
                          ? 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                          : 'bg-[#12121e] border-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <option value="" className={theme === 'light' ? 'text-slate-850' : 'bg-slate-950 text-slate-200'}>
                        All Studios ({uniqueAnimeList.length})
                      </option>
                      {availableStudios.map((studio) => {
                        const count = uniqueAnimeList.filter((anime) =>
                          anime.studios?.some((s) => s.mal_id === studio.id)
                        ).length;
                        return (
                          <option
                            key={studio.id}
                            value={studio.id}
                            className={theme === 'light' ? 'text-slate-850' : 'bg-slate-950 text-slate-200'}
                          >
                            {studio.name} ({count})
                          </option>
                        );
                      })}
                    </select>

                    {selectedStudioId && (
                      <button
                        onClick={() => {
                          const name = availableStudios.find((s) => s.id === selectedStudioId)?.name || 'Studio';
                          setActiveStudioProfile({ id: selectedStudioId, name });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white transition-all cursor-pointer flex items-center gap-1 border border-blue-500/15"
                        title="View Detailed Studio Profile"
                      >
                        <span>Profile</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Sort By Dropdown */}
              {uniqueAnimeList.length > 0 && (
                <div className="flex items-center gap-2" id="sort-filter-container">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Sort by:
                  </span>
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer outline-none focus:ring-1 focus:ring-purple-500/50 ${
                      theme === 'light'
                        ? 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                        : 'bg-[#12121e] border-white/5 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <option value="default" className={theme === 'light' ? 'text-slate-850' : 'bg-slate-950 text-slate-200'}>
                      Default Rank
                    </option>
                    <option value="rating" className={theme === 'light' ? 'text-slate-850' : 'bg-slate-950 text-slate-200'}>
                      Rating (Highest First)
                    </option>
                    <option value="popularity" className={theme === 'light' ? 'text-slate-850' : 'bg-slate-950 text-slate-200'}>
                      Popularity (Most Popular)
                    </option>
                    <option value="release" className={theme === 'light' ? 'text-slate-850' : 'bg-slate-950 text-slate-200'}>
                      Release Date (Newest First)
                    </option>
                  </select>
                </div>
              )}

              {/* 3D Feature Controls */}
              {searchQuery.trim() === '' && ['season', 'favorites', 'reminders'].includes(activeCategory) && (
                <div className="flex items-center gap-3 flex-wrap">
                  {/* View Mode: Grid vs 3D Showroom */}
                  <div className={`p-1 rounded-xl flex items-center gap-1 border ${
                    theme === 'light' ? 'bg-slate-100/80 border-slate-200' : 'bg-white/5 border-white/5'
                  }`}>
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        viewMode === 'grid'
                          ? theme === 'light'
                            ? 'bg-white text-slate-800 shadow-sm'
                            : 'bg-white/10 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                      id="viewmode-grid-btn"
                    >
                      Grid View
                    </button>
                    <button
                      onClick={() => setViewMode('3d')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        viewMode === '3d'
                          ? 'bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                      id="viewmode-3d-btn"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-current" />
                      3D Showroom
                    </button>
                  </div>

                  {/* Background 3D Effect Mode: Constellation vs Warp Field */}
                  <div className={`p-1 rounded-xl flex items-center gap-1 border ${
                    theme === 'light' ? 'bg-slate-100/80 border-slate-200' : 'bg-white/5 border-white/5'
                  }`}>
                    <button
                      onClick={() => setBackgroundStyle('constellation')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        backgroundStyle === 'constellation'
                          ? theme === 'light'
                            ? 'bg-white text-slate-800 shadow-sm'
                            : 'bg-white/10 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                      id="bg-constellation-btn"
                      title="3D Parallax Constellation Background"
                    >
                      Parallax
                    </button>
                    <button
                      onClick={() => setBackgroundStyle('warp')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        backgroundStyle === 'warp'
                          ? 'bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                      id="bg-warp-btn"
                      title="3D Starfield Warp Speed Background"
                    >
                      Warp Field
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Loader Panel */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4" id="main-loader-screen">
            <Loader2 className="w-10 h-10 animate-spin text-purple-500 filter drop-shadow-[0_0_8px_rgba(168,85,247,0.4)]" />
            <span className="text-xs font-mono text-slate-400 animate-pulse uppercase tracking-wider">Synchronizing Anime Library...</span>
          </div>
        )}

        {/* Error Banner Panel */}
        {errorMsg && !isLoading && (
          <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl max-w-lg mx-auto text-center space-y-3" id="error-screen">
            <WifiOff className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-wide">Network Synchronization Alert</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{errorMsg}</p>
            <button
              onClick={loadCategoryData}
              className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md"
            >
              Retry Sync
            </button>
          </div>
        )}

        {/* Studio Profile View (Exclusive Main View if selected) */}
        {!isLoading && !errorMsg && activeStudioProfile && (
          <div className="mb-12">
            <StudioProfile
              studio={activeStudioProfile}
              onClose={() => setActiveStudioProfile(null)}
              onSelectAnime={handleSelectAnime}
              theme={theme}
            />
          </div>
        )}

        {/* Anime Cards Grid */}
        {!isLoading && !errorMsg && !activeStudioProfile && (
          <div className="space-y-8">
            {activeCategory === 'season' && searchQuery.trim() === '' && (
              <TrendingAnalytics theme={theme} />
            )}

            {activeCategory === 'schedule' ? (
              <AiringSchedule onSelect={handleSelectAnime} theme={theme} />
            ) : activeCategory === 'wiki' ? (
              <WikiContext theme={theme} />
            ) : activeCategory === 'manga' ? (
              <MangaExplorer theme={theme} />
            ) : activeCategory === 'watch' ? (
              <WatchHub onSelectAnime={handleSelectAnimeById} theme={theme} />
            ) : activeCategory === 'about' ? (
              <AboutUs theme={theme} />
            ) : activeCategory === 'articles' ? (
              <EditorialArticles theme={theme} />
            ) : activeCategory === 'top' ? (
              <RankingsHub
                theme={theme}
                onSelectAnime={handleSelectAnime}
                onSelectAnimeById={handleSelectAnimeById}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onSelectCharacter={handleSelectCharacter}
                onSelectPerson={handleSelectPerson}
              />
            ) : activeCategory === 'seasons' ? (
              <SeasonArchive theme={theme} onSelect={handleSelectAnime} favorites={favorites} onToggleFavorite={handleToggleFavorite} />
            ) : activeCategory === 'characters' ? (
              <CharacterDirectory theme={theme} onSelectCharacter={handleSelectCharacter} />
            ) : activeCategory === 'people' ? (
              <PeopleDirectory theme={theme} onSelectPerson={handleSelectPerson} />
            ) : uniqueAnimeList.length === 0 ? (
              <div className="space-y-12" id="empty-state-container">
                {/* 1. Header Card explaining status */}
                <div className={`text-center py-10 border rounded-2xl max-w-2xl mx-auto p-6 space-y-3 ${
                  theme === 'light' ? 'bg-white border-slate-200' : 'bg-[#12121e]/80 border-white/5'
                }`} id="empty-state-grid">
                  <Compass className="w-10 h-10 text-purple-500 mx-auto animate-spin" style={{ animationDuration: '8s' }} />
                  <h3 className={`font-sans font-black text-sm tracking-wide uppercase ${theme === 'light' ? 'text-slate-800' : 'text-slate-200'}`}>
                    {activeCategory === 'favorites' ? 'My Library Favorites is Empty' : activeCategory === 'reminders' ? 'Active Watch List is Empty' : 'No Anime Titles Found'}
                  </h3>
                  <p className={`text-xs leading-relaxed max-w-md mx-auto ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                    {activeCategory === 'favorites'
                      ? "You haven't added any titles to your personal catalog folders yet. Check out the spotlights below or return to 'Trending This Season' to build your collection!"
                      : activeCategory === 'reminders'
                      ? "You don't have any active broadcast synchronization alerts scheduled. Read our guide below to learn how seasonal schedules align with global streams."
                      : "We couldn't find matching titles. Try checking the spelling or resetting query criteria."}
                  </p>
                </div>

                {/* 2. Rich content fallback spotlight for Favorites tab */}
                {activeCategory === 'favorites' && (
                  <div className="space-y-6 max-w-5xl mx-auto" id="curated-spotlight-favorites">
                    <div className="border-b border-slate-200/60 dark:border-white/5 pb-3">
                      <div className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-rose-500 animate-pulse" />
                        <h4 className={`text-sm font-sans font-black uppercase tracking-wider ${theme === 'light' ? 'text-slate-800' : 'text-slate-200'}`}>
                          Scholars' Spotlight: Essential Masterpieces Every Fan Should Know
                        </h4>
                      </div>
                      <p className={`text-xs mt-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                        Start your journey by exploring these critically acclaimed, foundational classics. Click any title to examine full profiles and add them to your folder.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        {
                          mal_id: 5114,
                          title: "Fullmetal Alchemist: Brotherhood",
                          genres: [{ name: "Action" }, { name: "Adventure" }, { name: "Fantasy" }],
                          score: 9.1,
                          studio: "Bones",
                          episodes: 64,
                          synopsis: "Two brothers, Edward and Alphonse Elric, search for the philosopher's stone to restore their bodies after a failed human transmutation. This series is universally praised for its flawless pacing, deep exploration of theological and ethical questions, and emotional character arcs.",
                          img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=400&auto=format&fit=crop&q=60"
                        },
                        {
                          mal_id: 9253,
                          title: "Steins;Gate",
                          genres: [{ name: "Sci-Fi" }, { name: "Thriller" }],
                          score: 9.07,
                          studio: "White Fox",
                          episodes: 24,
                          synopsis: "A self-proclaimed mad scientist, Okabe Rintarou, accidentally invents a device that can send text messages to the past, triggering a chaotic timeline cascade. Highly celebrated for its watertight time-travel logic, incredible character development, and a gripping sci-fi thriller plot.",
                          img: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&auto=format&fit=crop&q=60"
                        },
                        {
                          mal_id: 19,
                          title: "Monster",
                          genres: [{ name: "Mystery" }, { name: "Drama" }, { name: "Suspense" }],
                          score: 8.87,
                          studio: "Madhouse",
                          episodes: 74,
                          synopsis: "An elite neurosurgeon, Dr. Kenzou Tenma, saves the life of a young boy instead of a prominent politician, only to realize years later that the saved boy has grown into a charismatic, sociopathic serial killer. A slow-burn, masterfully written psychological thriller that explores the nature of absolute good and evil.",
                          img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=60"
                        },
                        {
                          mal_id: 2904,
                          title: "Code Geass: Lelouch of the Rebellion",
                          genres: [{ name: "Action" }, { name: "Sci-Fi" }, { name: "Drama" }],
                          score: 8.7,
                          studio: "Sunrise",
                          episodes: 25,
                          synopsis: "An exiled prince, Lelouch Vi Britannia, gains a powerful visual command capability known as 'Geass' and leads a secret rebellion against his father's global empire. A masterclass in suspense, high-stakes tactical chess matches, and one of the most legendary, universally praised endings in television history.",
                          img: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=400&auto=format&fit=crop&q=60"
                        }
                      ].map((item) => (
                        <div 
                          key={item.mal_id}
                          className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col md:flex-row gap-4 items-start ${
                            theme === 'light' 
                              ? 'bg-white border-slate-200 hover:border-purple-400/50 hover:shadow-md' 
                              : 'bg-white/3 border-white/5 hover:border-purple-500/20 hover:bg-white/5'
                          }`}
                        >
                          <img 
                            src={item.img} 
                            alt={item.title} 
                            className="w-full md:w-24 h-36 object-cover rounded-xl shrink-0 brightness-90 shadow-sm"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-grow space-y-2 flex flex-col h-full justify-between">
                            <div>
                              <div className="flex justify-between items-start gap-1">
                                <h5 className={`font-sans font-black text-xs sm:text-sm line-clamp-1 ${theme === 'light' ? 'text-slate-900' : 'text-slate-100'}`}>
                                  {item.title}
                                </h5>
                                <span className="bg-amber-500/10 text-amber-500 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0">
                                  ★ {item.score}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {item.genres.map((g, idx) => (
                                  <span key={idx} className="text-[8px] font-mono px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-500 uppercase">
                                    {g.name}
                                  </span>
                                ))}
                                <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded border uppercase ${
                                  theme === 'light' ? 'border-slate-200 text-slate-500' : 'border-white/5 text-slate-400'
                                }`}>
                                  Studio: {item.studio}
                                </span>
                              </div>
                              <p className={`text-[11px] leading-relaxed mt-2 text-justify line-clamp-3 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                                {item.synopsis}
                              </p>
                            </div>
                            <div className="pt-2">
                              <button
                                onClick={() => handleSelectAnimeById(item.mal_id)}
                                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-[10px] tracking-wide uppercase shadow-md transition-all cursor-pointer"
                              >
                                View Live Profile details
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Rich content fallback spotlight for Reminders tab */}
                {activeCategory === 'reminders' && (
                  <div className="space-y-6 max-w-4xl mx-auto text-xs leading-relaxed text-justify" id="curated-spotlight-reminders">
                    <div className="border-b border-slate-200/60 dark:border-white/5 pb-3">
                      <div className="flex items-center gap-2">
                        <BookMarked className="w-4 h-4 text-purple-500" />
                        <h4 className={`text-sm font-sans font-black uppercase tracking-wider ${theme === 'light' ? 'text-slate-800' : 'text-slate-200'}`}>
                          Educational Guide: The Seasonal Broadcast & Syndication Framework
                        </h4>
                      </div>
                      <p className={`text-xs mt-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                        Learn how modern Japanese broadcasting networks coordinate with streaming services, license blocks, and localization cycles.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className={`p-5 rounded-2xl border space-y-3 ${
                        theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/3 border-white/5'
                      }`}>
                        <h5 className={`font-bold font-sans text-xs sm:text-sm ${theme === 'light' ? 'text-slate-900' : 'text-slate-200'}`}>
                          1. What are Simulcasts and Simulpubs?
                        </h5>
                        <p className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>
                          In the pre-digital era, international fans often had to wait months or years for home-video releases of localized anime. Today, the industry operates on a <em>simulcast</em> schedule. Licensing corporations (such as Crunchyroll or Netflix) synchronize with Japanese broadcast keys to release subbed episodes globally within 1 to 2 hours of their live television premiere in Tokyo.
                        </p>
                        <p className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>
                          This requires massive coordination: translation, QA reviews, and subtitle timing files must be assembled and verified in absolute secrecy before the broadcast is completed in Japan to protect against early leaks.
                        </p>
                      </div>

                      <div className={`p-5 rounded-2xl border space-y-3 ${
                        theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/3 border-white/5'
                      }`}>
                        <h5 className={`font-bold font-sans text-xs sm:text-sm ${theme === 'light' ? 'text-slate-900' : 'text-slate-200'}`}>
                          2. How TV Tokyo's Blocks Align with Global Streams
                        </h5>
                        <p className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>
                          In Japan, most anime runs late-night in dedicated blocks (such as Fuji TV's <em>Noitamina</em> or TV Tokyo's late-night anime slots). Late-night airing allows series to cover complex themes and mature demographics that daytime programming restricts. Because late-night Japanese broadcasts align with Western daytime schedules, fans can tune in synchronously without disruption.
                        </p>
                        <p className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>
                          Schedules on our dashboard correspond to Jikan API broadcast listings, representing the official Japanese TV listing time, which are then localized to user local browser coordinates.
                        </p>
                      </div>
                    </div>

                    <div className={`p-5 rounded-xl border space-y-4 ${
                      theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/2 border-white/5'
                    }`}>
                      <h5 className={`font-sans font-black text-xs uppercase tracking-wider ${theme === 'light' ? 'text-purple-600' : 'text-purple-400'}`}>
                        Quick FAQ & Scheduling Troubleshooting
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1">
                          <h6 className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-slate-200'}`}>
                            Why is an episode not released on streaming despite airing?
                          </h6>
                          <p className={theme === 'light' ? 'text-slate-500' : 'text-slate-400'}>
                            Simulcast licensing agreements can have variable delay windows (e.g., 24 hours to 7 days). Additionally, visual quality touch-ups and localized censorship compliance may cause delays.
                          </p>
                        </div>
                        <div className="space-y-1">
                          <h6 className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-slate-200'}`}>
                            How do I set watch reminders on this app?
                          </h6>
                          <p className={theme === 'light' ? 'text-slate-500' : 'text-slate-400'}>
                            Find any airing anime on the 'Weekly Airing Schedules' tab or general grid, click the 'Add Watch Reminder' button, configure your episode and target alert time, and your browser will alert you when transmission begins!
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : filteredAnimeList.length === 0 ? (
              <div className="text-center py-20 bg-slate-900/10 border border-slate-850 rounded-2xl max-w-lg mx-auto p-6 space-y-3" id="empty-state-genre-grid">
                <Compass className="w-12 h-12 text-slate-750 mx-auto" />
                <h3 className="font-sans font-bold text-slate-300 text-sm tracking-wide uppercase">No matches for current filters</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  No anime titles in the current view match your selected genre or studio combination.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSelectedGenreId(null);
                      setSelectedStudioId(null);
                    }}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md"
                  >
                    Clear Filter Criteria
                  </button>
                </div>
              </div>
            ) : viewMode === '3d' ? (
              <ThreeDCarousel
                animeList={sortedAnimeList}
                onSelect={handleSelectAnime}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                theme={theme}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6" id="cards-grid">
                <AnimatePresence mode="popLayout">
                  {sortedAnimeList.map((anime) => (
                    <AnimeCard
                      key={anime.mal_id}
                      anime={anime}
                      onSelect={handleSelectAnime}
                      isFavorite={favorites.some((f) => f.mal_id === anime.mal_id)}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* Static Publisher Content Sections for AdSense Verification & High-Value Reading */}
        <section className={`mt-12 p-8 rounded-3xl border transition-all duration-300 space-y-8 ${
          theme === 'light'
            ? 'bg-slate-50 border-slate-200/80 text-slate-700 shadow-sm'
            : 'bg-[#090911]/60 border-white/5 text-slate-350'
        }`} id="educational-static-modules">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Anime Trends Explained Module */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className={`font-sans font-black text-base tracking-tight ${
                  theme === 'light' ? 'text-slate-800' : 'text-slate-200'
                }`}>
                  Anime Trends Explained: The Landscape of Modern Otaku Culture
                </h3>
              </div>
              <div className="space-y-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400 text-justify">
                <p>
                  The world of Japanese animation is evolving at an unprecedented pace. In 2026, we are witnessing a substantial shift towards complex narrative systems and dark fantasy subversions. Traditional "zero-to-hero" Shonen blueprints have been adapted into fast-paced, high-stakes psychological dramas where protagonists deal with profound societal anxieties, ethical gray areas, and realistic consequences.
                </p>
                <p>
                  Concurrently, international co-productions and advanced hybrid 3D-CGI choreography have elevated the visual standards of industry leading studios like MAPPA, Ufotable, and Wit Studio. Viewers no longer just seek action; they expect thematic depth, pristine environmental storytelling (often inspired by Shinto animism or eco-critical philosophies), and complex character development.
                </p>
                <p>
                  As seasonal releases reach wider global streaming audiences, real-time scheduling tracking, user-curated libraries, and critical fan evaluations have become essential tools for discovering hidden gems amidst the hundreds of titles broadcasted annually.
                </p>
              </div>
            </div>

            {/* How to Use Anime Explorer Module */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-fuchsia-500/10 text-fuchsia-500">
                  <Compass className="w-4 h-4" />
                </div>
                <h3 className={`font-sans font-black text-base tracking-tight ${
                  theme === 'light' ? 'text-slate-800' : 'text-slate-200'
                }`}>
                  How to Use Anime Explorer: Maximize Your Discovery Experience
                </h3>
              </div>
              <div className="space-y-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                <p>
                  Anime Explorer is designed to serve as your comprehensive visual dashboard for exploring licensed anime metadata, active schedules, and community news. Here is how to fully leverage its features:
                </p>
                <ul className="list-disc list-inside space-y-1.5 pl-1 text-slate-500 dark:text-slate-400">
                  <li>
                    <strong className={theme === 'light' ? 'text-slate-700' : 'text-slate-300'}>Dynamic Categorization:</strong> Switch between current seasonal simulcasts, all-time highest-rated masterpieces, and up-to-date weekly airing calendars using the main navigation bar.
                  </li>
                  <li>
                    <strong className={theme === 'light' ? 'text-slate-700' : 'text-slate-300'}>3D Immersive Carousel:</strong> Tap the "3D View" mode to toggle an interactive, hardware-accelerated carousel layout that turns static grid results into a fluid dimensional showcase.
                  </li>
                  <li>
                    <strong className={theme === 'light' ? 'text-slate-700' : 'text-slate-300'}>Watch List & Reminders:</strong> Star items to populate your personal Library Favorites. For ongoing seasonal releases, register customized in-app notification alerts so you never miss a newly broadcasted episode.
                  </li>
                  <li>
                    <strong className={theme === 'light' ? 'text-slate-700' : 'text-slate-300'}>Integrated Reviews & Teasers:</strong> Deep-dive into detailed summaries, studio statistics, character casts, and official teasers directly within our sleek details overlay pane.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Manual banner slot intentionally omitted: see note above the
            top-dashboard placement — Auto Ads handles placement instead. */}
      </main>

      {/* Footer component */}
      <footer className={`border-t py-10 transition-all duration-300 mt-auto ${
        theme === 'light' 
          ? 'bg-white border-slate-200 text-slate-600' 
          : 'bg-[#06060c] border-white/5 text-slate-400'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-blue-600 to-fuchsia-500 p-1.5 rounded-lg text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className={`font-sans font-black text-sm tracking-tight ${
              theme === 'light' ? 'text-slate-800' : 'text-slate-200'
            }`}>
              Anime Explorer
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('articles');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-blue-500 transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeCategory === 'articles' ? 'text-blue-500 font-bold' : ''
              }`}
            >
              <Newspaper className="w-3.5 h-3.5" />
              <span>Editorial & News</span>
            </button>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('about');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-blue-500 transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeCategory === 'about' ? 'text-blue-500 font-bold' : ''
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>About Us</span>
            </button>
            <button
              onClick={() => setIsPrivacyOpen(true)}
              className="hover:text-blue-500 transition-colors flex items-center gap-1.5 cursor-pointer text-slate-500 dark:text-slate-400"
              id="privacy-footer-link"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Privacy & Disclosures</span>
            </button>
            <button
              onClick={() => setIsContentIndexOpen(true)}
              className="hover:text-purple-500 text-purple-600 dark:text-purple-400 font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              id="content-index-footer-link"
            >
              <MapIcon className="w-3.5 h-3.5 animate-pulse" />
              <span>Content Index</span>
            </button>
            <a
              href="https://github.com/negirox"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fuchsia-500 transition-colors flex items-center gap-1.5"
            >
              <Github className="w-3.5 h-3.5" />
              <span>Developer Profile</span>
            </a>
          </div>

          <div className="text-[10px] font-mono text-slate-500">
            &copy; {new Date().getFullYear()} Anime Explorer.
          </div>
        </div>
      </footer>

      {/* Floating In-App Toast Notification */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm bg-slate-950/95 border border-purple-500/40 rounded-2xl p-4 shadow-[0_10px_35px_rgba(168,85,247,0.25)] flex gap-3.5 backdrop-blur-xl"
            id="toast-notification-banner"
          >
            {/* Tone Sound Effect */}
            <audio autoPlay src="https://assets.mixkit.co/active_storage/sfx/2869/2869-600.wav" className="hidden" />

            {activeToast.animeImage && (
              <div className="w-12 h-16 rounded overflow-hidden shrink-0 bg-slate-900 border border-slate-800">
                <img src={activeToast.animeImage} alt="Cover Thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            )}
            <div className="flex-grow space-y-1 min-w-0">
              <div className="flex justify-between items-start gap-1">
                <h4 className="font-bold text-slate-100 text-xs tracking-wide flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                  <span>{activeToast.title}</span>
                </h4>
                <button
                  onClick={() => setActiveToast(null)}
                  className="p-1 text-slate-400 hover:text-slate-200 rounded-md transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">{activeToast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drawer Panel Right (Notifications & Reminders list) */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            {/* Dark overlay for drawer backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-black z-45"
            />
            <RemindersDrawer
              onClose={() => setIsDrawerOpen(false)}
              onSelectAnimeById={handleSelectAnimeById}
              reminders={reminders}
              onRemoveReminder={handleRemoveReminder}
              notifications={notifications}
              onClearNotifications={handleClearNotifications}
              onMarkAllRead={handleMarkAllRead}
              onTriggerMockRelease={handleTriggerMockRelease}
            />
          </>
        )}
      </AnimatePresence>

      {/* Immersive Anime Details Modal Drawer Overlay */}
      <AnimatePresence>
        {selectedAnime && (
          <AnimeDetails
            anime={selectedAnime}
            onClose={handleCloseAnimeDetails}
            isFavorite={favorites.some((f) => f.mal_id === selectedAnime.mal_id)}
            onToggleFavorite={handleToggleFavorite}
            onAddReminder={handleAddReminder}
            isOnline={isOnline}
            onSelectStudio={(studio) => {
              setActiveStudioProfile(studio);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectCharacter={handleSelectCharacter}
          />
        )}
      </AnimatePresence>

      {/* Character Profile Overlay */}
      <AnimatePresence>
        {selectedCharacter && (
          <CharacterProfile
            character={selectedCharacter}
            onClose={handleCloseCharacterProfile}
            onSelectAnime={handleSelectAnime}
            onSelectPerson={handleSelectPerson}
            onLoaded={(full) => setSelectedCharacter({ mal_id: full.mal_id, name: full.name, images: full.images })}
            theme={theme}
          />
        )}
      </AnimatePresence>

      {/* Voice Actor / Staff Profile Overlay */}
      <AnimatePresence>
        {selectedPerson && (
          <PersonProfile
            person={selectedPerson}
            onClose={handleClosePersonProfile}
            onSelectAnime={handleSelectAnime}
            onSelectCharacter={handleSelectCharacter}
            onLoaded={(full) => setSelectedPerson({ mal_id: full.mal_id, name: full.name, images: full.images })}
            theme={theme}
          />
        )}
      </AnimatePresence>

      {/* Search-Engine Optimized Content Index / Sitemap Overlay */}
      <AnimatePresence>
        {isContentIndexOpen && (
          <ContentIndex
            onClose={() => setIsContentIndexOpen(false)}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            animeList={uniqueAnimeList}
            onSelectAnimeById={handleSelectAnimeById}
            theme={theme}
          />
        )}
      </AnimatePresence>

      {/* AdSense Privacy Policy Modal & Consent Banner */}
      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
        theme={theme}
      />
      <CookieConsentBanner
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
        theme={theme}
      />
    </div>
  );
}
