import './lib/gsap'; // registers ScrollTrigger + useGSAP once
import { useLenis } from './hooks/useLenis';
import { Hero } from './components/Hero';
import { Reassurance } from './components/Reassurance';
import { Strength } from './components/Strength';
import { FeatureTour } from './components/FeatureTour';
import { Freedom } from './components/Freedom';
import { TwoPaths } from './components/TwoPaths';
import { ClosingCTA } from './components/ClosingCTA';
import { FilmGrain } from './components/FilmGrain';

/**
 * Landing page body only — render your Header above and Footer below.
 * If your app shell already provides <main>, swap this for a <div>.
 */
export default function Index() {
  useLenis();

  return (
    <>
      <main id="main-content" className="relative bg-ink font-sans text-cream">
        <Hero />
        <Reassurance />
        <Strength />
        <FeatureTour />
        <Freedom />
        <TwoPaths />
        <ClosingCTA />
      </main>
      <FilmGrain />
    </>
  );
}
