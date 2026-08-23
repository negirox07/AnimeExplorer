export interface AnimeImage {
  image_url: string;
  small_image_url: string;
  large_image_url: string;
}

export interface AnimeImages {
  jpg: AnimeImage;
  webp?: AnimeImage;
}

export interface AnimeTrailer {
  youtube_id: string | null;
  url: string | null;
  embed_url: string | null;
}

export interface AnimeCharacter {
  character: {
    mal_id: number;
    url: string;
    images: AnimeImages;
    name: string;
  };
  role: string;
}

export interface JikanAnime {
  mal_id: number;
  url: string;
  images: AnimeImages;
  trailer: AnimeTrailer;
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  type: string;
  source: string;
  episodes: number | null;
  status: string;
  airing: boolean;
  aired: {
    string: string;
  };
  duration: string;
  rating: string;
  score: number | null;
  scored_by: number | null;
  rank: number | null;
  popularity: number | null;
  synopsis: string;
  background: string | null;
  season: string | null;
  year: number | null;
  broadcast: {
    day: string | null;
    time: string | null;
    timezone: string | null;
    string: string | null;
  };
  genres: Array<{ mal_id: number; name: string }>;
  studios: Array<{ mal_id: number; name: string }>;
}

export interface UserReview {
  id: string;
  animeId: number;
  animeTitle: string;
  rating: number; // 1 to 10
  comment: string;
  userName: string;
  userAvatar: string;
  date: string;
}

export interface ViewingReminder {
  id: string;
  animeId: number;
  animeTitle: string;
  animeImage: string;
  episodeNumber: number;
  reminderTime: string; // ISO string
  active: boolean;
}

export interface InAppNotification {
  id: string;
  title: string;
  message: string;
  animeId?: number;
  animeImage?: string;
  type: 'reminder' | 'release' | 'system';
  date: string;
  read: boolean;
}

// --- Jikan "Characters" & "People" (voice actors / staff) surface ---

export interface JikanCharacterBrief {
  mal_id: number;
  url?: string;
  images?: AnimeImages;
  name: string;
  favorites?: number;
}

export interface JikanCharacterFull extends JikanCharacterBrief {
  name_kanji?: string | null;
  nicknames?: string[];
  about?: string | null;
  anime?: Array<{ role: string; anime: JikanAnime }>;
  manga?: Array<{ role: string; manga: any }>;
  voices?: Array<{ role: string; language: string; person: JikanPersonBrief }>;
}

export interface JikanPersonBrief {
  mal_id: number;
  url?: string;
  images?: { jpg?: { image_url: string } };
  name: string;
  favorites?: number;
}

export interface JikanPersonFull extends JikanPersonBrief {
  given_name?: string | null;
  family_name?: string | null;
  alternate_names?: string[];
  birthday?: string | null;
  website_url?: string | null;
  about?: string | null;
  anime?: Array<{ position: string; anime: JikanAnime }>;
  voices?: Array<{ role: string; anime: JikanAnime; character: JikanCharacterBrief }>;
}

// --- Jikan Reviews (used by the Rankings Hub "Community Reviews" tab) ---

export interface JikanReview {
  mal_id: number;
  type?: string;
  score?: number;
  review: string;
  reactions?: Record<string, number>;
  is_spoiler?: boolean;
  is_preliminary?: boolean;
  date: string;
  user?: { username: string; images?: { jpg?: { image_url: string } } };
  entry: { mal_id: number; url?: string; images?: AnimeImages; title: string };
}

// --- Jikan Seasons Archive ---

export interface SeasonListEntry {
  year: number;
  seasons: string[];
}
