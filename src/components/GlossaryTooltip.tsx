import React, { useState, useEffect } from 'react';
import { HelpCircle } from 'lucide-react';

export interface GlossaryDefinition {
  term: string;
  definition: string;
}

// Initial client-side static lookup as an offline-capable fallback
export const GLOSSARY_TERMS: Record<string, string> = {
  'seisaku iinkai': 'The collaborative financing system where multiple companies form a production committee to fund, license, and distribute an anime, sharing both risk and reward.',
  'production committee': 'The collaborative financing system where multiple companies form a production committee to fund, license, and distribute an anime, sharing both risk and reward.',
  'in-betweening': 'The transition frames drawn between major key drawings (keyframes) to create the illusion of smooth motion in traditional 2D animation.',
  'douga': 'The transition frames drawn between major key drawings (keyframes) to create the illusion of smooth motion in traditional 2D animation (in-betweening).',
  'keyframes': 'The primary, pivotal drawings that define the start and end points of any given movement or sequence of animation.',
  'genga': 'The primary, pivotal drawings (keyframes) that define the start and end points of any given movement or sequence of animation.',
  'simulcast': 'The localized streaming of an anime series outside of Japan shortly after (often within minutes or hours) its original broadcast on Japanese television.',
  'simulcasts': 'The localized streaming of an anime series outside of Japan shortly after (often within minutes or hours) its original broadcast on Japanese television.',
  'manhwa': 'The general Korean term for comics and print cartoons. Outside of Korea, it specifically refers to South Korean digital vertical-scroll webcomics.',
  'webtoon': 'A type of digital comic that originated in South Korea, designed specifically to be read on smartphones by scrolling vertically.',
  'webtoons': 'A type of digital comic that originated in South Korea, designed specifically to be read on smartphones by scrolling vertically.',
  'myanimelist': 'The largest global online social networking and anime/manga social cataloging database website.',
  'mal': 'The largest global online social networking and anime/manga social cataloging database website (MyAnimeList).',
  'light novel': 'A style of Japanese young adult novel with anime-style illustrations, typically written in a fast-paced, highly entertaining prose format.',
  'light novels': 'A style of Japanese young adult novel with anime-style illustrations, typically written in a fast-paced, highly entertaining prose format.',
  'otaku': 'A Japanese term for people with consuming, deep interests, particularly in anime, manga, video games, or tech subculture.',
  'shoujo': 'A category of anime and manga aimed at a young female demographic, typically emphasizing emotional drama, romance, and interpersonal relationships.',
  'shonen': 'A category of anime and manga marketed to young teen males, traditionally focusing on action, camaraderie, and character progression.',
  'shōnen': 'A category of anime and manga marketed to young teen males, traditionally focusing on action, camaraderie, and character progression.',
  'seinen': 'A category of anime and manga targeted toward young adult men, featuring more complex themes, psychological depth, or gritty realism.',
  'josei': 'A category of anime and manga targeted towards adult women, focusing on mature relationships, realistic slice-of-life drama, and career struggles.',
  'ova': 'Original Video Animation - Anime releases intended directly for home-video formats (DVD/Blu-ray) rather than television or theatrical release.',
  'ona': 'Original Net Animation - Anime series or films produced specifically for direct distribution over the internet or streaming platforms.',
  'cour': 'A three-month broadcasting segment corresponding to a single season of the year, typically consisting of 11 to 13 episodes.',
  'cours': 'A three-month broadcasting segment corresponding to a single season of the year, typically consisting of 11 to 13 episodes.',
  'sakuga': 'A term used to refer to sequences of exceptionally high-quality or expressive animation, where the animator\'s individual style shines.',
  'manga': 'Japanese comic books and graphic novels, reading from right to left, representing a cornerstone of Japanese pop culture.',
  'casting': 'The process of selecting voice actors (Seiyuu) to portray characters, bringing them to life with professional emotional range and tone.'
};

// Sort terms by length descending to match longer multi-word phrases first
const sortedTerms = Object.keys(GLOSSARY_TERMS).sort((a, b) => b.length - a.length);

// Client-side cache to share fetched definitions across all tooltips dynamically
let dynamicGlossaryCache: Record<string, string> = {};
let hasFetchedAll = false;
const cacheListeners = new Set<() => void>();

function updateGlossaryCache(newTerms: Record<string, string>) {
  dynamicGlossaryCache = { ...dynamicGlossaryCache, ...newTerms };
  cacheListeners.forEach(listener => listener());
}

