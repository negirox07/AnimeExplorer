/**
 * Controls for Google AdSense Auto Ads on this SPA.
 *
 * Auto Ads (enabled in index.html) scan the whole page and can place
 * anchor/vignette ads anywhere, including on screens that have little or
 * no publisher content — the initial loading spinner, a network-error
 * screen, an empty search result, or a full-screen overlay whose sole
 * purpose is navigation/alerts (e.g. the Sitemap index or the Reminders
 * drawer). Google explicitly disallows "Google-served ads on screens
 * without publisher content" (see AdSense Program Policies), so we pause
 * new ad requests whenever the app is showing one of those screens and
 * resume them once real content is back on screen.
 *
 * This uses AdSense's documented pauseAdRequests flag:
 * https://support.google.com/adsense/answer/9261778
 *
 * Note: this only stops *new* ad requests — it can't retract an ad that
 * Google already placed before the pause. Anchor/vignette placements that
 * keep resurfacing on thin screens should also be disabled at the account
 * level (AdSense → Ads → Auto ads → turn off Anchor ads / Vignette ads for
 * this site) since that's the only way to fully guarantee they never
 * overlay a low-content screen in a single-page app like this one.
 */
export function setAdsPaused(paused: boolean) {
  try {
    const w = window as any;
    w.adsbygoogle = w.adsbygoogle || [];
    w.adsbygoogle.pauseAdRequests = paused ? 1 : 0;
  } catch (error) {
    console.warn('Unable to toggle AdSense pauseAdRequests:', error);
  }
}
