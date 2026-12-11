import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SwapCard } from '../components/swap/SwapCard';
import { SwapFaq } from '../components/swap/SwapFaq';

/** /swap: the demo swap widget with live rates, then the swap FAQ. */
export default function Exchange() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="bg-white outline-none">
        <div className="px-4 pb-8 pt-32 md:pt-40">
          <SwapCard />
        </div>
        <SwapFaq />
      </main>
      <Footer />
    </>
  );
}
