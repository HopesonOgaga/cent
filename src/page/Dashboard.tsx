import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { useAuth } from '../hooks/useAuth';

/** Placeholder: replace with the real account area. */
export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.fullName.split(' ')[0] ?? 'there';

  const logOut = async (): Promise<void> => {
    navigate('/', { replace: true });
    await signOut();
  };

  return (
    <>
      <Header />
      <main id="main-content" className="mx-auto min-h-screen max-w-3xl px-6 pb-24 pt-40">
        <h1 className="font-serif text-[clamp(2.5rem,5vw,3.5rem)] font-semibold leading-[1.05]">Hello, {firstName}</h1>
        <p className="mt-4 text-xl text-subtle">Your account is set up. This page is a placeholder for your dashboard.</p>
        <button
          type="button"
          onClick={() => void logOut()}
          className="mt-10 inline-flex min-h-14 items-center justify-center rounded-2xl border-2 border-charcoal px-8 text-lg font-bold transition-transform duration-150 active:scale-[0.98]"
        >
          Log out
        </button>
      </main>
    </>
  );
}
