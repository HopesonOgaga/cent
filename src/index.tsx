import { lazy, Suspense, useEffect, useState } from 'react';
import './lib/gsap'; // registers ScrollTrigger + useGSAP once
import { useLenis } from './hooks/useLenis';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PriceTicker } from './components/PriceTicker';
import { Reassurance } from './components/Reassurance';
import { Strength } from './components/Strength';
import { FeatureTour } from './components/FeatureTour';
import { Freedom } from './components/Freedom';
import { TwoPaths } from './components/TwoPaths';
import { Faq } from './components/Faq';
import { ClosingCTA } from './components/ClosingCTA';
import { Footer } from './components/Footer';

// three.js is heavy: load the star field in its own chunk, after first paint.
const StarField = lazy(() => import('./components/StarField'));

function useAfterFirstPaint(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => setReady(true));
    return () => cancel(id);
  }, []);
  return ready;
}

export default function Index() {
  useLenis();
  const showStars = useAfterFirstPaint();

  return (
    <div id="top" tabIndex={-1} className="relative text-ink outline-none">
      {showStars && (
        <Suspense fallback={null}>
          <StarField />
        </Suspense>
      )}

      <Header />

      <main id="main-content" className="relative z-10">
        <Hero />
        <PriceTicker />
        <Reassurance />
        <Strength />
        <FeatureTour />
        <Freedom />
        <TwoPaths />
        <Faq />
        <ClosingCTA />
      </main>

      <Footer />
    </div>
  );
}
