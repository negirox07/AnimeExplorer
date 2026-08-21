import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface AdSenseBannerProps {
  adSlot: string;
  className?: string;
  style?: React.CSSProperties;
  format?: string;
  responsive?: string;
}

export const AdSenseBanner: React.FC<AdSenseBannerProps> = ({
  adSlot,
  className = '',
  style = { display: 'block', minHeight: '90px' },
  format = 'auto',
  responsive = 'true',
}) => {
  const [isAdBlocked, setIsAdBlocked] = useState(false);

  // A real AdSense ad slot ID is a numeric string (e.g. "1234567890"), created
  // for this ad unit in the AdSense dashboard. Placeholder/descriptive slot
  // names (e.g. "top-dashboard-banner") are not valid and Google will refuse
  // to fill them, so we only attempt the ad request for a real numeric slot.
  const hasValidSlot = /^\d+$/.test(adSlot);

  useEffect(() => {
    if (!hasValidSlot) {
      // No real slot configured yet — skip the ad request. Page-level Auto
      // Ads (enabled in index.html) still serves ads elsewhere on the page.
      return;
    }

    // Check if adsbygoogle script loaded or is blocked
    const adsScript = document.querySelector('script[src*="adsbygoogle"]');
    if (!adsScript) {
      setIsAdBlocked(true);
    }

    try {
      // Safely request ad initialization from Google
      const adsbygoogle = (window as any).adsbygoogle || [];
      adsbygoogle.push({});
    } catch (error) {
      console.warn('AdSense initialization was blocked or script is missing:', error);
      setIsAdBlocked(true);
    }
  }, [adSlot, hasValidSlot]);

  if (!hasValidSlot) {
    return null;
  }

  return (
    <div 
      className={`w-full flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300/20 bg-slate-100/30 dark:bg-slate-900/40 p-4 transition-all duration-300 ${className}`}
      id={`adsense-banner-container-${adSlot}`}
    >
      <div className="flex items-center gap-1.5 text-[9px] uppercase font-mono tracking-widest text-slate-400 dark:text-slate-500 mb-3 select-none">
        <Sparkles className="w-3 h-3 text-purple-400" />
        Sponsored Advertisement
      </div>

      {/* Actual AdSense Slot */}
      <div className="w-full flex justify-center items-center min-h-[90px] relative">
        <ins
          className="adsbygoogle"
          style={style}
          data-ad-client="ca-pub-9187440931404634"
          data-ad-slot={adSlot}
          data-ad-format={format}
          data-full-width-responsive={responsive}
        />

        {/* Development & Mock Placeholder Visualizer */}
        <div 
          className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-r from-blue-500/5 to-purple-500/5 hover:from-blue-500/10 hover:to-purple-500/10 transition-colors rounded-xl p-4 text-center cursor-default border border-slate-300/10 pointer-events-none"
          id={`adsense-mock-placeholder-${adSlot}`}
        >
          <p className="text-xs font-sans font-bold text-slate-700 dark:text-slate-300">
            Google AdSense Banner Space
          </p>
          <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1">
            Publisher ID: <span className="text-purple-400 font-semibold">ca-pub-9187440931404634</span> • Slot: <span className="text-blue-400">{adSlot}</span>
          </p>
          <p className="text-[9px] font-sans text-slate-400 mt-2 italic max-w-md">
            (The ad unit will render here in production mode once approved. Click/auto-ads are loaded via headers.)
          </p>
        </div>
      </div>
    </div>
  );
};
