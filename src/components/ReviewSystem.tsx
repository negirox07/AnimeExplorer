import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, MessageSquare, Send, Award, User } from 'lucide-react';
import { UserReview, JikanAnime } from '../types';

interface ReviewSystemProps {
  anime: JikanAnime;
}

const AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop', // Male 1
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop', // Female 1
  'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=80&h=80&fit=crop', // Male 2
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=80&h=80&fit=crop', // Female 2
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop', // Male 3
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop', // Female 3
];

export default function ReviewSystem({ anime }: ReviewSystemProps) {
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [rating, setRating] = useState<number>(8); // Default to 8/10
  const [comment, setComment] = useState('');
  const [userName, setUserName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // Load reviews from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(`anime_reviews_${anime.mal_id}`);
    if (stored) {
      try {
        setReviews(JSON.parse(stored));
      } catch (e) {
        console.error('Error parsing reviews', e);
      }
    } else {
      // Default initial mock reviewer for community atmosphere
      const initialReviews: UserReview[] = [
        {
          id: 'initial-1',
          animeId: anime.mal_id,
          animeTitle: anime.title,
          rating: Math.round(anime.score || 8),
          comment: `Absolutely loved this! The animation quality, art style, and sound design are top tier. A must-watch for any anime enthusiast!`,
          userName: 'Senpai_Reviewer',
          userAvatar: AVATARS[2],
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        }
      ];
      setReviews(initialReviews);
      localStorage.setItem(`anime_reviews_${anime.mal_id}`, JSON.stringify(initialReviews));
    }
  }, [anime.mal_id, anime.score, anime.title]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    const newReview: UserReview = {
      id: Date.now().toString(),
      animeId: anime.mal_id,
      animeTitle: anime.title,
      rating,
      comment: comment.trim(),
      userName: userName.trim() || 'Anonymous Otaku',
      userAvatar: selectedAvatar,
      date: new Date().toLocaleDateString(),
    };

    const updatedReviews = [newReview, ...reviews];
    setReviews(updatedReviews);
    localStorage.setItem(`anime_reviews_${anime.mal_id}`, JSON.stringify(updatedReviews));

    // Reset fields
    setComment('');
    // Save userName to localStorage for next time
    localStorage.setItem('anime_user_name', newReview.userName);
    localStorage.setItem('anime_user_avatar', newReview.userAvatar);
  };

  // Pre-load saved user info on mount
  useEffect(() => {
    const savedName = localStorage.getItem('anime_user_name');
    const savedAvatar = localStorage.getItem('anime_user_avatar');
    if (savedName) setUserName(savedName);
    if (savedAvatar) setSelectedAvatar(savedAvatar);
  }, []);

  // Calculate local user aggregate score
  const userAggregateScore = reviews.length > 0
    ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
    : 0;

  // Blended master score
  const hasUserReviews = reviews.length > 0;
  const masterScore = hasUserReviews
    ? ((anime.score || 7.5) + userAggregateScore) / 2
    : (anime.score || 7.5);

  return (
    <div className="space-y-6" id={`review-system-${anime.mal_id}`}>
      {/* Dynamic Aggregate Score Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50/80 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-200/60 dark:border-white/5">
        <div className="flex flex-col items-center justify-center p-3 text-center border-b md:border-b-0 md:border-r border-slate-200 dark:border-white/5">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-1">Global MAL Score</span>
          <div className="flex items-baseline gap-1 text-yellow-600 dark:text-yellow-400">
            <span className="text-3xl font-extrabold font-mono">{anime.score ? anime.score.toFixed(2) : 'N/A'}</span>
            <span className="text-xs text-slate-400">/10</span>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{anime.scored_by?.toLocaleString() || '0'} votes</span>
        </div>

        <div className="flex flex-col items-center justify-center p-3 text-center border-b md:border-b-0 md:border-r border-slate-200 dark:border-white/5">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-1">User Community</span>
          <div className="flex items-baseline gap-1 text-blue-600 dark:text-fuchsia-400">
            <span className="text-3xl font-extrabold font-mono">{hasUserReviews ? userAggregateScore.toFixed(2) : 'N/A'}</span>
            <span className="text-xs text-slate-400">/10</span>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{reviews.length} written reviews</span>
        </div>

        <div className="flex flex-col items-center justify-center p-3 text-center">
          <span className="text-xs text-pink-600 dark:text-pink-400 font-mono tracking-wider uppercase mb-1 flex items-center gap-1 font-bold">
            <Award className="w-4.5 h-4.5 text-pink-500" /> Blended Score
          </span>
          <div className="flex items-baseline gap-1 text-pink-600 dark:text-pink-400">
            <span className="text-3xl font-extrabold font-mono">{masterScore.toFixed(2)}</span>
            <span className="text-xs text-slate-400">/10</span>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Global + Local average</span>
        </div>
      </div>

      {/* Write a Review Section */}
      <form onSubmit={handleSubmit} className="bg-slate-50/80 dark:bg-white/5 p-5 rounded-2xl border border-slate-200/60 dark:border-white/10 space-y-4">
        <h4 className="font-sans font-bold text-slate-800 dark:text-slate-200 text-sm tracking-wide uppercase flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-blue-500 dark:text-fuchsia-400" /> Share Your Review
        </h4>

        {/* User Identity Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 font-mono mb-1.5 uppercase">Otaku Handle</label>
            <input
              type="text"
              placeholder="e.g., Sasuke_Uchiha"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full bg-white dark:bg-[#050508]/80 border border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-fuchsia-500/50 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 font-mono mb-1.5 uppercase">Choose Avatar</label>
            <div className="flex items-center gap-2 flex-wrap bg-slate-100 dark:bg-white/5 p-1.5 rounded-xl border border-slate-200/60 dark:border-white/5">
              {AVATARS.map((avatar) => (
                <button
                  type="button"
                  key={avatar}
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`w-8 h-8 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                    selectedAvatar === avatar ? 'border-blue-500 dark:border-fuchsia-500 scale-110' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={avatar} alt="Avatar option" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Rating Slider / Custom Stars */}
        <div>
          <label className="block text-xs text-slate-500 dark:text-slate-400 font-mono mb-1.5 uppercase">Your Score: {rating}/10</label>
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 p-3 rounded-xl border border-slate-200/60 dark:border-white/5 justify-center">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => {
              const active = hoverRating !== null ? star <= hoverRating : star <= rating;
              return (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(null)}
                  className="p-1 transition-transform hover:scale-125 focus:outline-none cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 transition-all duration-150 ${
                      active
                        ? 'text-yellow-500 dark:text-yellow-400 fill-yellow-500 dark:fill-yellow-400 filter drop-shadow-[0_0_4px_rgba(250,204,21,0.5)]'
                        : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Review Input */}
        <div>
          <label className="block text-xs text-slate-500 dark:text-slate-400 font-mono mb-1.5 uppercase">Review thoughts</label>
          <textarea
            required
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write details about the story, characters, animation, music or plot..."
            className="w-full bg-white dark:bg-[#050508]/80 border border-slate-200 dark:border-white/10 focus:border-blue-500 dark:focus:border-fuchsia-500/50 rounded-xl p-3 text-sm text-slate-800 dark:text-slate-200 focus:outline-none transition-colors resize-none"
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-gradient-to-r from-blue-500 to-fuchsia-500 hover:opacity-95 text-white font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <Send className="w-4 h-4" />
            <span>Submit Review</span>
          </button>
        </div>
      </form>

      {/* Review Feed */}
      <div className="space-y-4">
        <h4 className="font-sans font-bold text-slate-600 dark:text-slate-300 text-xs tracking-wider uppercase">
          Review Feed ({reviews.length})
        </h4>

        {reviews.length === 0 ? (
          <div className="text-center py-6 bg-slate-100/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/5 rounded-2xl text-slate-400 dark:text-slate-500 text-sm font-sans">
            No community reviews yet. Be the first to write one!
          </div>
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            <AnimatePresence>
              {reviews.map((rev) => (
                <motion.div
                  key={rev.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white dark:bg-[#050508]/60 p-4 rounded-xl border border-slate-200/80 dark:border-white/5 hover:border-blue-400/50 dark:hover:border-white/10 flex gap-3.5 transition-colors"
                  id={`review-${rev.id}`}
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-slate-200 dark:border-slate-800">
                    <img src={rev.userAvatar} alt={rev.userName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-grow space-y-1.5">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-sm block">{rev.userName}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">{rev.date}</span>
                      </div>
                      <div className="flex items-center gap-1 bg-blue-50 dark:bg-fuchsia-950/50 border border-blue-200 dark:border-fuchsia-900/40 text-blue-600 dark:text-fuchsia-300 font-bold px-2 py-0.5 rounded-md text-xs font-mono">
                        <Star className="w-3.5 h-3.5 fill-current text-blue-500 dark:text-fuchsia-400" />
                        <span>{rev.rating}/10</span>
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-sm font-sans leading-relaxed whitespace-pre-line">
                      {rev.comment}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
