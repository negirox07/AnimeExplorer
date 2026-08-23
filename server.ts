import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { CORE_GLOSSARY } from "./glossaryData";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Server-side in-memory cache for all terms (pre-populated with our core glossary)
  const glossaryCache: Record<string, string> = { ...CORE_GLOSSARY };

  // Lazy-initialize Gemini client to avoid crashes if the key is not defined at boot
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient() {
    if (!aiClient) {
      const key = process.env.GEMINI_API_KEY;
      if (!key) {
        throw new Error("GEMINI_API_KEY environment variable is required");
      }
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return aiClient;
  }

  // 1. API route to fetch all pre-defined or cached definitions
  app.get("/api/glossary/all", (req, res) => {
    res.json(glossaryCache);
  });

  // 2. API route to fetch a single term definition (with dynamic Gemini fallback)
  app.get("/api/glossary", async (req, res) => {
    const termQuery = req.query.term;
    if (!termQuery || typeof termQuery !== 'string') {
      return res.status(400).json({ error: "Term parameter is required and must be a string." });
    }

    const term = termQuery.trim().toLowerCase();

    // Check cache first
    if (glossaryCache[term]) {
      return res.json({ term, definition: glossaryCache[term] });
    }

    // Try a fuzzy/substring match or direct lookup
    const foundKey = Object.keys(glossaryCache).find(k => k === term || k.replace(/[-_]/g, ' ') === term);
    if (foundKey) {
      return res.json({ term, definition: glossaryCache[foundKey] });
    }

    // If not found in our pre-defined glossary, use Gemini on-the-fly to get an authoritative definition
    try {
      const client = getGeminiClient();
      const prompt = `Define the anime/manga industry term "${termQuery}". Provide a precise, highly professional, 2-3 sentence, dictionary-style definition. Focus on its industry significance, production context, or cultural meaning. Do not write any preamble, introduction, or markdown styling. Just output the definition text directly.`;
      
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an expert, authoritative anime industry lexicographer. You write precise, highly educational, encyclopedia-quality definitions for anime/manga/production jargon to optimize content quality for readers and search engines.",
          temperature: 0.3,
        }
      });

      const definitionText = response.text ? response.text.trim() : "";
      if (definitionText) {
        // Cache the newly generated term dynamically
        glossaryCache[term] = definitionText;
        return res.json({ term, definition: definitionText });
      } else {
        throw new Error("Gemini returned an empty response");
      }
    } catch (err) {
      console.error(`Failed to dynamically fetch glossary definition for "${termQuery}":`, err);
      // Graceful fallback for offline mode or missing API key
      return res.json({
        term,
        definition: `An industry-standard concept or production practice within the anime and manga medium.`
      });
    }
  });

  // Server-side cache for studio histories to prevent duplicate API costs
  const studioHistoryCache: Record<string, string> = {};

  // API route to generate or fetch studio historical narratives
  app.get("/api/studio/history", async (req, res) => {
    const studioName = req.query.name;
    if (!studioName || typeof studioName !== 'string') {
      return res.status(400).json({ error: "Studio name parameter is required." });
    }

    const key = studioName.trim().toLowerCase();
    if (studioHistoryCache[key]) {
      return res.json({ history: studioHistoryCache[key] });
    }

    try {
      const client = getGeminiClient();
      const prompt = `Write an engaging, highly authoritative, and comprehensive "Studio History" narrative for the anime production studio "${studioName}". 
Structure it into 2 coherent, short paragraphs (totaling around 120-180 words):
1. The first paragraph should highlight their founding era, their signature artistic style (e.g., fluid action, cinematic lighting, 3D compositing, or hand-drawn craftsmanship), and how they established themselves in the anime industry.
2. The second paragraph should focus on their most iconic, representative masterpiece works (e.g., if MAPPA, mention Jujutsu Kaisen, Chainsaw Man, Attack on Titan; if ufotable, mention Demon Slayer, Fate series; if Kyoto Animation, mention Violet Evergarden; etc.) and their lasting cultural legacy.
Ensure the tone is professional, educational, and analytical, perfect for enhancing editorial authority and SEO quality. Do not include headers, bullet points, or markdown. Output the paragraphs as pure text.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an elite, highly knowledgeable anime industry historian and scholar who writes authoritative histories of animation studios to enrich web content for search crawlers and enthusiastic fans.",
          temperature: 0.5,
        }
      });

      const historyText = response.text ? response.text.trim() : "";
      if (historyText) {
        studioHistoryCache[key] = historyText;
        return res.json({ history: historyText });
      } else {
        throw new Error("Empty response from Gemini");
      }
    } catch (err) {
      console.error(`Failed to generate history for studio "${studioName}":`, err);
      // fallback
      return res.json({
        history: `The legendary studio ${studioName} has been a core pillar of the modern anime production pipeline. Known for high-caliber storytelling, exceptional key animation sequences, and visual consistency, they have continuously pushed the boundaries of sequential media. By collaborating with prestigious production committees and utilizing world-class directors, they have adapted prominent manga, light novels, and original works for global fans to enjoy, securing an esteemed place in anime history.`
      });
    }
  });

  // Server-side cache for trope encyclopedia entries
  const tropeCache: Record<string, any> = {};

  // API route to generate or fetch trope encyclopedia-style summaries
  app.get("/api/wiki/trope", async (req, res) => {
    const tropeName = req.query.trope;
    if (!tropeName || typeof tropeName !== 'string') {
      return res.status(400).json({ error: "Trope name parameter is required." });
    }

    const key = tropeName.trim().toLowerCase();
    if (tropeCache[key]) {
      return res.json(tropeCache[key]);
    }

    try {
      const client = getGeminiClient();
      const prompt = `Create an authoritative, scholarly encyclopedia-style entry for the anime/manga trope "${tropeName}".
Return a JSON object with the following exact keys:
- "name": The common name of the trope.
- "definition": A comprehensive 2-sentence definition of the trope.
- "narrativePurpose": A 2-sentence explanation of why writers use this trope and its psychological appeal.
- "evolution": A short paragraph explaining how this trope originated and has evolved in anime history (e.g., from early classics to modern deconstructions).
- "examples": A list of exactly 3 prominent anime series that showcase this trope. Each example must be an object with "title" (the anime title) and "usage" (a brief 1-sentence description of how the trope is expressed in that series).

Ensure the narrative is highly educational, unique, and written in an editorial tone, ideal for AdSense search relevance. Avoid any markdown codeblocks or wrapper formatting around the JSON object. Just return raw valid JSON.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an elite academic anime researcher and cultural theorist specializing in narratology and animation tropes. You write authoritative, SEO-optimized, highly engaging encyclopedia entries.",
          responseMimeType: "application/json",
          temperature: 0.6,
        }
      });

      const responseText = response.text ? response.text.trim() : "";
      if (responseText) {
        const tropeData = JSON.parse(responseText);
        tropeCache[key] = tropeData;
        return res.json(tropeData);
      } else {
        throw new Error("Empty response from Gemini");
      }
    } catch (err) {
      console.error(`Failed to generate entry for trope "${tropeName}":`, err);
      
      // High-quality fallback for offline or missing keys
      const fallbackData = {
        name: tropeName,
        definition: `A classic trope and recurring narrative convention commonly found across various anime genres, contributing to the distinct storytelling vocabulary of Japanese media.`,
        narrativePurpose: `It serves as an established shorthand for character dynamics or plot structure, allowing writers to quickly align expectations and focus on nuanced pacing or twists.`,
        evolution: `Originating in early post-war manga and popularized through 1980s television broadcasts, this narrative device has transitioned from straightforward representation to sophisticated deconstructions and self-aware parody in contemporary late-night late-season anime.`,
        examples: [
          { title: "Neon Genesis Evangelion", usage: "Deconstructs traditional psychological character archetypes and mechanical formulas." },
          { title: "Fullmetal Alchemist: Brotherhood", usage: "Masterfully balances pacing milestones with iconic emotional beats." },
          { title: "My Hero Academia", usage: "Updates and refines typical modern growth-based narrative frameworks for a global audience." }
        ]
      };
      return res.json(fallbackData);
    }
  });

  // Simple in-memory cache for sitemap XML
  let sitemapCache: string | null = null;
  let sitemapCacheTime = 0;
  const CACHE_DURATION = 4 * 60 * 60 * 1000; // 4 hours

  // 8 high-value static articles in EditorialArticles.tsx
  const staticArticles = [
    'evolution-of-shonen',
    'streaming-consolidation-economics',
    'top-10-masterpieces',
    'ai-automation-pipeline',
    'ghibli-environmentalism',
    'webtoon-adaptation-boom',
    'cyberpunk-retrospective',
    'otaku-metadata-jikan'
  ];

  // 13 high-value category pages
  const staticCategories = [
    'season',
    'top',
    'seasons',
    'favorites',
    'reminders',
    'schedule',
    'characters',
    'people',
    'manga',
    'watch',
    'about',
    'articles',
    'wiki'
  ];

  // 8 popular animation studios
  const staticStudios = [
    { id: 569, name: 'MAPPA' },
    { id: 43, name: 'ufotable' },
    { id: 2, name: 'Kyoto Animation' },
    { id: 857, name: 'Wit Studio' },
    { id: 21, name: 'Studio Ghibli' },
    { id: 11, name: 'Madhouse' },
    { id: 4, name: 'Bones' },
    { id: 18, name: 'Toei Animation' }
  ];

  // Dynamic automated /sitemap.xml route
  app.get("/sitemap.xml", async (req, res) => {
    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = req.get('host') || 'anime-explorer.com';
    const baseUrl = `${protocol}://${host}`;

    const now = Date.now();
    if (sitemapCache && (now - sitemapCacheTime < CACHE_DURATION)) {
      res.header('Content-Type', 'application/xml');
      return res.send(sitemapCache);
    }

    try {
      const animeIds = new Set<number>();

      // Fetch currently airing seasons (Jikan API)
      try {
        const seasonRes = await fetch('https://api.jikan.moe/v4/seasons/now?limit=25');
        if (seasonRes.ok) {
          const json = await seasonRes.json();
          if (json && Array.isArray(json.data)) {
            json.data.forEach((item: any) => {
              if (item && item.mal_id) animeIds.add(item.mal_id);
            });
          }
        }
      } catch (err) {
        console.error('Failed to fetch seasonal anime for sitemap', err);
      }

      // Fetch top anime (Jikan API)
      try {
        const topRes = await fetch('https://api.jikan.moe/v4/top/anime?limit=25');
        if (topRes.ok) {
          const json = await topRes.json();
          if (json && Array.isArray(json.data)) {
            json.data.forEach((item: any) => {
              if (item && item.mal_id) animeIds.add(item.mal_id);
            });
          }
        }
      } catch (err) {
        console.error('Failed to fetch top anime for sitemap', err);
      }

      // Build XML sitemap
      let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
      xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

      // 1. Homepage
      xml += `  <url>\n`;
      xml += `    <loc>${baseUrl}/</loc>\n`;
      xml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
      xml += `    <changefreq>daily</changefreq>\n`;
      xml += `    <priority>1.0</priority>\n`;
      xml += `  </url>\n`;

      // 2. High-value Editorial Articles
      staticArticles.forEach((id) => {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/?article=${id}</loc>\n`;
        xml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.9</priority>\n`;
        xml += `  </url>\n`;
      });

      // 3. Category Pages
      staticCategories.forEach((cat) => {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/?category=${cat}</loc>\n`;
        xml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
        xml += `    <changefreq>daily</changefreq>\n`;
        xml += `    <priority>0.8</priority>\n`;
        xml += `  </url>\n`;
      });

      // 4. Studio Profile Pages
      staticStudios.forEach((studio) => {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/?studio=${studio.id}</loc>\n`;
        xml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.7</priority>\n`;
        xml += `  </url>\n`;
      });

      // 5. Dynamic Trending Anime Deep-links
      animeIds.forEach((id) => {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/?anime=${id}</loc>\n`;
        xml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.8</priority>\n`;
        xml += `  </url>\n`;
      });

      xml += `</urlset>`;

      sitemapCache = xml;
      sitemapCacheTime = now;

      res.header('Content-Type', 'application/xml');
      res.send(xml);
    } catch (err) {
      console.error('Error generating sitemap', err);
      res.status(500).send('Error generating sitemap');
    }
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