// React custom hook to subscribe to dynamic cache updates
export function useGlossaryCache() {
  const [cache, setCache] = useState<Record<string, string>>(dynamicGlossaryCache);

  useEffect(() => {
    const handleUpdate = () => {
      setCache({ ...dynamicGlossaryCache });
    };
    cacheListeners.add(handleUpdate);
    return () => {
      cacheListeners.delete(handleUpdate);
    };
  }, []);

  return cache;
}

interface TermHighlightProps {
  term: string;
  definition: string;
  key?: any;
}

export function TermHighlight({ term, definition: initialDefinition }: TermHighlightProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const cache = useGlossaryCache();

  const lowerTerm = term.toLowerCase();
  
  // Choose the best authoritative definition (dynamic preloaded -> dynamic hover -> static fallback)
  const currentDefinition = cache[lowerTerm] || initialDefinition;

  const fetchDynamicDefinition = async () => {
    // If we already have a real dynamic definition cached, do not re-fetch
    if (cache[lowerTerm]) return;
    
    setIsLoading(true);
    try {
      const res = await fetch(`/api/glossary?term=${encodeURIComponent(lowerTerm)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.definition) {
          updateGlossaryCache({ [lowerTerm]: data.definition });
        }
      }
    } catch (err) {
      console.error('Error fetching dynamic definition for:', term, err);
    } finally {
      setIsLoading(false);
    }
  };

  // Preload entire dictionary once on initialization
  useEffect(() => {
    if (!hasFetchedAll) {
      hasFetchedAll = true;
      fetch('/api/glossary/all')
        .then(res => {
          if (res.ok) return res.json();
          throw new Error('Glossary API preloader offline');
        })
        .then(data => {
          updateGlossaryCache(data);
        })
        .catch(err => {
          console.error('Preloading all definitions failed:', err);
        });
    }
  }, []);

  return (
    <span 
      className="relative inline-block group"
      onMouseEnter={() => {
        setIsOpen(true);
        fetchDynamicDefinition();
      }}
      onMouseLeave={() => setIsOpen(false)}
    >
      {/* Semantic dfn element for rich SEO indexing and search crawlers */}
      <dfn 
        className="font-sans font-semibold underline decoration-dotted decoration-blue-500/70 dark:decoration-fuchsia-500/70 cursor-help hover:text-blue-500 dark:hover:text-fuchsia-400 transition-colors"
        title={currentDefinition}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
          fetchDynamicDefinition();
        }}
      >
        {term}
      </dfn>
      
      {/* Dynamic Hover Tooltip Container */}
      <span 
        className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900/95 dark:bg-slate-900/95 backdrop-blur-md text-white rounded-xl shadow-xl border border-white/10 text-xs font-normal pointer-events-none transition-all duration-200 z-50 flex flex-col gap-1.5 ${
          isOpen ? 'opacity-100 translate-y-0 scale-100 visible' : 'opacity-0 translate-y-1 scale-95 invisible'
        }`}
      >
        <span className="flex items-center gap-1.5 font-bold text-blue-400 dark:text-fuchsia-400 font-sans tracking-wide uppercase text-[10px]">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Glossary Definition</span>
        </span>
        
        {isLoading && !cache[lowerTerm] ? (
          <span className="flex flex-col gap-1.5 py-1">
            <span className="h-2.5 bg-white/20 rounded animate-pulse w-3/4"></span>
            <span className="h-2.5 bg-white/20 rounded animate-pulse w-full"></span>
            <span className="h-2.5 bg-white/20 rounded animate-pulse w-5/6"></span>
          </span>
        ) : (
          <span className="text-slate-200 leading-relaxed font-sans">{currentDefinition}</span>
        )}
        
        {/* Decorative tooltip arrow */}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-solid border-t-slate-900/95 border-r-transparent border-l-transparent border-b-transparent" style={{ borderWidth: '6px 6px 0 6px' }} />
      </span>
    </span>
  );
}

/**
 * Parses a string of text, identifies matching glossary terms,
 * and seamlessly wraps them in the interactive TermHighlight component.
 */
export function renderTextWithGlossary(text: string | null | undefined): React.ReactNode {
  if (!text) return null;

  // Build a giant regex with word boundaries around the terms
  const escapedTerms = sortedTerms.map(term => term.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
  const regex = new RegExp(`\\b(${escapedTerms.join('|')})\\b`, 'gi');

  const parts = text.split(regex);
  if (parts.length === 1) {
    return text;
  }

  return (
    <>
      {parts.map((part, index) => {
        const lowerPart = part.toLowerCase();
        if (GLOSSARY_TERMS[lowerPart]) {
          return (
            <TermHighlight 
              key={index} 
              term={part} 
              definition={GLOSSARY_TERMS[lowerPart]} 
            />
          );
        }
        return part;
      })}
    </>
  );
}
