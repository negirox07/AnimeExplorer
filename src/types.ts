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
