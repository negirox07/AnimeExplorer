import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Eye, Cookie, Info, X, Check, ExternalLink } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'light' | 'dark';
}

export default function PrivacyPolicyModal({ isOpen, onClose, theme }: PrivacyPolicyModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className={`relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border flex flex-col max-h-[85vh] overflow-hidden ${
              theme === 'light'
                ? 'bg-white border-slate-200 text-slate-800'
                : 'bg-[#0f0f18] border-white/5 text-slate-200'
            }`}
            id="privacy-policy-modal-container"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-250/20 dark:border-white/5 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-500/10 text-blue-500 rounded-xl">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-sans font-black text-sm sm:text-base uppercase tracking-wider">
                    Privacy Policy & Disclosures
                  </h2>
                  <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase mt-0.5">
                    AdSense & Google Publisher Policy Compliant
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'hover:bg-slate-100 text-slate-400 hover:text-slate-700'
                    : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
                aria-label="Close Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto py-5 space-y-6 pr-1 custom-scrollbar text-xs leading-relaxed font-sans">
              
              {/* Mandatory Google Partner Policy Callout */}
              <div className="p-4 bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/15 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-blue-500 font-bold text-xs">
                  <Info className="w-4 h-4" />
                  <span>Google Publisher Policy Disclosure</span>
                </div>
                <p className={`${theme === 'light' ? 'text-slate-600' : 'text-slate-300'}`}>
                  To comply with the Google AdSense and Google Publisher platform requirements, we proudly disclose how data is utilized on this site.
                </p>
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-blue-500 font-bold hover:underline mt-1"
                >
                  <span>Learn how Google uses data when you use partners' sites</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* SECTION 1: Information Collection */}
              <div className="space-y-2">
                <h3 className={`font-bold text-xs uppercase tracking-wide flex items-center gap-2 ${theme === 'light' ? 'text-slate-900' : 'text-slate-100'}`}>
                  <Eye className="w-4 h-4 text-purple-400" />
                  1. Information Collection & Usage
                </h3>
                <p className="text-slate-500 dark:text-slate-400">
                  Anime Explorer is a metadata discovery portal. We do not require account registration or store sensitive personal identifiers. However, we do collect non-personally identifiable information, which may include your IP address, browser type, device information, and interaction logs with the application (such as searched titles or favorites folders).
                </p>
              </div>

              {/* SECTION 2: Cookies & Web Beacons */}
              <div className="space-y-2">
                <h3 className={`font-bold text-xs uppercase tracking-wide flex items-center gap-2 ${theme === 'light' ? 'text-slate-900' : 'text-slate-100'}`}>
                  <Cookie className="w-4 h-4 text-orange-400" />
                  2. Cookies, Web Beacons, and Ad Serving
                </h3>
                <p className="text-slate-500 dark:text-slate-400">
                  We disclose that third parties (including Google through the Google AdSense program) may be placing and reading cookies on your browser, or using web beacons, IP addresses, and device identifiers to collect information in the course of serving advertisements on this website. 
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  These cookies help Google serve relevant interest-based ads based on your previous visits to this site and other sites on the Internet. You can choose to opt out of personalized advertising by visiting Google's{' '}
                  <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline inline-flex items-center gap-0.5">
                    Ads Settings <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  .
                </p>
              </div>

              {/* SECTION 3: COPPA Compliance */}
              <div className="space-y-2">
                <h3 className={`font-bold text-xs uppercase tracking-wide ${theme === 'light' ? 'text-slate-900' : 'text-slate-100'}`}>
                  3. Children's Online Privacy Protection Act (COPPA)
                </h3>
                <p className="text-slate-500 dark:text-slate-400">
                  Anime Explorer is strictly targeted to individuals of appropriate age, and we do not knowingly collect, store, or target personalized advertising to children under the age of 13. All data returned from the metadata feeds is curated and filtered with strict Safe For Work (SFW) restrictions to avoid adult-themed or mature content.
                </p>
              </div>

              {/* SECTION 4: Behavioral Safety */}
              <div className="space-y-2">
                <h3 className={`font-bold text-xs uppercase tracking-wide ${theme === 'light' ? 'text-slate-900' : 'text-slate-100'}`}>
                  4. Behavioral Ad Alignment & Interstitial Rules
                </h3>
                <p className="text-slate-500 dark:text-slate-400">
                  To adhere to Google's Better Ads Standards, we do not employ deceptive overlay triggers, phishing mechanisms, background ad loops, or "dead-end" pages. Advertisements are kept clearly demarcated with "Sponsored Advertisement" headings and never overlap with critical navigational drawers or search input bars.
                </p>
              </div>

              {/* SECTION 5: Contact Information */}
              <div className="space-y-2 border-t border-slate-200/40 dark:border-white/5 pt-4">
                <h3 className={`font-bold text-xs uppercase tracking-wide ${theme === 'light' ? 'text-slate-900' : 'text-slate-100'}`}>
                  5. Contact & Inquiries
                </h3>
                <p className="text-slate-500 dark:text-slate-400">
                  If you have questions regarding this disclosure, our data policies, or want to consult compliance guidelines, please feel free to review our open source repository or contact us via developer logs.
                </p>
              </div>

            </div>

            {/* Footer buttons */}
            <div className="pt-4 border-t border-slate-250/20 dark:border-white/5 flex justify-end shrink-0">
              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-fuchsia-500 hover:from-blue-600 hover:to-fuchsia-600 text-white font-bold text-xs rounded-full transition-all cursor-pointer shadow-md"
              >
                I Understand
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// Cookie Consent Banner Component
interface CookieConsentBannerProps {
  onOpenPrivacy: () => void;
  theme: 'light' | 'dark';
}

export function CookieConsentBanner({ onOpenPrivacy, theme }: CookieConsentBannerProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show banner if consent has not been recorded
    const consent = localStorage.getItem('anime_cookie_consent_v1');
    if (!consent) {
      // Small delay for clean entrance animation
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('anime_cookie_consent_v1', 'accepted');
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('anime_cookie_consent_v1', 'declined');
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 15 }}
          className="fixed bottom-0 left-0 right-0 z-40 p-4 sm:p-6"
          id="cookie-consent-banner-wrapper"
        >
          <div className={`max-w-6xl mx-auto rounded-3xl p-5 sm:p-6 shadow-[0_15px_45px_rgba(0,0,0,0.35)] border flex flex-col md:flex-row items-center justify-between gap-5 backdrop-blur-xl ${
            theme === 'light'
              ? 'bg-white/95 border-slate-200 text-slate-800'
              : 'bg-[#0b0b14]/95 border-white/5 text-slate-200'
          }`}>
            <div className="flex items-start gap-3.5 max-w-3xl text-xs">
              <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl shrink-0 mt-0.5">
                <Cookie className="w-5 h-5 animate-bounce" style={{ animationDuration: '3s' }} />
              </div>
              <div className="space-y-1">
                <h4 className="font-sans font-black tracking-wide uppercase text-[11px] sm:text-xs">
                  Cookie Consent & Privacy Disclosures
                </h4>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-[11px] sm:text-xs">
                  We use cookies and third-party technologies (including Google AdSense) to serve personalized advertisements, analyze site traffic, and support local cache states. By using our site, you agree to our reading and placing of cookies. Please review our{' '}
                  <button 
                    onClick={onOpenPrivacy}
                    className="text-blue-500 font-bold hover:underline inline cursor-pointer"
                  >
                    Privacy Disclosures
                  </button>{' '}
                  and read the mandatory partner terms at{' '}
                  <a 
                    href="https://policies.google.com/technologies/partner-sites" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-blue-500 font-bold hover:underline inline-flex items-center gap-0.5"
                  >
                    How Google uses data <ExternalLink className="w-2.5 h-2.5" />
                  </a>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
              <button
                onClick={handleDecline}
                className={`px-4.5 py-2.5 rounded-full font-bold text-xs transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300'
                }`}
              >
                Decline Optional
              </button>
              <button
                onClick={handleAccept}
                className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-fuchsia-500 hover:from-blue-600 hover:to-fuchsia-600 text-white font-bold text-xs rounded-full flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                <Check className="w-4 h-4" />
                <span>Accept Cookies</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
