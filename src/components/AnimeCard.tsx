import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Star, Eye, Calendar, Award } from 'lucide-react';
import { JikanAnime } from '../types';

interface AnimeCardProps {
  key?: React.Key;
  anime: JikanAnime;
  onSelect: (anime: JikanAnime) => void;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent, anime: JikanAnime) => void;
}

export default function AnimeCard({ anime, onSelect, isFavorite, onToggleFavorite }: AnimeCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Calculate 3D Tilt parameters based on mouse coordinates relative to card bounds
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    
    // Relative position from center of card (-0.5 to 0.5)
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    
    setCoords({ x, y });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ x: 0, y: 0 });
  };

  // Convert coordinate offsets to degrees of rotation
  const rotateX = coords.y * -25; // Tilt up to 25 deg
  const rotateY = coords.x * 25;  // Tilt up to 25 deg
  
  // Highlighting/Reflection Glare offset (opposite to cursor movement)
  const glareX = (coords.x + 0.5) * 100;
  const glareY = (coords.y + 0.5) * 100;

  const cardStyle: React.CSSProperties = {
    transform: isHovered
      ? `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.04, 1.04, 1.04)`
      : 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    transition: isHovered ? 'none' : 'transform 0.5s ease, box-shadow 0.5s ease',
  };

  const animeTitle = anime.title_english || anime.title;
  const imageUrl = anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url || '';

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(anime)}
      style={cardStyle}
      className="relative cursor-pointer group bg-white/75 dark:bg-white/5 backdrop-blur-xl rounded-2xl overflow-hidden border border-slate-200/60 dark:border-white/10 hover:border-blue-500/50 dark:hover:border-fuchsia-500/50 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-none hover:shadow-[0_20px_40px_rgba(59,130,246,0.12)] transition-all duration-350 flex flex-col h-[375px]"
      id={`anime-card-${anime.mal_id}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      {/* 3D Holo Glare Overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-10 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 65%), 
                      linear-gradient(${rotateY * -2}deg, rgba(59, 130, 246, 0.08) 0%, rgba(236, 72, 153, 0.08) 100%)`,
          opacity: isHovered ? 1 : 0,
        }}
      />

      {/* Card Cover Art container */}
      <div className="relative w-full h-[255px] overflow-hidden bg-slate-100 dark:bg-slate-950">
        <img
          src={imageUrl}
          alt={animeTitle}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transform transition-transform duration-700 ease-out group-hover:scale-105"
          id={`anime-card-img-${anime.mal_id}`}
        />

        {/* Floating Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-20">
          {anime.score && (
            <div className="flex items-center gap-1 bg-white/90 dark:bg-black/75 backdrop-blur-md border border-slate-200 dark:border-yellow-500/30 text-yellow-600 dark:text-yellow-400 font-bold px-2 py-0.5 rounded-full text-[11px] shadow-sm">
              <Star className="w-3 h-3 fill-current animate-pulse text-yellow-500" />
              <span>{anime.score.toFixed(1)}</span>
            </div>
          )}
          {anime.type && (
            <div className="bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white font-semibold px-2 py-0.5 rounded-full text-[9px] tracking-wide uppercase border border-white/10 shadow-sm">
              {anime.type}
            </div>
          )}
        </div>

        {/* Favorite Icon */}
        <button
          onClick={(e) => onToggleFavorite(e, anime)}
          className="absolute top-3 right-3 z-20 p-2 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-md border border-slate-200 dark:border-slate-700/60 text-slate-500 dark:text-slate-300 hover:text-rose-500 hover:scale-110 active:scale-95 transition-all duration-200 shadow-sm"
          title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
          id={`favorite-btn-${anime.mal_id}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={isFavorite ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2.5"
            className={`w-3.5 h-3.5 transition-colors ${isFavorite ? 'text-rose-500 fill-rose-500' : 'text-slate-400 dark:text-slate-300'}`}
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>

        {/* Quick Info Bar Overlay on Hover */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-black dark:via-black/85 dark:to-transparent p-3 pt-10 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 flex justify-between items-center text-xs text-slate-600 dark:text-slate-300 font-mono">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-blue-500 dark:text-fuchsia-400" />
            <span>{anime.year || anime.season || 'TBA'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
            <span>{anime.status === 'Currently Airing' ? 'Airing' : 'Completed'}</span>
          </div>
        </div>
      </div>

      {/* Card Description */}
      <div className="p-3.5 flex flex-col justify-between flex-grow relative z-20 h-[120px]">
        <div className="space-y-1">
          <h3 className="font-sans font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-fuchsia-400 transition-colors duration-200 line-clamp-2 text-xs sm:text-sm leading-snug">
            {animeTitle}
          </h3>
          {anime.studios && anime.studios.length > 0 && (
            <p className="text-[10px] font-mono tracking-tight text-slate-400 dark:text-slate-500 font-semibold uppercase">
              {anime.studios[0].name}
            </p>
          )}
        </div>

        {/* Genre Tags */}
        <div className="flex flex-wrap gap-1 mt-2">
          {anime.genres?.slice(0, 3).map((genre) => (
            <span
              key={genre.mal_id}
              className="text-[9px] bg-slate-100 dark:bg-slate-800/40 group-hover:bg-blue-500/10 dark:group-hover:bg-fuchsia-500/10 text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-fuchsia-300 border border-slate-200/60 dark:border-slate-800/50 group-hover:border-blue-500/20 dark:group-hover:border-fuchsia-500/20 px-2 py-0.5 rounded-md font-sans transition-all duration-300"
            >
              {genre.name}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
