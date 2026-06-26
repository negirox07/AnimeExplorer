import React from 'react';
import { motion } from 'motion/react';
import { 
  Mail, 
  Github, 
  Code, 
  Box, 
  ExternalLink, 
  Globe, 
  User, 
  Cpu, 
  Layers, 
  Sparkles 
} from 'lucide-react';

interface AboutUsProps {
  theme: 'light' | 'dark';
}

export default function AboutUs({ theme }: AboutUsProps) {
  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  const projects = [
    {
      name: 'MyToolHub',
      url: 'https://mytoolhub.vercel.app',
      desc: 'All-in-one productivity suite and designer utilities for modern developers.',
      tech: ['React', 'Tailwind', 'NextJS'],
    },
    {
      name: 'Algo-Viz-Nu',
      url: 'https://algo-viz-nu.vercel.app',
      desc: 'High-performance interactive visualizer for fundamental computer science algorithms.',
      tech: ['D3.js', 'Algorithms', 'TypeScript'],
    },
    {
      name: 'Neon-IME',
      url: 'https://neon-ime.vercel.app',
      desc: 'Sleek, atmospheric input method simulator and real-time layout editor.',
      tech: ['Web Audio', 'Canvas', 'Neon Theme'],
    },
    {
      name: 'Atmosphere-IQ',
      url: 'https://atmosphere-iq.vercel.app',
      desc: 'Air quality forecasting, telemetry tracker, and climate analyzer dashboard.',
      tech: ['Visualizations', 'Maps API', 'Analytics'],
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 max-w-4xl mx-auto py-4"
      id="about-us-container"
    >
      {/* Hero Welcome Header Card */}
      <motion.div
        variants={itemVariants}
        className={`relative overflow-hidden p-8 sm:p-10 rounded-3xl border transition-all duration-300 ${
          theme === 'light'
            ? 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
            : 'bg-[#0d0d16]/75 border-white/5 shadow-2xl shadow-blue-950/20 backdrop-blur-xl'
        }`}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="bg-gradient-to-tr from-blue-600 to-fuchsia-500 p-4 rounded-2xl shadow-lg shadow-blue-500/20 flex items-center justify-center shrink-0">
            <User className="w-8 h-8 text-white" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-purple-500 dark:text-purple-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Creative Developer Showcase
            </span>
            <h2 className={`font-sans font-black text-2xl sm:text-3xl tracking-tight leading-tight ${
              theme === 'light' ? 'text-slate-850' : 'text-slate-100'
            }`}>
              Connect with Us
            </h2>
            <p className={`text-xs sm:text-sm leading-relaxed max-w-2xl ${
              theme === 'light' ? 'text-slate-500' : 'text-slate-400'
            }`}>
              Welcome to Anime Explorer! We build highly engaging, visually stunning, 3D interactive applications using cutting-edge technologies. Let's build something remarkable together.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Grid of Contacts and NuGet Packages */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact info list */}
        <motion.div
          variants={itemVariants}
          className={`p-6 sm:p-8 rounded-3xl border transition-all duration-300 ${
            theme === 'light'
              ? 'bg-white border-slate-200 shadow-lg'
              : 'bg-[#0d0d16]/75 border-white/5 backdrop-blur-xl shadow-xl'
          }`}
        >
          <h3 className={`font-sans font-extrabold text-lg mb-6 flex items-center gap-2 ${
            theme === 'light' ? 'text-slate-800' : 'text-slate-200'
          }`}>
            <Layers className="w-5 h-5 text-blue-500" /> Professional Channels
          </h3>
          
          <div className="space-y-4">
            {/* Email */}
            <a 
              href="mailto:mukeshsingh.negi07@gmail.com"
              className={`flex items-center gap-4 p-3.5 rounded-2xl border transition-all hover:translate-x-1 ${
                theme === 'light'
                  ? 'border-slate-100 hover:border-blue-200 bg-slate-50/50 hover:bg-blue-50/20 text-slate-700'
                  : 'border-white/5 hover:border-blue-500/30 bg-white/2 hover:bg-blue-500/5 text-slate-300'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                <Mail className="w-4.5 h-4.5" />
              </div>
              <div className="truncate">
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Email Address</p>
                <p className="text-xs font-semibold font-mono text-blue-500 dark:text-blue-400 truncate">mukeshsingh.negi07@gmail.com</p>
              </div>
            </a>

            {/* GitHub */}
            <a 
              href="https://github.com/negirox"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-4 p-3.5 rounded-2xl border transition-all hover:translate-x-1 ${
                theme === 'light'
                  ? 'border-slate-100 hover:border-fuchsia-200 bg-slate-50/50 hover:bg-fuchsia-50/20 text-slate-700'
                  : 'border-white/5 hover:border-fuchsia-500/30 bg-white/2 hover:bg-fuchsia-500/5 text-slate-300'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-fuchsia-500/10 text-fuchsia-500 flex items-center justify-center shrink-0">
                <Github className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">GitHub Profile</p>
                <p className="text-xs font-semibold font-mono text-fuchsia-500 dark:text-fuchsia-400 flex items-center gap-1">
                  github.com/negirox <ExternalLink className="w-3 h-3 shrink-0" />
                </p>
              </div>
            </a>

            {/* StackOverflow */}
            <a 
              href="https://stackoverflow.com/users/story/negirox"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-4 p-3.5 rounded-2xl border transition-all hover:translate-x-1 ${
                theme === 'light'
                  ? 'border-slate-100 hover:border-amber-200 bg-slate-50/50 hover:bg-amber-50/20 text-slate-700'
                  : 'border-white/5 hover:border-amber-500/30 bg-white/2 hover:bg-amber-500/5 text-slate-300'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                <Code className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Stack Overflow</p>
                <p className="text-xs font-semibold font-mono text-amber-500 dark:text-amber-400 flex items-center gap-1">
                  Negi-Rox <ExternalLink className="w-3 h-3 shrink-0" />
                </p>
              </div>
            </a>
          </div>
        </motion.div>

        {/* NuGet Showcase */}
        <motion.div
          variants={itemVariants}
          className={`p-6 sm:p-8 rounded-3xl border transition-all duration-300 flex flex-col justify-between ${
            theme === 'light'
              ? 'bg-white border-slate-200 shadow-lg'
              : 'bg-[#0d0d16]/75 border-white/5 backdrop-blur-xl shadow-xl'
          }`}
        >
          <div>
            <h3 className={`font-sans font-extrabold text-lg mb-4 flex items-center gap-2 ${
              theme === 'light' ? 'text-slate-800' : 'text-slate-200'
            }`}>
              <Box className="w-5 h-5 text-emerald-500" /> NuGet Package
            </h3>

            <p className={`text-xs leading-relaxed mb-6 ${
              theme === 'light' ? 'text-slate-500' : 'text-slate-400'
            }`}>
              Check out our official, highly optimized open-source library package published on NuGet for advanced spreadsheet and data manipulation extensions.
            </p>

            <div className={`p-4 rounded-2xl border font-mono ${
              theme === 'light' 
                ? 'bg-slate-50 border-slate-200 text-slate-700' 
                : 'bg-white/2 border-white/5 text-slate-300'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-500">Active Package</span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-bold">Stable</span>
              </div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">XLExtension</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Advanced fluent spreadsheet extension library.</p>
            </div>
          </div>

          <div className="pt-6">
            <a 
              href="https://www.nuget.org/packages/XLExtension"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>View on NuGet.org</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </motion.div>
      </div>

      {/* Explore More Projects Section */}
      <motion.div
        variants={itemVariants}
        className={`p-6 sm:p-8 rounded-3xl border transition-all duration-300 ${
          theme === 'light'
            ? 'bg-white border-slate-200 shadow-lg'
            : 'bg-[#0d0d16]/75 border-white/5 backdrop-blur-xl shadow-xl'
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className={`font-sans font-extrabold text-lg flex items-center gap-2 ${
            theme === 'light' ? 'text-slate-800' : 'text-slate-200'
          }`}>
            <Cpu className="w-5 h-5 text-indigo-500" /> Explore More Projects
          </h3>
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest hidden sm:inline-block">
            Vercel Network
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {projects.map((proj) => (
            <a 
              key={proj.name}
              href={proj.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`p-5 rounded-2xl border transition-all hover:scale-[1.01] hover:border-purple-500/30 flex flex-col justify-between group h-full ${
                theme === 'light'
                  ? 'border-slate-100 hover:bg-slate-50/50 text-slate-800'
                  : 'border-white/5 hover:bg-white/3 text-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold tracking-tight text-slate-800 dark:text-slate-100 group-hover:text-purple-400 transition-colors flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-purple-400" />
                    {proj.name}
                  </span>
                  <ExternalLink className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                  {proj.desc}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-white/5">
                {proj.tech.map((t) => (
                  <span 
                    key={t}
                    className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </a>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
