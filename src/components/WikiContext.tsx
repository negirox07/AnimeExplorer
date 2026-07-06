import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Sparkles, 
  Search, 
  Award, 
  Clock, 
  Compass, 
  Send, 
  HelpCircle,
  TrendingUp,
  BookMarked,
  ShieldAlert,
  ListRestart
} from 'lucide-react';

interface TropeExample {
  title: string;
  usage: string;
}

interface TropeData {
  name: string;
  definition: string;
  narrativePurpose: string;
  evolution: string;
  examples: TropeExample[];
}

interface WikiContextProps {
  theme: 'light' | 'dark';
}

const PRESET_TROPES = [
  { id: 'isekai', name: 'Isekai (Otherworld Rebirth)', category: 'Setting', desc: 'Transportation or rebirth into a fantasy realm or virtual universe.' },
  { id: 'tsundere', name: 'Tsundere Archetype', category: 'Character', desc: 'A character who is initially cold and hostile before gradually showing a warm, caring side.' },
  { id: 'training_arc', name: 'The Training Arc', category: 'Narrative', desc: 'A dedicated segment focusing on rigorous preparation and power-scaling milestones.' },
  { id: 'slice_of_life', name: 'Iyashikei (Slice of Life)', category: 'Genre', desc: 'Sub-genre dedicated to healing, quiet realism, and peaceful daily life aesthetics.' },
  { id: 'mecha', name: 'Mecha (Giant Robots)', category: 'Genre', desc: 'Using giant piloted machines to explore themes of war, technology, and human cost.' },
  { id: 'beach_episode', name: 'The Beach Episode', category: 'Format', desc: 'A narrative breather segment of play, levity, or lighthearted fanservice.' },
  { id: 'chuunibyou', name: 'Chuunibyou (Delusions)', category: 'Psychological', desc: 'Refers to mid-schoolers with delusions of hidden powers or secret magical destinies.' },
  { id: 'tournament_arc', name: 'The Tournament Arc', category: 'Narrative', desc: 'An organized competition structure serving to benchmark power and resolve rivalries.' }
];

