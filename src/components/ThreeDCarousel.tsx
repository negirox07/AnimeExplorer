import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform, useAnimation } from 'motion/react';
import { Star, Eye, Calendar, ChevronLeft, ChevronRight, Play, Info } from 'lucide-react';
import { JikanAnime } from '../types';

interface ThreeDCarouselProps {
  animeList: JikanAnime[];
  onSelect: (anime: JikanAnime) => void;
  favorites: JikanAnime[];
  onToggleFavorite: (e: React.MouseEvent, anime: JikanAnime) => void;
  theme: 'dark' | 'light';
}

export default function ThreeDCarousel({
  animeList,
  onSelect,
  favorites,
  onToggleFavorite,
  theme,
}: ThreeDCarouselProps) {
  // Limit the carousel to max 12 items for optimal visual aesthetic and 3D performance
  const displayItems = animeList.slice(0, 12);
  const itemCount = displayItems.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const startRotation = useRef(0);

  // Dynamic radius based on screen size
  const radius = windowWidth < 640 ? 240 : windowWidth < 1024 ? 380 : 480;
  const angleStep = 360 / Math.max(itemCount, 1);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update rotation when currentIndex changes via buttons
  useEffect(() => {
    setRotation(-currentIndex * angleStep);
  }, [currentIndex, angleStep]);

  const handlePrev = () => {
    if (itemCount === 0) return;
    setCurrentIndex((prev) => (prev - 1 + itemCount) % itemCount);
  };

  const handleNext = () => {
    if (itemCount === 0) return;
    setCurrentIndex((prev) => (prev + 1) % itemCount);
  };

  // Drag handlers for smooth swipe-to-spin physics
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    startX.current = e.clientX;
    startRotation.current = rotation;
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - startX.current;
    // Factor determines sensitivity of rotation drag
    const sensitivity = 0.25;
    const newRotation = startRotation.current + dx * sensitivity;
    setRotation(newRotation);
  };

  const handleMouseUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    
    // Find the nearest card index
    const normalizedRotation = rotation % 360;
    // Calculate which card is closest to the front (0 degrees)
    // rotation = -index * angleStep
    // index = -rotation / angleStep
    const rawIndex = -rotation / angleStep;
    const roundedIndex = Math.round(rawIndex);
    
    // Smoothly snap to the nearest index
    const snappedIndex = ((roundedIndex % itemCount) + itemCount) % itemCount;
    setCurrentIndex(snappedIndex);
  };

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => handleMouseMove(e);
    const handleGlobalMouseUp = () => handleMouseUp();

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [rotation, itemCount, angleStep]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 0) return;
    isDragging.current = true;
    startX.current = e.touches[0].clientX;
    startRotation.current = rotation;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current || e.touches.length === 0) return;
    const dx = e.touches[0].clientX - startX.current;
    const sensitivity = 0.35;
    const newRotation = startRotation.current + dx * sensitivity;
    setRotation(newRotation);
  };

  const handleTouchEnd = () => {
    handleMouseUp();
  };

  if (itemCount === 0) {
    return (
      <div className="text-center py-20 bg-slate-100/10 border border-slate-200/50 dark:border-white/5 rounded-2xl max-w-lg mx-auto p-6 space-y-3">
        <p className="text-sm text-slate-500">No items available for 3D showroom.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full py-12 flex flex-col items-center justify-center select-none overflow-visible min-h-[500px]" id="showroom-3d-root">
      
      {/* 3D Stage Container */}
      <div
        className="relative w-full flex items-center justify-center overflow-visible"
        style={{
          perspective: '1200px',
          perspectiveOrigin: '50% 30%',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
      >
        {/* Carousel Ring Track */}
        <motion.div
          className="relative flex items-center justify-center cursor-grab active:cursor-grabbing"
          style={{
            transformStyle: 'preserve-3d',
            width: '260px',
            height: '380px',
          }}
          animate={{
            rotateY: rotation,
          }}
          transition={isDragging.current ? { type: 'just' } : { type: 'spring', damping: 28, stiffness: 150 }}
          id="showroom-3d-ring"
        >
          {displayItems.map((anime, index) => {
            const cardAngle = index * angleStep;
            const isFavorite = favorites.some((f) => f.mal_id === anime.mal_id);
            const animeTitle = anime.title_english || anime.title;
            const imageUrl = anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url || '';

            // Calculate card position in rotation relative to viewer to determine depth of field, scale and opacity
            const normalizedRot = (rotation + cardAngle) % 360;
            const positiveRot = normalizedRot < 0 ? normalizedRot + 360 : normalizedRot;
            
            // 0 or 360 degrees is closest to viewer. 180 is furthest.
            // Cosine of angle maps [0, 180, 360] to [1, -1, 1]
            const rad = (positiveRot * Math.PI) / 180;
            const cosVal = Math.cos(rad); // 1 = front, -1 = back
            
            // Distance maps from 1 (front) to 0 (furthest back)
            const relativeDepth = (cosVal + 1) / 2; 

            // Dynamic card depth blurring
            const blurAmount = (1 - relativeDepth) * 5; // Up to 5px blur for back cards
            const zIndex = Math.round(relativeDepth * 100);
            const cardScale = 0.7 + relativeDepth * 0.35; // Size modulation (70% back to 105% front)
            const cardOpacity = 0.25 + relativeDepth * 0.75; // Faded in background

            // Is this card currently front and center?
            const isFrontCard = Math.abs(positiveRot) < 15 || Math.abs(positiveRot - 360) < 15;

            return (
              <div
                key={anime.mal_id}
                className="absolute inset-0 rounded-2xl transition-shadow duration-300"
                style={{
                  transform: `rotateY(${cardAngle}deg) translateZ(${radius}px) scale(${cardScale})`,
                  backfaceVisibility: 'visible',
                  zIndex: zIndex,
                  opacity: cardOpacity,
                  filter: `blur(${blurAmount}px)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Visual Glassmorphic Wrapper */}
                <div
                  className={`w-full h-full rounded-2xl overflow-hidden border flex flex-col transition-all duration-300 ${
                    isFrontCard
                      ? 'border-blue-500/80 dark:border-fuchsia-500/80 shadow-[0_20px_50px_rgba(59,130,246,0.3)] bg-white/95 dark:bg-slate-900/95 ring-2 ring-blue-500/20'
                      : 'border-slate-200/60 dark:border-white/5 bg-white/80 dark:bg-white/5'
                  }`}
                  onClick={(e) => {
                    if (!isFrontCard) {
                      // Click side card to rotate it to front
                      e.stopPropagation();
                      setCurrentIndex(index);
                    }
                  }}
                  id={`showroom-card-${anime.mal_id}`}
                >
                  {/* Banner Cover Artwork */}
                  <div className="relative h-[220px] w-full overflow-hidden bg-slate-100 dark:bg-slate-950 shrink-0">
                    <img
                      src={imageUrl}
                      alt={animeTitle}
                      className="w-full h-full object-cover select-none"
                      referrerPolicy="no-referrer"
                    />

                    {/* Score Tag */}
                    {anime.score && (
                      <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/95 dark:bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-full text-[11px] font-bold text-yellow-600 dark:text-yellow-400 shadow-sm">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span>{anime.score.toFixed(1)}</span>
                      </div>
                    )}

                    {/* Details overlay when in focus */}
                    {isFrontCard && (
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelect(anime);
                          }}
                          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white font-bold text-xs rounded-full shadow-lg flex items-center gap-1.5 transform hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        >
                          <Info className="w-4 h-4" />
                          <span>View Synopsis</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Card Info Section */}
                  <div className="p-4 flex flex-col flex-grow justify-between min-h-0">
                    <div className="space-y-1.5">
                      <h3
                        className={`font-sans font-extrabold text-sm line-clamp-2 leading-tight transition-colors ${
                          isFrontCard
                            ? 'text-blue-600 dark:text-fuchsia-400'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {animeTitle}
                      </h3>
                      
                      <div className="flex flex-wrap gap-1">
                        {anime.genres?.slice(0, 2).map((g) => (
                          <span
                            key={g.mal_id}
                            className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 font-sans"
                          >
                            {g.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Favorite and View buttons */}
                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-2.5 mt-2">
                      <span className="text-[10px] text-slate-400 font-mono">
                        {anime.type || 'TV'} • {anime.episodes || '?'} ep
                      </span>

                      <div className="flex gap-1.5">
                        <button
                          onClick={(e) => onToggleFavorite(e, anime)}
                          className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                            isFavorite
                              ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-400 text-rose-500'
                              : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                          }`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill={isFavorite ? 'currentColor' : 'none'}
                            stroke="currentColor"
                            strokeWidth="2.5"
                            className="w-3.5 h-3.5"
                          >
                            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                          </svg>
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelect(anime);
                          }}
                          className="p-1.5 rounded-full bg-blue-500 hover:bg-blue-600 dark:bg-fuchsia-600 dark:hover:bg-fuchsia-500 text-white cursor-pointer transition-colors shadow-sm"
                          title="Open details"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* 3D Showroom Interactive Navigation Controls */}
      <div className="flex items-center gap-6 mt-14 z-20" id="showroom-controls">
        <button
          onClick={handlePrev}
          className="p-3 rounded-full border border-slate-200 dark:border-white/10 hover:border-blue-500 dark:hover:border-fuchsia-500 text-slate-600 dark:text-slate-300 hover:text-blue-500 dark:hover:text-fuchsia-400 bg-white dark:bg-white/5 hover:scale-110 active:scale-95 transition-all shadow-sm cursor-pointer"
          id="showroom-prev-btn"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Dynamic dots indicating index */}
        <div className="flex items-center gap-2">
          {displayItems.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`h-2.5 rounded-full transition-all ${
                currentIndex === i
                  ? 'w-6 bg-gradient-to-r from-blue-500 to-fuchsia-500'
                  : 'w-2.5 bg-slate-300 dark:bg-white/10 hover:bg-slate-400 dark:hover:bg-white/30'
              }`}
              title={`Card ${i + 1}`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="p-3 rounded-full border border-slate-200 dark:border-white/10 hover:border-blue-500 dark:hover:border-fuchsia-500 text-slate-600 dark:text-slate-300 hover:text-blue-500 dark:hover:text-fuchsia-400 bg-white dark:bg-white/5 hover:scale-110 active:scale-95 transition-all shadow-sm cursor-pointer"
          id="showroom-next-btn"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Touch drag instructions indicator */}
      <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-widest mt-4 animate-pulse">
        ← Drag to Spin Room Orbit →
      </p>
    </div>
  );
}
