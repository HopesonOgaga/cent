import { Link, useLocation } from 'react-router-dom';
import { Header } from '../components/Header';

/** Catch-all for nav links whose pages aren't built yet (the TODO routes in data/navigation.ts). */
export default function ComingSoon() {
  const { pathname } = useLocation();
  return (
    <>
      <Header />
      <main id="main-content" className="mx-auto min-h-screen max-w-3xl px-6 pb-24 pt-40">
        <p className="label text-subtle">{pathname}</p>
        <h1 className="mt-4 font-serif text-[clamp(2.5rem,5vw,3.5rem)] font-semibold leading-[1.05]">
          This page is coming soon
        </h1>
        <p className="mt-4 text-xl text-subtle">We're still building it. Everything else works as normal.</p>
        <Link
          to="/"
          className="mt-10 inline-flex min-h-14 items-center justify-center rounded-2xl bg-accent px-8 text-lg font-bold text-white"
        >
          Back to home
        </Link>
      </main>
    </>
  );
}