const ALPHABETICAL_GLOSSARY: Record<string, { name: string; desc: string }[]> = {
  A: [
    { name: 'Ahoge', desc: 'An exaggerated single lock of hair sticking up, indicating a cheerful, silly, or naive character.' },
    { name: 'Anti-Hero', desc: 'A protagonist who lacks conventional heroic attributes but works towards a noble goal.' },
    { name: 'Anorexia Narrative', desc: 'High-drama psychological focus on modern lifestyle health obstacles.' }
  ],
  B: [
    { name: 'Beach Episode', desc: 'A classic narrative breather segment with lighthearted summer activities and humor.' },
    { name: 'Bishoujo', desc: 'Literally beautiful girl, typically featuring cute and highly aesthetic female designs.' },
    { name: 'Bishounen', desc: 'Elegantly drawn beautiful boys targeting both male and female audiences.' }
  ],
  C: [
    { name: 'Chuunibyou', desc: 'Delusions of grandeur where adolescents believe they possess magical powers or dark secrets.' },
    { name: 'Cute Girls Doing Cute Things', desc: 'Sub-genre focused on gentle slice-of-life interactions between female cast members.' },
    { name: 'Catchphrase Hook', desc: 'A highly repeatable verbal tick unique to a key character.' }
  ],
  D: [
    { name: 'Dandere', desc: 'An extremely quiet, shy, and introverted character who becomes highly expressive when alone with a loved one.' },
    { name: 'Deconstruction', desc: 'Taking a genre’s tropes and showing the realistic psychological consequences (e.g. Madoka Magica).' },
    { name: 'Defeat Equals Friendship', desc: 'An antagonist redeemed immediately after being beaten by the main character.' }
  ],
  E: [
    { name: 'Eyecatch', desc: 'A brief scene or card used to transition into and out of commercial breaks.' },
    { name: 'Epilogue Skip', desc: 'Advancing the timeline into the far future to show characters grown up with families.' },
    { name: 'Emotional Soliloquy', desc: 'Dramatic internal monologues during severe battle pauses.' }
  ],
  F: [
    { name: 'Filler', desc: 'Anime-only material produced to prevent the adaptation from outpacing the ongoing manga.' },
    { name: 'Fanservice', desc: 'Gratuitous visual material or scenarios designed to titillate or delight the audience.' },
    { name: 'Flashforward Intro', desc: 'Starting a series in the middle of a terminal conflict before jumping back.' }
  ],
  G: [
    { name: 'Gekiga', desc: 'A dramatic, realistic manga style that pioneered serious thematic storytelling.' },
    { name: 'Glassy Sky', desc: 'Melancholic reflective backdrops depicting deep inner psychological thoughts.' },
    { name: 'Gourmet Focus', desc: 'Exaggerated, highly detailed culinary preparation and ecstatic eating animations.' }
  ],
  H: [
    { name: 'Harem', desc: 'A narrative where a protagonist is surrounded by multiple potential romantic partners.' },
    { name: 'Hikikomori', desc: 'A modern hermit or socially reclusive character who rarely leaves their room.' },
    { name: 'Hot Springs Visit', desc: 'A traditional wellness setting used for relaxation, banter, and minor intrigue.' }
  ],
  I: [
    { name: 'Isekai', desc: 'An incredibly popular sub-genre involving reincarnation or teleportation into a fantasy realm.' },
    { name: 'Iyashikei', desc: 'A healing genre intended to soothe the audience’s stress using peaceful nature motifs.' },
    { name: 'Impact Frames', desc: 'High-contrast black-and-white visual flashes highlighting immense kinetic force.' }
  ],
  J: [
    { name: 'Josei', desc: 'Anime/manga target audience consisting of adult women, featuring mature relationships.' },
    { name: 'Jump Scare Adaptation', desc: 'Sudden, high-volume visual shock cuts common in psychological horror series.' }
  ],
  K: [
    { name: 'Kemonomimi', desc: 'Human characters designed with animal ears or tails (e.g., catgirls).' },
    { name: 'Kuudere', desc: 'A character who behaves in a cool, calm, and emotionless manner but has a soft heart.' },
    { name: 'Kabe-Don', desc: 'Pounding a wall with one hand to corner a romantic partner, generating high romantic tension.' }
  ],
  L: [
    { name: 'Light Novel Adaptation', desc: 'Anime adapted from popular light novels, often featuring long, descriptive titles.' },
    { name: 'Loli-Baba', desc: 'An ancient character who maintains a youthful, child-like physical appearance.' },
    { name: 'Live-Action Compositing', desc: 'Blending real-world video frames with animation cells for avant-garde textures.' }
  ],
  M: [
    { name: 'Mecha', desc: 'Giant robots and mechanical suits operated by human pilots to investigate war themes.' },
    { name: 'Moe', desc: 'An endearing trait or aesthetic that evokes protective feelings of affection and warmth.' },
    { name: 'Manga-In-Anime', desc: 'Meta-narrative tracking the real struggles of comic artists and publishers.' }
  ],
  N: [
    { name: 'Nekomimi', desc: 'Humanoid characters with cat-like features, particularly ears and tails.' },
    { name: 'Nostalgia Filter', desc: 'Artistic color grading styled to resemble vintage hand-painted cel animation.' }
  ],
  O: [
    { name: 'Otaku', desc: 'An individual with an obsessive passion for anime, manga, gaming, or computer subcultures.' },
    { name: 'Original Anime', desc: 'A production developed from scratch rather than adapted from pre-existing books or games.' },
    { name: 'Onyx Armor', desc: 'Dark, crystalline body suits indicating corrupted or forbidden powers.' }
  ],
  P: [
    { name: 'Power of Friendship', desc: 'A narratological device where character bonds unlock latent supernatural power to win a fight.' },
    { name: 'Protagonist Chair', desc: 'The iconic second-to-last window seat in classrooms occupied by main characters.' },
    { name: 'Power Scaling', desc: 'Incremental, transparent growth metrics defining battle capability boundaries.' }
  ],
  R: [
    { name: 'Rivalry Dynamic', desc: 'A foil partnership between two opposite characters pushing each other to grow.' },
    { name: 'Redemption Arc', desc: 'A storyline dedicated to turning a major antagonist into a trusted ally.' }
  ],
  S: [
    { name: 'Shounen', desc: 'Target demographic aimed at young boys, focusing on action, training, and competition.' },
    { name: 'Slice of Life', desc: 'Quiet realism centering on normal, daily experiences of school, family, or work.' }
  ],
  T: [
    { name: 'Tsundere', desc: 'A character who is initially sharp and defensive but slowly reveals deep affection.' },
    { name: 'Tournament Arc', desc: 'An organized competitive event designed to easily structure direct character matches.' }
  ],
  U: [
    { name: 'Utsuge', desc: 'A tragic, depressing narrative designed to make the audience weep.' },
    { name: 'Underdog Journey', desc: 'A character who starts at the absolute lowest rung before ascending to power.' }
  ],
  V: [
    { name: 'Villain Monologue', desc: 'When the antagonist details their master plan at length to stall the heroes.' },
    { name: 'Vocaloid Adaptation', desc: 'Anime series based on music tracks created using synthesizer voicebanks.' }
  ],
  W: [
    { name: 'Waifu', desc: 'A fictional female character to whom a fan feels a strong attachment or devotion.' },
    { name: 'World-Building Emphasis', desc: 'Expansive lore systems outlining magic rules, political cartography, and ancient histories.' }
  ],
  Y: [
    { name: 'Yandere', desc: 'A character whose intense love turns into an obsessive, psychotic, or violent devotion.' },
    { name: 'Yokai', desc: 'Supernatural spirits, ghosts, or monsters from Japanese folklore appearing in urban fantasy.' }
  ],
  Z: [
    { name: 'Zettai Ryouiki', desc: 'The absolute territory ratio of exposed thigh skin between stockings and a skirt hem.' },
    { name: 'Zen Aesthetics', desc: 'Traditional minimalistic visual design capturing transience and natural simplicity.' }
  ]
};

