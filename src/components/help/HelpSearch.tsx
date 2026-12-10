import { useId, type FormEvent } from 'react';
import { ArrowDown, Search, X } from 'lucide-react';

interface HelpSearchProps {
  value: string;
  onChange: (value: string) => void;
  /** "Search" button / Enter: jump to the answers. */
  onSubmit: () => void;
  /** The (debounced) query the results are for. */
  activeQuery: string;
  resultCount: number;
  onAskDirectly: () => void;
}

export function HelpSearch({ value, onChange, onSubmit, activeQuery, resultCount, onAskDirectly }: HelpSearchProps) {
  const inputId = useId();
  const statusId = `${inputId}-status`;
  const query = activeQuery.trim();

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form role="search" onSubmit={submit} data-hero-fade>
      <label htmlFor={inputId} className="mb-3 block text-lg font-bold text-charcoal">
        Search our answers
      </label>
      <p className="-mt-1 mb-3 text-lg text-subtle sm:hidden">For example: 'how do I buy Bitcoin' or 'where is my transfer'</p>
      <div className="relative flex items-center rounded-2xl border-2 border-line bg-white shadow-[0_16px_40px_-24px_rgb(17_17_17/0.35)] transition-[border-color,box-shadow] duration-200 focus-within:border-accent focus-within:shadow-[0_0_0_4px_rgb(31_21_12/0.15)]">
        <Search aria-hidden="true" className="pointer-events-none absolute left-5 h-6 w-6 text-charcoal" />
        <input
          id={inputId}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Try 'how do I buy Bitcoin' or 'where is my transfer'"
          aria-describedby={statusId}
          autoComplete="off"
          enterKeyHint="search"
          className="min-h-16 w-full min-w-0 rounded-2xl bg-transparent py-4 pl-14 pr-2 text-xl text-charcoal outline-none placeholder:text-subtle [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-charcoal hover:bg-milk"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        )}
        <button
          type="submit"
          className="m-1.5 hidden min-h-13 shrink-0 items-center rounded-xl bg-accent px-6 text-lg font-bold text-white transition-[background-color,transform] duration-200 hover:bg-accent/90 active:scale-[0.98] sm:inline-flex"
        >
          Search
        </button>
      </div>
      <button
        type="submit"
        className="mt-3 inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-accent px-6 text-lg font-bold text-white sm:hidden"
      >
        Search
      </button>

      <div id={statusId} aria-live="polite" className="mt-4 min-h-12 text-lg">
        {query &&
          (resultCount > 0 ? (
            <p className="text-charcoal">
              Showing <strong>{resultCount}</strong> {resultCount === 1 ? 'answer' : 'answers'} for{' '}
              <strong className="break-words">'{query}'</strong>
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="text-charcoal">
                <strong>No answers found</strong> — ask us directly below.
              </p>
              <button
                type="button"
                onClick={onAskDirectly}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-charcoal px-5 font-bold text-charcoal hover:bg-white"
              >
                Ask us directly
                <ArrowDown aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
          ))}
      </div>
    </form>
  );
}
