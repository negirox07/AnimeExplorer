import React, { useEffect, useState } from 'react';
import { JikanAnime, JikanCharacterBrief, JikanPersonBrief } from '../types';

interface SEOManagerProps {
  selectedAnime: JikanAnime | null;
  activeStudioProfile?: { id: number; name: string } | null;
  activeCategory?: string;
  selectedCharacter?: JikanCharacterBrief | null;
  selectedPerson?: JikanPersonBrief | null;
}

// Map of high-value static editorial articles to keep SEO indexable
const ARTICLE_METADATA: Record<string, { title: string; summary: string; image: string }> = {
  'evolution-of-shonen': {
    title: 'The Evolution of Shonen: From Astro Boy to the Dark Trio',
    summary: 'A comprehensive journey through the golden ages of Shonen manga and anime, examining structural pivots, thematic maturation, and the rise of subverted antiheroes.',
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop'
  },
  'streaming-consolidation-economics': {
    title: 'The Economics of Global Anime Streaming: Consolidation, Licensing, and Co-Productions',
    summary: 'An investigative, numbers-driven analysis of how Crunchyroll, Netflix, and Disney+ are shaping modern production budgets, licensing wars, and the sustainability of the Japanese committee system.',
    image: 'https://images.unsplash.com/photo-1598257006458-087169a1f08d?q=80&w=800&auto=format&fit=crop'
  },
  'top-10-masterpieces': {
    title: 'Top 5 Narrative Masterpieces in Anime History: A Critical Analysis',
    summary: 'A critical review and deconstruction of five landmark anime series that elevated the medium into the stratosphere of profound literary and philosophical achievements.',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop'
  },
  'ai-automation-pipeline': {
    title: 'AI and Automation in the Animation Pipeline: Tool or Threat to Traditional Cel Artistry?',
    summary: 'An investigative report on how Japanese studios are integrating machine learning for in-betweening, background painting, and high-fidelity upscaling while navigating ethical union guidelines.',
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop'
  },
  'ghibli-environmentalism': {
    title: 'How Studio Ghibli Redefined Cinematic Environmentalism and Pacing',
    summary: 'Deconstructing Hayao Miyazaki’s unique philosophy of "Ma" (emptiness), Shinto motifs, and the rejection of dualistic warfare in Princess Mononoke and Nausicaä.',
    image: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?q=80&w=800&auto=format&fit=crop'
  },
  'webtoon-adaptation-boom': {
    title: 'The Webtoon Adaptation Revolution: How Korean Manhwa is Reshaping Japanese Animation Pipelines',
    summary: 'Analyzing the massive structural shifts as Japanese animation studios increasingly adapt vertical-scroll Korean webcomics, creating a new transnational entertainment axis.',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop'
  },
  'cyberpunk-retrospective': {
    title: 'The Rise of Cyberpunk in Anime: Echoes of Transhumanism and Identity',
    summary: 'From Akira to Cyberpunk: Edgerunners, we analyze how anime became the premier canvas for exploring cybernetic alienation, corporate dystopias, and the human soul.',
    image: 'https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?q=80&w=800&auto=format&fit=crop'
  },
  'otaku-metadata-jikan': {
    title: 'Democratizing Otaku Data: A Look Into the Jikan API and Metadata Syndication',
    summary: 'A technical retrospective on how open-source developers scrape, structure, and synthesize MyAnimeList metadata to power the global anime application ecosystem.',
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop'
  }
};