export default function WikiContext({ theme }: WikiContextProps) {
  const [selectedTropeId, setSelectedTropeId] = useState<string>('isekai');
  const [selectedLetter, setSelectedLetter] = useState<string>('I');
  const [customTropeQuery, setCustomTropeQuery] = useState<string>('');
  const [tropeData, setTropeData] = useState<TropeData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [recentConsultations, setRecentConsultations] = useState<string[]>(['Isekai', 'Tsundere', 'Training Arc']);

  const isDark = theme === 'dark';

  // Fetch Trope entry
  const fetchTropeData = async (tropeName: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch(`/api/wiki/trope?trope=${encodeURIComponent(tropeName)}`);
      if (response.ok) {
        const data = await response.json();
        setTropeData(data);
        
        // Add to recent consultations if unique
        if (data.name && !recentConsultations.some(c => c.toLowerCase() === data.name.toLowerCase())) {
          setRecentConsultations(prev => [data.name, ...prev.slice(0, 4)]);
        }
      } else {
        throw new Error('Failed to retrieve trope encyclopedia entry');
      }
    } catch (err) {
      console.error('Error fetching trope:', err);
      setErrorMsg('Failed to load entry from scholar database. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger load on preset change
  useEffect(() => {
    const preset = PRESET_TROPES.find(t => t.id === selectedTropeId);
    if (preset) {
      fetchTropeData(preset.name);
    }
  }, [selectedTropeId]);

  // Handle custom research form submit
  const handleCustomResearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTropeQuery.trim()) return;
    
    setSelectedTropeId(''); // deselect presets
    fetchTropeData(customTropeQuery.trim());
    setCustomTropeQuery('');
  };

  return (
    <div 
      className={`p-6 sm:p-8 rounded-3xl border transition-all duration-300 ${
        isDark 
          ? 'bg-[#090911]/80 border-white/5 shadow-2xl' 
          : 'bg-white border-slate-250 shadow-lg shadow-slate-100'
      }`}
      id="anime-wiki-context-section"
    >
      {/* Header and Branding */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/50 dark:border-white/5 pb-5 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-600/10 to-indigo-600/10 text-purple-500 dark:text-purple-400">
            <BookMarked className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono tracking-widest text-purple-500 dark:text-purple-400 uppercase font-bold">AdSense Scholarly Depth</span>
            <h2 className={`text-xl sm:text-2xl font-sans font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Anime Wiki & Trope Scholar
            </h2>
          </div>
        </div>

        {/* Custom Research Input */}
        <form onSubmit={handleCustomResearchSubmit} className="relative max-w-sm w-full">
          <input
            type="text"
            value={customTropeQuery}
            onChange={(e) => setCustomTropeQuery(e.target.value)}
            placeholder="Search custom trope... (e.g. Yandere)"
            className={`w-full pl-3.5 pr-10 py-2 text-xs font-bold rounded-xl border outline-none transition-all ${
              isDark
                ? 'bg-white/3 border-white/5 text-slate-200 focus:border-purple-500/50 placeholder-slate-500'
                : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-purple-500/50 placeholder-slate-400'
            }`}
          />
          <button
            type="submit"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-purple-500 dark:text-purple-400 hover:text-purple-600 dark:hover:text-purple-300 transition-colors cursor-pointer"
            title="Consult AI Scholar"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Alphabetical Quick-Search & Glossary Bar */}
      <div className={`mt-5 p-4 sm:p-5 rounded-2xl border transition-all ${
        isDark ? 'bg-white/3 border-white/5' : 'bg-slate-50 border-slate-200/60'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200/40 dark:border-white/5">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-purple-500 dark:text-purple-400" />
            <h3 className={`text-xs font-mono uppercase tracking-wider font-black ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              Alphabetical Quick-Search & Glossary Index
            </h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
            Click a letter to filter, then click a trope to trigger AI Scholar dynamic synthesis.
          </span>
        </div>

        {/* Alphabet buttons bar */}
        <div className="flex gap-1 overflow-x-auto py-2.5 scrollbar-thin scrollbar-thumb-purple-500/20">
          {Object.keys(ALPHABETICAL_GLOSSARY).map((letter) => {
            const isSelected = selectedLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                onClick={() => setSelectedLetter(letter)}
                className={`w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg text-xs font-black transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white border-transparent shadow-md shadow-purple-500/10'
                    : isDark
                    ? 'bg-white/3 border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                    : 'bg-white border-slate-250 text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {/* List of tropes for selected letter */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {ALPHABETICAL_GLOSSARY[selectedLetter]?.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => {
                setSelectedTropeId('');
                fetchTropeData(item.name);
              }}
              className={`p-3 rounded-xl border text-left transition-all hover:scale-[1.01] cursor-pointer group flex flex-col justify-between ${
                isDark
                  ? 'bg-white/3 border-transparent hover:border-purple-500/30 hover:bg-white/5'
                  : 'bg-white border-slate-200/70 hover:border-purple-400/40 hover:shadow-sm'
              }`}
            >
              <div>
                <h4 className={`text-xs font-bold flex items-center justify-between ${
                  isDark ? 'text-slate-200 group-hover:text-purple-400' : 'text-slate-800 group-hover:text-purple-600'
                }`}>
                  <span>{item.name}</span>
                  <span className="text-[8px] font-mono uppercase bg-purple-500/10 text-purple-500 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    Consult
                  </span>
                </h4>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Preset Selector Rail (Left Column) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400 dark:text-slate-500 tracking-wider font-bold">
              Select Tropes to Research
            </span>
            <span className="flex items-center gap-1 text-[10px] font-mono text-purple-500 dark:text-purple-400">
              <TrendingUp className="w-3 h-3" />
              <span>Iconic Milestones</span>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-1 gap-2.5" id="presets-grid-container">
            {PRESET_TROPES.map((t) => {
              const isSelected = selectedTropeId === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedTropeId(t.id)}
                  className={`p-3 rounded-2xl border text-left transition-all duration-300 group cursor-pointer ${
                    isSelected
                      ? isDark
                        ? 'bg-purple-950/20 border-purple-500/30 shadow-[0_4px_20px_rgba(168,85,247,0.1)]'
                        : 'bg-purple-50/50 border-purple-200 shadow-md shadow-purple-50'
                      : isDark
                      ? 'bg-white/3 border-transparent hover:bg-white/5 hover:border-white/5'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-mono uppercase font-black transition-all ${
                      isSelected
                        ? 'bg-purple-500/10 text-purple-500 dark:text-purple-400'
                        : isDark
                        ? 'bg-white/5 text-slate-400'
                        : 'bg-slate-200/60 text-slate-550'
                    }`}>
                      {t.category}
                    </span>
                  </div>
                  <h4 className={`text-xs font-bold transition-all ${
                    isSelected
                      ? 'text-purple-500 dark:text-purple-400'
                      : isDark
                      ? 'text-slate-300 group-hover:text-white'
                      : 'text-slate-800 group-hover:text-slate-900'
                  }`}>
                    {t.name.split(' (')[0]}
                  </h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 line-clamp-1">
                    {t.desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Recent Consultation Quick Tags */}
          {recentConsultations.length > 0 && (
            <div className="pt-3 border-t border-slate-200/50 dark:border-white/5 space-y-2 hidden lg:block">
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase block">Recent AI Research</span>
              <div className="flex flex-wrap gap-1.5">
                {recentConsultations.map((c, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedTropeId('');
                      fetchTropeData(c);
                    }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                      isDark
                        ? 'bg-white/3 border-white/5 text-slate-400 hover:text-white hover:border-purple-500/30'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:border-purple-300'
                    }`}
                  >
                    #{c}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Scholar Dynamic Report (Right Columns) */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading-wiki"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center space-y-4"
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full border-2 border-purple-500/10 border-t-purple-500 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
                  </div>
                </div>
                <div>
                  <h4 className={`text-sm font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    Consulting Anime Archivists & AI Scholar...
                  </h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto">
                    Retrieving contextual histories, historical evolutions, and canonical adaptation examples.
                  </p>
                </div>
              </motion.div>
            ) : errorMsg ? (
              <motion.div
                key="error-wiki"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-16 text-center space-y-3 bg-rose-500/5 rounded-2xl border border-rose-500/10"
              >
                <ShieldAlert className="w-8 h-8 text-rose-500" />
                <p className="text-xs text-rose-500 font-bold">{errorMsg}</p>
                <button
                  onClick={() => {
                    const preset = PRESET_TROPES.find(t => t.id === selectedTropeId) || PRESET_TROPES[0];
                    fetchTropeData(preset.name);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-600 transition-colors cursor-pointer"
                >
                  Retry Connection
                </button>
              </motion.div>
            ) : tropeData ? (
              <motion.div
                key="content-wiki"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Trope Header Badge */}
                <div className="flex items-start justify-between border-b border-slate-200/50 dark:border-white/5 pb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-500 dark:text-purple-400 text-[9px] font-mono uppercase font-black tracking-wider">
                        Canonical Encyclopedia
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                        <Clock className="w-3 h-3" />
                        <span>Dynamic AI Record</span>
                      </span>
                    </div>
                    <h3 className={`text-xl sm:text-2xl font-sans font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {tropeData.name}
                    </h3>
                  </div>
                </div>

                {/* Grid layout for structured contents */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Definition and Purpose */}
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-mono uppercase tracking-wider text-purple-500 dark:text-purple-400 font-bold">
                        Academic Definition
                      </h4>
                      <p className={`text-xs sm:text-sm font-sans leading-relaxed text-justify ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                        {tropeData.definition}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-mono uppercase tracking-wider text-purple-500 dark:text-purple-400 font-bold">
                        Narrative Purpose
                      </h4>
                      <p className={`text-xs sm:text-sm font-sans leading-relaxed text-justify ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        {tropeData.narrativePurpose}
                      </p>
                    </div>
                  </div>

                  {/* Historical Evolution */}
                  <div className={`p-4 rounded-2xl border flex flex-col justify-between ${
                    isDark ? 'bg-white/3 border-white/5' : 'bg-slate-50 border-slate-200/50'
                  }`}>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Compass className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />
                        <h4 className="text-[10px] font-mono uppercase tracking-wider text-purple-500 dark:text-purple-400 font-bold">
                          Historical Evolution
                        </h4>
                      </div>
                      <p className={`text-xs leading-relaxed text-justify ${isDark ? 'text-slate-300' : 'text-slate-650'}`}>
                        {tropeData.evolution}
                      </p>
                    </div>
                    <div className="text-[9px] font-mono text-slate-400 dark:text-slate-500 text-right mt-3">
                      Source: Anime Narratology Archives
                    </div>
                  </div>
                </div>

                {/* Exemplar References Row */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-purple-500 dark:text-purple-400" />
                    <h4 className={`text-xs font-mono uppercase tracking-wider font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                      Iconic Case Studies & Examples
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="trope-case-studies">
                    {tropeData.examples && tropeData.examples.map((ex, index) => (
                      <div 
                        key={index}
                        className={`p-4 rounded-2xl border transition-all duration-300 ${
                          isDark 
                            ? 'bg-[#12121e]/40 border-white/5 hover:border-purple-500/20' 
                            : 'bg-white border-slate-200 shadow-sm shadow-slate-100/50 hover:border-purple-400/40'
                        }`}
                      >
                        <span className="text-[10px] font-mono font-bold text-purple-500 dark:text-purple-400 uppercase tracking-widest block mb-1">
                          Ref #{index + 1}
                        </span>
                        <h5 className={`text-xs font-black mb-1.5 truncate ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                          {ex.title}
                        </h5>
                        <p className="text-[11px] leading-relaxed text-slate-400 dark:text-slate-400 text-justify">
                          {ex.usage}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
