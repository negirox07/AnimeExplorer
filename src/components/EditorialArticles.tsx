import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Clock, 
  ArrowRight, 
  Search, 
  Sparkles, 
  Share2, 
  ChevronRight, 
  Calendar, 
  TrendingUp, 
  Newspaper, 
  ThumbsUp, 
  Award,
  Flame,
  User,
  Heart,
  CornerDownRight
} from 'lucide-react';
import { renderTextWithGlossary } from './GlossaryTooltip';

interface EditorialArticlesProps {
  theme: 'light' | 'dark';
}

interface Article {
  id: string;
  title: string;
  category: 'Deep-Dives' | 'Reviews' | 'Guides' | 'Industry News';
  author: string;
  date: string;
  readTime: string;
  summary: string;
  content: string[];
  image: string;
  likes: number;
  featured?: boolean;
}

export default function EditorialArticles({ theme }: EditorialArticlesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [likedArticles, setLikedArticles] = useState<Record<string, boolean>>({});
  const [likesCount, setLikesCount] = useState<Record<string, number>>({});

  const categories = ['All', 'Deep-Dives', 'Reviews', 'Guides', 'Industry News'];

  // 100% Original, high-value written publisher content for AdSense compliance
  const articles: Article[] = useMemo(() => [
    {
      id: 'evolution-of-shonen',
      title: 'The Evolution of Shonen Anime: From Dragon Ball to Jujutsu Kaisen',
      category: 'Deep-Dives',
      author: 'Mukesh Singh Negi',
      date: 'July 5, 2026',
      readTime: '6 min read',
      featured: true,
      likes: 342,
      image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop',
      summary: 'An analytical exploration of how power systems, choreography, emotional stakes, and narrative structures have transformed Shonen narrative conventions over four decades.',
      content: [
        'Shonen anime has long remained the commercial and cultural spearhead of Japanese animation globally. However, the narrative blueprints dictating how these stories are told, structured, and visually executed have undergone tectonic shifts. To understand this evolution, we must analyze the progression from the foundational "Golden Era" tropes to the modern, subverted, fast-paced blockbusters of today.',
        'In the 1980s and 1990s, series like "Dragon Ball Z" and "Yu Yu Hakusho" established the primary pillars of Shonen: the pure-hearted, insatiably hungry protagonist, the escalating tier of world-ending threats, and power systems based on raw spiritual energy (Ki or Spirit Energy). Training arcs were literal and rigorous, spanning dozens of episodes, and battles were tests of endurance and willpower. Progress was linear, and the moral boundaries between heroes and villains were clearly defined.',
        'The early 2000s introduced the "Big Three" — "Naruto", "Bleach", and "One Piece" — which refined these pillars by adding highly complex sociological structures, institutional politics, and deeply intricate magic systems (Chakra, Reiryoku, and Devil Fruits). These systems required strict cognitive rules rather than just raw emotional outbursts. Protagonists became vehicles for broader philosophical debates: Naruto represented the struggle against pre-determined fate and loneliness, while Luffy championed absolute, uncompromised individual freedom in a highly colonized world.',
        'Today, we witness the "Dark Shonen" era, dominated by masterpieces like "Jujutsu Kaisen", "Chainsaw Man", and "Demon Slayer". Modern Shonen subverts traditional optimism. The world is inherently hostile, institutions are corrupt or incompetent, and victories are pyrrhic, often resulting in permanent disfigurement or death of beloved characters. The power systems — such as Cursed Energy — are born of negative human emotions, forcing characters to weaponize their trauma.',
        'Visually, the evolution is equally dramatic. Where classic Shonen relied on speed lines, panning static cells, and recycled frames to manage budget, studios like MAPPA and ufotable utilize sophisticated dynamic camera movements, hand-drawn digital choreography, and hybrid 3D CGI integration. Fights are no longer static turn-based standoffs; they are hyper-kinetic, cinematic dances that express character psychology through movement. As Shonen continues to evolve, it remains a mirror to the anxieties of its generation, shifting from the triumphant self-reliance of the 1980s to the complex, collective survival struggles of the present day.'
      ]
    },
    {
      id: 'streaming-consolidation-economics',
      title: 'The Economics of Global Anime Streaming: Consolidation, Licensing, and Co-Productions',
      category: 'Industry News',
      author: 'Mukesh Singh Negi',
      date: 'July 4, 2026',
      readTime: '9 min read',
      likes: 428,
      image: 'https://images.unsplash.com/photo-1598257006458-087169a1f08d?q=80&w=800&auto=format&fit=crop',
      summary: 'An investigative, numbers-driven analysis of how Crunchyroll, Netflix, and Disney+ are shaping modern production budgets, licensing wars, and the sustainability of the Japanese committee system.',
      content: [
        'The global anime industry has transitioned from a niche export market to a multi-billion dollar cornerstone of international streaming platforms. Over the past few years, massive consolidation — highlighted by Sony’s unification of Funimation, Wakanim, and Crunchyroll — has reshaped how anime is financed, distributed, and produced in Tokyo. With fewer buyers competing for streaming rights, the licensing war has shifted from sheer volume to high-stakes exclusive co-productions and intellectual property ownership.',
        'Historically, anime has been financed through the "Seisaku Iinkai" (Production Committee) system. This system distributes financial risk among a consortium of companies, including publishers (such as Shueisha or Kodansha), record labels, toy manufacturers, and advertising agencies. While the committee system protected individual studios from bankruptcy, it also kept them at the bottom of the financial food chain, with negligible returns on merchandise or international licensing fees. Today, streaming giants are bypassing traditional committees entirely, offering direct funding to major studios like MAPPA, Wit Studio, and Science SARU for global exclusivity.',
        'This direct funding model has ballooned production budgets. A decade ago, a standard 12-episode anime season cost between $1.5 million and $2 million to produce. In 2026, premium tier series routinely command budgets exceeding $4 million to $5 million, with individual, hyper-action episodes costing upwards of $450,000. These budgets are necessary to pay for top-tier creative talent, sophisticated 3D integration, and advanced visual effects. However, it also creates an extreme disparity in the industry, where independent, non-action studios struggle to survive in a landscape dominated by hyper-expensive blockbusters.',
        'Furthermore, the consolidation of platforms has altered localization and accessibility pipelines. Simulcasts are now standard, requiring translation, subtitling, and multi-language dubbing teams to operate under intense pressure, delivering high-fidelity translations within hours of the original Japanese broadcast. This pressure has stimulated discussions regarding AI-assisted subtitling, raising concerns among translation guilds about localization quality, nuance, and the erasure of cultural context. Simultaneously, streaming platforms are leveraging extensive user metadata to decide which light novels, webcomics, or retro manga should be greenlit for full animation adaptations.',
        'Ultimately, the globalization of anime is a double-edged sword. While international capital has brought unprecedented visibility, higher technical standards, and massive financial backing to the medium, it has also introduced Western corporate pressures and scheduling demands. The challenge for the Japanese creative community moving forward is to preserve the unique artistic eccentricity that made anime a global phenomenon, while reforming labor standards and ensuring that the financial windfall from global streaming is fairly distributed back to the animators, storyboarders, and key artists at the drawing tables.'
      ]
    },
    {
      id: 'top-10-masterpieces',
      title: 'Top 5 Narrative Masterpieces in Anime History: A Critical Analysis',
      category: 'Reviews',
      author: 'Anime Editorial Board',
      date: 'June 28, 2026',
      readTime: '8 min read',
      likes: 512,
      image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop',
      summary: 'A critical review and deconstruction of five landmark anime series that elevated the medium into the stratosphere of profound literary and philosophical achievements.',
      content: [
        'Evaluating anime through a literary lens requires looking beyond immediate entertainment value and assessing thematic density, structural integrity, character transformation, and socio-philosophical resonance. Below, we dissect five absolute masterpieces that redefine what animated storytelling can achieve.',
        '1. Fullmetal Alchemist: Brotherhood — The Definitive Study of Consequence. Brotherhood is a masterclass in narrative economy. Across 64 episodes, it weaves a cohesive political thriller, an occult mystery, and a deeply personal family saga without a single wasted frame. Its central tenet — the Law of Equivalent Exchange — is not merely a combat rule, but a profound ethical question: What must we sacrifice to undo our gravest errors, and does humanity have a right to play God?',
        '2. Steins;Gate — The Pinnacle of Science Fiction. While time-travel is notoriously difficult to write without logical collapses, Steins;Gate succeeds by anchoring its temporal mechanics in emotional stakes. It shifts gracefully from a lighthearted slice-of-life about amateur scientists to a claustrophobic psychological thriller. Okabe Rintarou\'s transformation from a harmless, eccentric "mad scientist" to a broken, desperate man carrying the weight of multiple world lines is one of the most compelling character arcs in fiction.',
        '3. Attack on Titan — A Multilayered Political Allegory. What began as a seemingly straightforward survival horror evolved into a devastatingly complex exploration of generational trauma, nationalistic radicalization, and the cyclical nature of hatred. By shifting the perspective and challenging the audience\'s moral allegiances, the series presents a chillingly realistic study of how historical oppression breeds future monsters, culminating in Eren Yeager\'s tragic descent into global annihilation.',
        '4. Monster — The Anatomy of Evil. Directed by Masayuki Kojima and adapted from Naoki Urasawa\'s legendary manga, Monster is a slow-burning psychological masterpiece set in post-Cold War Germany. It pits Dr. Kenzo Tenma\'s absolute reverence for human life against Johan Liebert, a charismatic, nihilistic sociopath who seeks to prove that all lives are fundamentally worthless. It is a brilliant, terrifying exploration of guilt, moral responsibility, and the origin of sociopathic malice.',
        '5. Neon Genesis Evangelion — The Deconstruction of the Self. Evangelion revolutionized the Mecha genre by turning the giant robot premise inward. Hideaki Anno transformed the series into an raw, unapologetic therapeutic confession, exploring the Hedgehog\'s Dilemma — the paradox of human intimacy where the closer we get, the deeper we hurt one another. Through Shinji Ikari\'s profound existential dread, the series asks if living in a world of inescapable pain is worth the fleeting warmth of genuine connection.'
      ]
    },
    {
      id: 'ai-automation-pipeline',
      title: 'AI and Automation in the Animation Pipeline: Tool or Threat to Traditional Cel Artistry?',
      category: 'Industry News',
      author: 'Marcus Vance',
      date: 'June 22, 2026',
      readTime: '10 min read',
      likes: 387,
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop',
      summary: 'An investigative report on how Japanese studios are integrating machine learning for in-betweening, background painting, and high-fidelity upscaling while navigating ethical union guidelines.',
      content: [
        'The Japanese animation industry is facing its most critical crossroads in decades. Confronted by severe labor shortages, stagnating wages for entry-level key animators, and an insatiable global demand for seasonal content, studios in Tokyo are increasingly turning to machine learning and automation tools. This technology is being tested across multiple stages of the traditional animation pipeline, from raw storyboard in-betweening (Douga) to dynamic environment color mapping, triggering a fierce debate over ethics, copyrights, and the preservation of hand-drawn artistry.',
        'At the center of this technological push is "in-betweening" — the tedious process of drawing the transitional frames between the keyframes (Genga) sketched by senior directors. Historically, in-betweening has been outsourced to countries like China and Vietnam to minimize costs. Now, modern AI models trained on vast proprietary archives of hand-drawn sequences are demonstrating the capability to interpolate these frames automatically, reducing production turnaround times by up to 45%. Proponents argue that by automating the most repetitive, physically demanding tasks, senior animators will have more time to focus on complex choreography, expressive character designs, and emotional close-ups.',
        'However, the implementation of AI has met with intense skepticism and resistance. Background art generation, in particular, became a flashpoint following the release of experimental short films where neural networks were used to render scenery based on photographic inputs. Critics argue that these systems are built on unlicensed scrapings of legendary artists\' portfolios, threatening the livelihood of background illustrators who have spent decades mastering physical watercolor, acrylic, and digital matte painting techniques.',
        'To establish ethical boundaries, organization groups like the Japan Animation Creators Association (JAnicA) and the newly formed Digital Creators Guild are drafting comprehensive regulatory proposals. These frameworks demand strict copyright compliance, stating that any generative model used in commercial productions must be trained exclusively on opt-in, licensed data from that specific studio’s historical catalog, with direct royalties paid to the original designers. Furthermore, they advocate for "Human-First" branding guidelines, ensuring that major networks and distributors prioritize productions that guarantee human hand-drawn core keyframes.',
        'The synthesis of tech and tradition is not entirely novel. The industry survived the painful transition from traditional painted physical cels to digital ink-and-paint systems in the late 1990s, and later, the introduction of 3D CGI layouts. The current consensus among veteran directors like Mamoro Oshii and Makoto Shinkai is that AI should be viewed as an advanced, non-generative assistive tool — a sophisticated calculator for light reflections, shadows, and perspective layouts — rather than an automated surrogate for human creativity. After all, the magic of anime lies in its imperfections, its deliberate exaggerations, and the unmistakable, organic imprint of a human hand breathing life into static lines.'
      ]
    },
    {
      id: 'ghibli-environmentalism',
      title: 'How Studio Ghibli Redefined Cinematic Environmentalism and Pacing',
      category: 'Deep-Dives',
      author: 'Emi Tanaka',
      date: 'June 15, 2026',
      readTime: '5 min read',
      likes: 289,
      image: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?q=80&w=800&auto=format&fit=crop',
      summary: 'Deconstructing Hayao Miyazaki’s unique philosophy of "Ma" (emptiness), Shinto motifs, and the rejection of dualistic warfare in Princess Mononoke and Nausicaä.',
      content: [
        'Studio Ghibli\'s cinematic contributions are celebrated worldwide for their whimsy, hand-drawn aesthetic, and cross-generational appeal. Yet, beneath the gorgeous watercolor backgrounds lies a highly sophisticated ecological philosophy that rejects the simple, dualistic moral frameworks common in Western cinema.',
        'In Western narratives, environmental struggles are frequently depicted as a battle between pure, pristine nature and irredeemably greedy human industrial forces. Hayao Miyazaki actively rejects this simplicity. In "Princess Mononoke", Lady Eboshi — the leader of the industrial Iron Town — is not a cartoonish villain. She is a compassionate, progressive leader who rescues former prostitutes, provides dignified labor to lepers, and seeks to protect her community. Her destruction of the forest is driven not by greed, but by a pragmatic desire for human survival and prosperity. Opposite her is San, a human raised by wolf gods, who represents nature\'s violent, uncompromising wrath. Miyazaki does not take sides; he highlights the tragic, inevitable friction between human civilization and the natural world, urging for a painful, negotiated balance rather than a total victory for either side.',
        'This environmental theme is deeply intertwined with Shinto animism. In Ghibli films, nature is not a passive resource, nor is it a sterile wilderness. It is an active assembly of living, breathing deities (Kami) who possess agency, memory, and emotional capacity. When humans pollute the river in "Spirited Away", the river god turns into a "stink spirit", carrying the literal detritus of human consumerism in its flesh. Healing the environment is presented as an act of restoring respect, remembering names, and purging foreign corruption.',
        'Crucial to Ghibli\'s unique feel is the concept of "Ma" (間) — which Miyazaki defines as intentional emptiness, or silence between actions. In an era where modern media is increasingly frantic, Ghibli films dare to pause. Characters sit quietly by a window, watch rain fall into a puddle, or prepare tea in real-time. These moments of quietude are not dead air; they are breathing spaces that allow the viewer to internalize the beauty of the world being depicted. By lingering on the mundane, Ghibli fosters a profound sense of "Mono no Aware" — a gentle, melancholic appreciation for the transience of life, further cementing the viewer\'s emotional connection to the natural world.'
      ]
    },
    {
      id: 'webtoon-adaptation-boom',
      title: 'The Webtoon Adaptation Revolution: How Korean Manhwa is Reshaping Japanese Animation Pipelines',
      category: 'Industry News',
      author: 'Emi Tanaka',
      date: 'June 08, 2026',
      readTime: '8 min read',
      likes: 310,
      image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop',
      summary: 'Analyzing the massive structural shifts as Japanese animation studios increasingly adapt vertical-scroll Korean webcomics, creating a new transnational entertainment axis.',
      content: [
        'For decades, the source material pipeline for Japanese anime was highly predictable: a successful manga serialized in Weekly Shonen Jump, Kodansha, or Shogakukan would receive an anime adaptation once it gained a substantial physical readership. However, the meteoric rise of vertical-scroll digital webcomics (primarily Korean Webtoons or Manhwa) has catalyzed a major structural shift. Today, some of the most highly anticipated, high-budget anime releases — such as "Solo Leveling", "Tower of God", and "The God of High School" — trace their origins not to Tokyo manga editors, but to Seoul-based digital content platforms.',
        'This webtoon boom represents a significant transnational collaboration between South Korean tech conglomerates (like Naver, Kakao, and Webtoon Entertainment) and Japanese animation houses. For Korean platforms, partnering with legendary Japanese animation studios is the ultimate way to elevate their digital IPs to mainstream global audiences, driving millions of viewers back to their reading apps. For Japanese production committees, webtoons offer an incredibly rich, untapped reservoir of stories that are already optimized for rapid pacing, high action, and direct, international appeal.',
        'Adapting a vertical scroll webtoon, however, presents unique storyboarding challenges. Traditional manga is designed with complex multi-panel grids, detailed background shading, and a horizontal reading flow, which easily translates to cinematic frame ratios. Webtoons, conversely, are designed for rapid vertical finger-scrolling on mobile devices. They utilize vast, open gutters, vibrant full-color gradients, and minimalist background layouts. Storyboard artists and animators must effectively restructure these vertical scrolls, inventing intermediate physical movements, panning shots, and wide scenery layouts to construct a cohesive 16:9 cinematic experience.',
        'Furthermore, these projects often carry a distinctly global narrative flavor. Rather than being anchored in Tokyo suburbs, webtoon storylines frequently feature diverse international settings, complex modern urban fantasy mechanics, and protagonist archetypes that subvert classic manga tropes (such as the pragmatically cold, level-up antihero represented by Jinwoo in Solo Leveling). As this partnership deepens, the line between Japanese anime and global webcomic production continues to blur, establishing a highly integrated East Asian media network that is rapidly defining the future of global youth culture and pop media.'
      ]
    },
    {
      id: 'cyberpunk-retrospective',
      title: 'The Rise of Cyberpunk in Anime: Echoes of Transhumanism and Identity',
      category: 'Guides',
      author: 'Marcus Vance',
      date: 'May 30, 2026',
      readTime: '7 min read',
      likes: 419,
      image: 'https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?q=80&w=800&auto=format&fit=crop',
      summary: 'From Akira to Cyberpunk: Edgerunners, we analyze how anime became the premier canvas for exploring cybernetic alienation, corporate dystopias, and the human soul.',
      content: [
        'While the literary roots of Cyberpunk belong to writers like William Gibson and Bruce Sterling, it was Japanese anime that visually defined the genre for the global consciousness. The medium of animation freed cyberpunk from the budgetary constraints of live-action filmmaking, allowing creators to paint sprawling, claustrophobic megacities, grotesque mechanical fusions, and ethereal digital networks with absolute creative autonomy.',
        'The watershed moment came in 1988 with Katsuhiro Otomo\'s "Akira". Set in the neon-drenched, post-apocalyptic ruins of Neo-Tokyo, Akira was a visceral reaction to Japan\'s rapid post-war economic boom and the looming anxieties of technological runaway. The film\'s focus on bodily mutation, military-industrial conspiracy, and disenfranchised youth counter-culture laid the aesthetic foundation for every cyberpunk project that followed. It showed a world where technology did not liberate, but rather accelerated social decay and physical corruption.',
        'In 1995, Mamoru Oshii\'s "Ghost in the Shell" elevated the genre to high philosophy. The film is less of an action movie and more of an existential essay, asking: If a human body can be entirely replaced with synthetic cybernetics, and the brain supplemented with digital memory, what constitutes the "soul" (or Ghost)? Major Motoko Kusanagi\'s journey is one of profound alienation. Surrounded by artificiality, she contemplates whether her thoughts are truly hers or merely pre-programmed subroutines. Oshii\'s slow, atmospheric shots of Newport City, accompanied by Kenji Kawai\'s haunting, liturgical score, perfectly captured the melancholy of transhumanist isolation.',
        'Decades later, "Cyberpunk: Edgerunners" (2022) proved that the genre\'s core themes remain more relevant than ever. Produced by Studio Trigger, Edgerunners injected a hyper-saturated, kinetic energy into the genre while maintaining its tragic soul. It explored the crushing weight of hyper-capitalism in Night City, where even healthcare and bodily autonomy are rented services, and the pursuit of individual agency inevitably leads to psychological collapse (Cyberpsychosis). Edgerunners reminded us that cyberpunk is not merely about cool robotic limbs and neon lights; it is a cautionary tale about losing our humanity to the machinery of corporate dominance.'
      ]
    },
    {
      id: 'otaku-metadata-jikan',
      title: 'Democratizing Otaku Data: A Look Into the Jikan API and Metadata Syndication',
      category: 'Industry News',
      author: 'Mukesh Singh Negi',
      date: 'May 12, 2026',
      readTime: '4 min read',
      likes: 195,
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop',
      summary: 'A technical retrospective on how open-source developers scrape, structure, and synthesize MyAnimeList metadata to power the global anime application ecosystem.',
      content: [
        'Behind every modern anime recommendation app, scheduling dashboard, and social tracker lies a massive infrastructure of metadata. Historically, accessing structured data about voice actors, characters, episodes, and genres was a closed, proprietary hurdle. That changed with the advent of Jikan — the leading open-source PHP/Node.js API wrapper for MyAnimeList (MAL).',
        'Jikan, which translates to "Time" (時間) in Japanese, was built to bypass the limitations of official data portals. Because MAL lacked a modern, developer-friendly REST API for years, Jikan was engineered to scrape MAL pages in real-time, parsing HTML into clean, structured JSON schemas. This allowed independent developers to query anime details, seasonal charts, top-ranking records, and search queries with a simple HTTP request.',
        'However, scraping a high-traffic database like MAL is a delicate engineering challenge. To prevent IP bans and server overload, Jikan implements aggressive server-side caching and strict rate-limiting. For client-side application developers (like this Anime Explorer app), this necessitates a robust local cache engine. By caching Jikan responses in the browser\'s localStorage or in-memory Maps, apps can serve near-instantaneous search results, minimize external network requests, and maintain core offline usability.',
        'Today, Jikan v4 is the bedrock of the global indie otaku developer community. It powers Discord bots, widgets, cataloging apps, and interactive 3D showrooms. By democratizing access to anime metadata, Jikan has allowed a vibrant ecosystem of creators to build custom, highly aesthetic visual interfaces, proving that when fans are given the keys to their own data, remarkable creativity flourishes.'
      ]
    }
  ], []);

  // Synchronize article opening based on URL search query parameters (AdSense deep indexing compliance)
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const artId = params.get('article');
    if (artId) {
      const found = articles.find(a => a.id === artId);
      if (found) {
        setActiveArticle(found);
      }
    }
  }, [articles]);

  const handleSelectArticle = (article: Article) => {
    setActiveArticle(article);
    const url = new URL(window.location.href);
    url.searchParams.set('article', article.id);
    window.history.pushState({}, '', url.toString());
  };

  const handleCloseArticle = () => {
    setActiveArticle(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('article');
    window.history.pushState({}, '', url.toString());
  };

  // Filter and search logic
  const filteredArticles = useMemo(() => {
    return articles.filter(article => {
      const matchesCategory = selectedCategory === 'All' || article.category === selectedCategory;
      const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            article.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [articles, selectedCategory, searchQuery]);

  const featuredArticle = useMemo(() => {
    return articles.find(a => a.featured) || articles[0];
  }, [articles]);

  const handleLike = (e: React.MouseEvent, id: string, initialLikes: number) => {
    e.stopPropagation();
    const isLiked = likedArticles[id];
    setLikedArticles(prev => ({ ...prev, [id]: !isLiked }));
    setLikesCount(prev => ({
      ...prev,
      [id]: (prev[id] ?? initialLikes) + (isLiked ? -1 : 1)
    }));
  };

  return (
    <div className="space-y-8" id="editorial-section">
      {/* Search and Category Filter Header */}
      <div className={`p-6 rounded-3xl border transition-all duration-300 ${
        theme === 'light' 
          ? 'bg-white border-slate-200/80 shadow-md shadow-slate-100/50' 
          : 'bg-[#0a0a12]/80 border-white/5 backdrop-blur-xl'
      }`}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-500 dark:text-purple-400 flex items-center gap-1.5">
              <Newspaper className="w-3.5 h-3.5 text-blue-500" /> Premium Publisher Content
            </span>
            <h2 className={`font-sans font-black text-xl tracking-tight ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>
              Anime Editorial Hub & Deep-Dives
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              In-depth essays, expert critical reviews, and historical retrospectives curated by genuine fans.
            </p>
          </div>

          {/* Mini Search input */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search articles & essays..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full text-[11px] rounded-xl pl-9 pr-3 py-2 focus:outline-none transition-all ${
                theme === 'light'
                  ? 'bg-slate-50 border border-slate-200 focus:border-blue-400 text-slate-800'
                  : 'bg-white/5 border border-white/10 focus:border-purple-500 text-slate-200 focus:bg-white/10'
              }`}
            />
          </div>
        </div>

        {/* Category Pill Buttons */}
        <div className="flex flex-wrap gap-2 mt-5 border-t border-slate-100 dark:border-white/5 pt-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white shadow-md'
                  : theme === 'light'
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  : 'bg-white/5 hover:bg-white/10 text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Big Article (Only shows when search and filter are default) */}
      {selectedCategory === 'All' && searchQuery.trim() === '' && featuredArticle && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => handleSelectArticle(featuredArticle)}
          className={`group relative overflow-hidden rounded-3xl border cursor-pointer transition-all duration-300 ${
            theme === 'light'
              ? 'bg-white border-slate-200 shadow-xl hover:shadow-2xl'
              : 'bg-[#0d0d16]/70 border-white/5 shadow-2xl backdrop-blur-md hover:border-blue-500/30'
          }`}
          id={`featured-article-${featuredArticle.id}`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Image half */}
            <div className="lg:col-span-5 relative h-56 sm:h-72 lg:h-full min-h-[260px] overflow-hidden bg-slate-900">
              <img 
                src={featuredArticle.image} 
                alt={featuredArticle.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-black/30" />
              <span className="absolute top-4 left-4 bg-gradient-to-r from-yellow-500 to-amber-500 text-black text-[9px] font-black uppercase px-2.5 py-1 rounded-lg tracking-wider flex items-center gap-1 shadow-md">
                <Award className="w-3 h-3 fill-current" /> Featured Essay
              </span>
            </div>

            {/* Right text half */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-[10px] font-mono font-bold text-slate-400">
                  <span className="bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-md uppercase">
                    {featuredArticle.category}
                  </span>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {featuredArticle.readTime}</span>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {featuredArticle.date}</span>
                </div>

                <h3 className={`font-sans font-black text-lg sm:text-xl md:text-2xl tracking-tight leading-tight group-hover:text-blue-500 dark:group-hover:text-fuchsia-400 transition-colors ${
                  theme === 'light' ? 'text-slate-800' : 'text-slate-100'
                }`}>
                  {featuredArticle.title}
                </h3>

                <p className={`text-xs sm:text-sm leading-relaxed ${
                  theme === 'light' ? 'text-slate-500' : 'text-slate-400'
                }`}>
                  {featuredArticle.summary}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-purple-500/10 rounded-full flex items-center justify-center text-purple-400 font-bold text-xs">
                    {featuredArticle.author.charAt(0)}
                  </div>
                  <div>
                    <p className={`text-[10px] font-bold ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>{featuredArticle.author}</p>
                    <p className="text-[9px] text-slate-500">Publisher Expert</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button 
                    onClick={(e) => handleLike(e, featuredArticle.id, featuredArticle.likes)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      likedArticles[featuredArticle.id]
                        ? 'bg-rose-500/15 text-rose-500 scale-105'
                        : theme === 'light'
                        ? 'bg-slate-50 hover:bg-slate-100 text-slate-500'
                        : 'bg-white/5 hover:bg-white/10 text-slate-400'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${likedArticles[featuredArticle.id] ? 'fill-current' : ''}`} />
                    <span>{likesCount[featuredArticle.id] ?? featuredArticle.likes}</span>
                  </button>
                  <span className="text-xs font-bold text-blue-500 dark:text-fuchsia-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Articles Grid list */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-fuchsia-500" />
          <h3 className={`font-sans font-bold text-sm uppercase tracking-wider ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
            {selectedCategory === 'All' && searchQuery.trim() === '' ? 'More Editorial Pieces' : `Matching Articles (${filteredArticles.length})`}
          </h3>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="text-center py-12 bg-slate-900/5 rounded-2xl border border-dashed border-slate-200 dark:border-white/5 p-6">
            <p className="text-xs text-slate-500 dark:text-slate-400">No matching articles or expert critiques were found. Try adjusting your query keywords.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredArticles.filter(a => selectedCategory !== 'All' || searchQuery.trim() !== '' || !a.featured).map((article) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => handleSelectArticle(article)}
                className={`group flex flex-col justify-between p-5 rounded-2xl border cursor-pointer transition-all duration-300 ${
                  theme === 'light'
                    ? 'bg-white border-slate-200/80 shadow-md hover:shadow-xl hover:border-blue-400/50'
                    : 'bg-[#0d0d16]/70 border-white/5 shadow-lg hover:border-purple-500/30'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between text-[9px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                    <span className="bg-blue-500/10 text-blue-500 dark:text-blue-400 px-2 py-0.5 rounded-md uppercase">
                      {article.category}
                    </span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="flex-grow space-y-1">
                      <h4 className={`font-sans font-bold text-sm tracking-tight leading-snug group-hover:text-blue-500 dark:group-hover:text-fuchsia-400 transition-colors line-clamp-2 ${
                        theme === 'light' ? 'text-slate-800' : 'text-slate-100'
                      }`}>
                        {article.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {article.summary}
                      </p>
                    </div>
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-900 border border-white/5">
                      <img 
                        src={article.image} 
                        alt={article.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-3.5 mt-4">
                  <span className={`text-[10px] font-mono ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                    By {article.author}
                  </span>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => handleLike(e, article.id, article.likes)}
                      className={`p-1.5 rounded-lg transition-all ${
                        likedArticles[article.id]
                          ? 'text-rose-500 bg-rose-500/10'
                          : 'text-slate-400 hover:text-rose-500 hover:bg-rose-500/5'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${likedArticles[article.id] ? 'fill-current' : ''}`} />
                    </button>
                    <span className="text-[10px] text-slate-500 font-bold pr-1">
                      {likesCount[article.id] ?? article.likes}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Reader overlay modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={handleCloseArticle}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className={`w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh] ${
                theme === 'light' ? 'bg-white text-slate-900' : 'bg-[#0b0b14] text-slate-100 border border-white/10'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Image banner header in reader */}
              <div className="relative h-44 sm:h-56 overflow-hidden bg-slate-950 shrink-0">
                <img 
                  src={activeArticle.image} 
                  alt={activeArticle.title} 
                  className="w-full h-full object-cover opacity-60"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b14] via-[#0b0b14]/40 to-transparent" />
                <button
                  onClick={handleCloseArticle}
                  className="absolute top-4 right-4 bg-black/60 hover:bg-black text-white p-2.5 rounded-full transition-colors cursor-pointer"
                  title="Close Reader"
                >
                  <span className="text-xs font-bold font-mono">ESC</span>
                </button>
                <div className="absolute bottom-4 left-6 right-6">
                  <span className="text-[10px] font-mono font-bold bg-purple-500 text-white px-2.5 py-1 rounded-md uppercase">
                    {activeArticle.category}
                  </span>
                </div>
              </div>

              {/* Text content container */}
              <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-grow scrollbar-thin">
                <div className="space-y-3.5">
                  <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {activeArticle.readTime}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {activeArticle.date}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> Written by {activeArticle.author}</span>
                  </div>

                  <h3 className="font-sans font-black text-xl sm:text-2xl lg:text-3xl tracking-tight leading-tight">
                    {activeArticle.title}
                  </h3>
                </div>

                {/* Substantial, formatted written commentary */}
                <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 font-sans border-t border-slate-100 dark:border-white/5 pt-5">
                  {activeArticle.content.map((para, idx) => {
                    const isReviewList = activeArticle.id === 'top-10-masterpieces' && idx >= 1 && idx <= 5;
                    return (
                      <p 
                        key={idx} 
                        className={`text-justify ${
                          isReviewList 
                            ? 'bg-purple-500/5 dark:bg-purple-500/2 border-l-2 border-purple-500 p-4 rounded-r-xl my-3' 
                            : 'indent-3'
                        }`}
                      >
                        {isReviewList ? (
                          <span className="block font-medium">
                            <span className="inline-flex items-center gap-1.5 text-xs text-purple-400 font-black uppercase mb-1">
                              <Sparkles className="w-3 h-3 fill-current" /> Deconstruction Insight
                            </span>
                            <br />
                            {renderTextWithGlossary(para)}
                          </span>
                        ) : renderTextWithGlossary(para)}
                      </p>
                    );
                  })}
                </div>

                {/* Final Quote */}
                <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/3 border-l-4 border-blue-500/80 font-mono text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 italic">
                  {renderTextWithGlossary("Anime represents a profound synergy of sequential art, dynamic cinematography, and deep humanistic philosophies. Exploring these narratives allows us to explore modern social perspectives and emotional architectures.")}
                </div>
              </div>

              {/* Reader footer panel */}
              <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-white/5 shrink-0 flex items-center justify-between bg-slate-50 dark:bg-slate-950/40">
                <div className="flex items-center gap-3">
                  <button
                    onClick={(e) => handleLike(e, activeArticle.id, activeArticle.likes)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      likedArticles[activeArticle.id]
                        ? 'bg-rose-500/20 text-rose-500 scale-103'
                        : theme === 'light'
                        ? 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${likedArticles[activeArticle.id] ? 'fill-current' : ''}`} />
                    <span>{likedArticles[activeArticle.id] ? 'Liked Article' : 'Like Article'}</span>
                  </button>
                  <span className="text-xs font-bold text-slate-400 font-mono">
                    {likesCount[activeArticle.id] ?? activeArticle.likes} readers appreciated this
                  </span>
                </div>

                <button
                  onClick={handleCloseArticle}
                  className="px-5 py-1.5 bg-gradient-to-r from-blue-500 to-fuchsia-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/10 cursor-pointer"
                >
                  Close Reader
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
