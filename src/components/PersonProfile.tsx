import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Heart, Loader2, Tv, Mic2, Cake, Globe, Sparkles } from 'lucide-react';
import { fetchJikan } from '../lib/cache';
import { JikanAnime, JikanCharacterBrief, JikanPersonBrief, JikanPersonFull } from '../types';

interface PersonProfileProps {
  person: JikanPersonBrief;
  onClose: () => void;
  onSelectAnime: (anime: JikanAnime) => void;
  onSelectCharacter: (character: JikanCharacterBrief) => void;
  onLoaded?: (full: JikanPersonFull) => void;
  theme: 'light' | 'dark';
}

export default function PersonProfile({ person, onClose, onSelectAnime, onSelectCharacter, onLoaded, theme }: PersonProfileProps) {
  const [full, setFull] = useState<JikanPersonFull | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [tab, setTab] = useState<'about' | 'voices' | 'staff'>('about');
  const [showFullBio, setShowFullBio] = useState(false);

  const isDark = theme === 'dark';

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMsg(null);
    setFull(null);
    setTab('about');
    setShowFullBio(false);

    fetchJikan<JikanPersonFull>(`/people/${person.mal_id}/full`)
      .then((data) => {
        if (!active) return;
        setFull(data);
        onLoaded?.(data);
      })
      .catch((err) => {
        console.error('Error fetching person profile:', err);
        if (active) setErrorMsg('Could not load this profile. Please try again.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person.mal_id]);

  const img = person.images?.jpg?.image_url || '';
  const about = full?.about || '';
  const aboutPreview = about.length > 420 && !showFullBio ? `${about.slice(0, 420)}…` : about;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" id="person-profile-overlay">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md cursor-zoom-out"
      />
      <div className="flex min-h-screen items-center justify-center p-3 sm:p-6 md:p-10 relative pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="w-full max-w-4xl bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/5 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row pointer-events-auto relative"
          id={`person-profile-card-${person.mal_id}`}
        >
          {/* Portrait */}
          <div className="w-full md:w-1/3 shrink-0 relative bg-slate-100 dark:bg-slate-950">
            <div className="h-[250px] md:h-full relative overflow-hidden">
              <img src={img} alt={person.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/80 via-black/40 md:via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex gap-2 flex-wrap md:flex-col md:gap-2">
                {typeof (full?.favorites ?? person.favorites) === 'number' && (
                  <div className="flex items-center gap-1 bg-black/85 border border-rose-500/40 text-rose-300 font-bold px-3 py-1 rounded-full text-[10px] w-fit">
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    <span>{(full?.favorites ?? person.favorites ?? 0).toLocaleString()} favorites</span>
                  </div>
                )}
                {full?.birthday && (
                  <div className="flex items-center gap-1 bg-black/85 border border-blue-500/30 text-blue-300 font-mono font-bold px-3 py-1 rounded-full text-[10px] w-fit">
                    <Cake className="w-3.5 h-3.5" />
                    <span>{new Date(full.birthday).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-grow flex flex-col h-full md:max-h-[85vh] overflow-y-auto min-w-0">
            <div className="sticky top-0 bg-white/95 dark:bg-slate-950/95 p-5 border-b border-slate-200/80 dark:border-white/5 flex justify-between items-center z-10">
              <div className="min-w-0 pr-4">
                <span className="text-[10px] font-mono tracking-widest text-blue-500 dark:text-fuchsia-400 uppercase font-bold">Voice Actor / Staff Profile</span>
                <h2 className="font-sans font-extrabold text-base sm:text-lg text-slate-800 dark:text-slate-100 tracking-tight leading-tight truncate">
                  {person.name}
                </h2>
                {full?.given_name && full?.family_name && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-sans italic truncate mt-0.5">
                    {full.given_name} {full.family_name}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {full?.website_url && (
                  <a
                    href={full.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-full bg-slate-50 dark:bg-white/5 border border-slate-200/50 dark:border-white/10 text-slate-400 hover:text-blue-500 transition-colors"
                    title="Official Website"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                )}
                <button
                  onClick={onClose}
                  className="p-2 rounded-full bg-slate-50 dark:bg-white/5 border border-slate-200/50 dark:border-white/10 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  id="btn-close-person-profile"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200/80 dark:border-white/5 bg-white/80 dark:bg-slate-950 px-5 overflow-x-auto shrink-0 scrollbar-hide">
              {[
                { id: 'about', label: 'Biography', icon: Sparkles },
                { id: 'voices', label: 'Voice Roles', icon: Mic2 },
                { id: 'staff', label: 'Staff Credits', icon: Tv },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id as any)}
                    className={`flex items-center gap-1 px-3.5 py-3 border-b-2 font-sans text-[10px] tracking-wider uppercase font-bold transition-all whitespace-nowrap cursor-pointer ${
                      tab === t.id ? 'border-blue-500 text-blue-600 dark:text-fuchsia-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-6 flex-grow overflow-y-auto">
              {isLoading ? (
                <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 animate-spin text-blue-500 dark:text-fuchsia-400" /></div>
              ) : errorMsg ? (
                <div className="text-center py-12 text-xs text-rose-500">{errorMsg}</div>
              ) : (
                <>
                  {tab === 'about' && (
                    <div className="space-y-5">
                      {full?.alternate_names && full.alternate_names.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {full.alternate_names.map((n, idx) => (
                            <span key={idx} className="text-[10px] font-mono bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-md">
                              {n}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-mono font-bold tracking-wider text-slate-500 uppercase">About</h4>
                        {about ? (
                          <>
                            <p className="text-slate-700 dark:text-slate-300 font-sans text-xs sm:text-sm leading-relaxed whitespace-pre-line text-justify">
                              {aboutPreview}
                            </p>
                            {about.length > 420 && (
                              <button
                                onClick={() => setShowFullBio((v) => !v)}
                                className="text-[10px] font-bold text-blue-500 dark:text-fuchsia-400 hover:underline cursor-pointer"
                              >
                                {showFullBio ? 'Show less' : 'Read full biography'}
                              </button>
                            )}
                          </>
                        ) : (
                          <p className="text-xs text-slate-400">No biography has been recorded for this person yet.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {tab === 'voices' && (
                    <div className="space-y-4">
                      {!full?.voices || full.voices.length === 0 ? (
                        <div className="text-center py-8 text-slate-450 text-xs">No voice acting roles registered.</div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {full.voices.map((v, idx) => {
                            const cImg = v.character.images?.jpg?.image_url || v.character.images?.webp?.image_url || '';
                            return (
                              <button
                                key={idx}
                                onClick={() => onSelectCharacter(v.character)}
                                className="text-left bg-slate-50 dark:bg-white/5 p-2.5 rounded-xl flex gap-3 border border-slate-200/50 dark:border-white/5 hover:border-blue-400/40 dark:hover:border-fuchsia-500/30 transition-all cursor-pointer group"
                              >
                                <div className="w-10 h-14 rounded overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-950">
                                  <img src={cImg} alt={v.character.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                </div>
                                <div className="min-w-0 flex flex-col justify-center">
                                  <span className="font-bold text-slate-800 dark:text-slate-200 text-xs truncate group-hover:text-blue-500 dark:group-hover:text-fuchsia-400">{v.character.name}</span>
                                  <span className="text-[9px] text-slate-400 font-mono uppercase mt-0.5 truncate">{v.anime.title}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {tab === 'staff' && (
                    <div className="space-y-4">
                      {!full?.anime || full.anime.length === 0 ? (
                        <div className="text-center py-8 text-slate-450 text-xs">No staff production credits registered.</div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {full.anime.map((entry, idx) => {
                            const a = entry.anime;
                            const aImg = a.images?.webp?.image_url || a.images?.jpg?.image_url || '';
                            return (
                              <button
                                key={idx}
                                onClick={() => onSelectAnime(a)}
                                className="text-left bg-slate-50 dark:bg-white/5 rounded-xl overflow-hidden border border-slate-200/50 dark:border-white/5 hover:border-blue-400/40 dark:hover:border-fuchsia-500/30 transition-all cursor-pointer group"
                              >
                                <div className="h-28 w-full bg-slate-100 dark:bg-slate-950">
                                  <img src={aImg} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" referrerPolicy="no-referrer" />
                                </div>
                                <div className="p-2">
                                  <span className="font-bold text-slate-800 dark:text-slate-200 text-[11px] line-clamp-2 group-hover:text-blue-500 dark:group-hover:text-fuchsia-400">{a.title}</span>
                                  <span className="text-[9px] text-slate-400 font-mono uppercase block mt-0.5">{entry.position}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