export default function SEOManager({ selectedAnime, activeStudioProfile, activeCategory, selectedCharacter, selectedPerson }: SEOManagerProps) {
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);

  // Poll search query parameter changes automatically (decoupled detection)
  useEffect(() => {
    const checkUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const artId = params.get('article');
      if (artId !== activeArticleId) {
        setActiveArticleId(artId);
      }
    };

    checkUrl();

    window.addEventListener('popstate', checkUrl);
    const interval = setInterval(checkUrl, 250);

    return () => {
      window.removeEventListener('popstate', checkUrl);
      clearInterval(interval);
    };
  }, [activeArticleId]);

  useEffect(() => {
    // Default site values (fallback)
    const defaultTitle = 'Anime Explorer - 3D Interactive Anime Database & Watch Schedules';
    const defaultDesc = 'Browse, discover, and search anime instantly with Anime Explorer — 3D showrooms, seasonal schedules, studio & genre filters, and watch reminders.';
    const defaultImage = 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1200&auto=format&fit=crop';
    
    let title = defaultTitle;
    let description = defaultDesc;
    let imageUrl = defaultImage;
    // 'season' is the default landing view — treat it as the homepage itself
    // rather than a distinct "?category=season" URL, so the root URL keeps
    // its own canonical instead of self-cannibalizing into a query variant.
    let canonicalUrl = `${window.location.origin}/`;

    if (selectedAnime) {
      // Customize meta metadata for active Anime
      title = `${selectedAnime.title} | Anime Explorer Database`;
      description = selectedAnime.synopsis 
        ? `${selectedAnime.synopsis.substring(0, 155)}...` 
        : `Check out full dynamic statistics, trailers, episodes details, character profiles, and casting records for ${selectedAnime.title} on Anime Explorer.`;
      imageUrl = selectedAnime.images?.jpg?.large_image_url || selectedAnime.images?.jpg?.image_url || defaultImage;
      canonicalUrl = `${window.location.origin}/?anime=${selectedAnime.mal_id}`;
    } else if (selectedCharacter) {
      // Customize meta metadata for the open Character profile
      title = `${selectedCharacter.name} (Character) | Anime Explorer`;
      description = `Explore anime & manga appearances, voice actor credits, and community favorites for the character ${selectedCharacter.name} on Anime Explorer.`;
      imageUrl = selectedCharacter.images?.jpg?.image_url || selectedCharacter.images?.webp?.image_url || defaultImage;
      canonicalUrl = `${window.location.origin}/?character=${selectedCharacter.mal_id}`;
    } else if (selectedPerson) {
      // Customize meta metadata for the open Voice Actor / Staff profile
      title = `${selectedPerson.name} (Voice Actor & Staff) | Anime Explorer`;
      description = `Explore the career, voice acting roles, and anime staff credits of ${selectedPerson.name} on Anime Explorer.`;
      imageUrl = selectedPerson.images?.jpg?.image_url || defaultImage;
      canonicalUrl = `${window.location.origin}/?person=${selectedPerson.mal_id}`;
    } else if (activeArticleId && ARTICLE_METADATA[activeArticleId]) {
      // Customize meta metadata for active Editorial Article
      const article = ARTICLE_METADATA[activeArticleId];
      title = `${article.title} | Anime Explorer Editorial`;
      description = article.summary;
      imageUrl = article.image || defaultImage;
      canonicalUrl = `${window.location.origin}/?article=${activeArticleId}`;
    } else if (activeStudioProfile) {
      // Customize meta metadata for active Studio Profile
      title = `${activeStudioProfile.name} Studio Profile | Anime Explorer`;
      description = `Explore iconic animated masterpieces, historical narratives, legacy summaries, and production catalog rankings for ${activeStudioProfile.name} on Anime Explorer.`;
      canonicalUrl = `${window.location.origin}/?studio=${activeStudioProfile.id}`;
    } else if (activeCategory && activeCategory !== 'season') {
      // Customize meta metadata for active Category page
      const catNames: Record<string, string> = {
        season: 'Trending This Season',
        top: 'Rankings Hub',
        seasons: 'Season Archive',
        favorites: 'My Library Favorites',
        reminders: 'Active Watch List',
        schedule: 'Airing Schedules',
        characters: 'Character Directory',
        people: 'Voice Actors & Staff Directory',
        manga: 'Explore Manga & Novels',
        watch: 'Teasers & Reviews Feed',
        about: 'About Us',
        articles: 'Editorial & News Articles',
        wiki: 'Trope Scholar Wiki'
      };
      const catName = catNames[activeCategory] || activeCategory;
      title = `${catName} | Anime Explorer`;
      description = `Browse the curated ${catName} page on Anime Explorer. Discover high-quality metadata, reviews, community discussion, and interactive 3D parallax showcases.`;
      canonicalUrl = `${window.location.origin}/?category=${activeCategory}`;
    }

    // Apply titles
    document.title = title;

    // Helper to query or create meta tags
    const updateMeta = (attribute: string, attrValue: string, content: string) => {
      let el = document.querySelector(`meta[${attribute}="${attrValue}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attribute, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Helper to query or create link/canonical tags
    const updateLink = (rel: string, href: string) => {
      let el = document.querySelector(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    // 1. Standard tags
    updateMeta('name', 'description', description);

    // 2. Open Graph tags
    updateMeta('property', 'og:title', title);
    updateMeta('property', 'og:description', description);
    updateMeta('property', 'og:image', imageUrl);
    updateMeta('property', 'og:url', canonicalUrl);

    // 3. Twitter Card tags
    updateMeta('name', 'twitter:title', title);
    updateMeta('name', 'twitter:description', description);
    updateMeta('name', 'twitter:image', imageUrl);
    updateMeta('name', 'twitter:url', canonicalUrl);

    // 4. Canonical Tag
    updateLink('canonical', canonicalUrl);

    // Create/update structured schema JSON-LD tag for optimal Search indexing
    let schemaScript = document.getElementById('anime-explorer-seo-schema') as HTMLScriptElement;
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = 'anime-explorer-seo-schema';
      schemaScript.type = 'application/ld+json';
      document.head.appendChild(schemaScript);
    }

    const schemaObj = selectedAnime ? {
      '@context': 'https://schema.org',
      '@type': 'Movie',
      'name': selectedAnime.title,
      'image': imageUrl,
      'description': description,
      'aggregateRating': selectedAnime.score ? {
        '@type': 'AggregateRating',
        'ratingValue': selectedAnime.score,
        'bestRating': '10',
        'worstRating': '1',
        'ratingCount': selectedAnime.scored_by || 100
      } : undefined
    } : (selectedCharacter || selectedPerson) ? {
      '@context': 'https://schema.org',
      '@type': 'Person',
      'name': (selectedCharacter || selectedPerson)!.name,
      'image': imageUrl,
      'description': description
    } : {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      'name': 'Anime Explorer',
      'url': window.location.origin,
      'description': defaultDesc
    };

    schemaScript.textContent = JSON.stringify(schemaObj);

  }, [selectedAnime, activeArticleId, activeStudioProfile, activeCategory, selectedCharacter, selectedPerson]);

  return null;
}
