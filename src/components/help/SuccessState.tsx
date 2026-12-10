import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { brand } from '../../content';
import type { CallTime, ContactMethod } from '../../services/support';
import { SuccessCheck } from '../auth/SuccessCheck';

interface SuccessStateProps {
  firstName: string;
  reference: string;
  email: string;
  contactMethod: ContactMethod;
  callTime?: CallTime;
  onAskAnother: () => void;
}

export function SuccessState({ firstName, reference, email, contactMethod, callTime, onAskAnother }: SuccessStateProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus here so screen readers announce the result.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const reply =
    contactMethod === 'phone'
      ? `We'll call you${callTime ? ` in the ${callTime}` : ''} within 1 business day.`
      : `We'll email you at ${email} within 1 business day.`;

  return (
    <div className="text-center">
      <div className="flex justify-center">
        <SuccessCheck />
      </div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-6 font-serif text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-tight text-charcoal outline-none"
      >
        Thank you, {firstName}. We've got your question.
      </h2>
      <p className="mt-5 text-xl text-charcoal">
        Your reference number is
        <span className="mx-auto mt-3 block w-fit rounded-xl border-2 border-line bg-white px-5 py-2 font-mono text-[1.75rem] tracking-wider">
          {reference}
        </span>
      </p>
      <p className="mt-5 text-xl leading-relaxed text-charcoal">{reply}</p>

      <div className="mx-auto mt-8 flex max-w-xl gap-3 rounded-2xl bg-white p-5 text-left text-lg leading-relaxed text-charcoal">
        <ShieldCheck aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-success" strokeWidth={1.8} />
        <p>
          We'll only contact you from <strong>@{brand.officialDomain}</strong> or our official number,{' '}
          <strong className="whitespace-nowrap">{brand.supportPhoneDisplay}</strong>. We will never ask for your recovery
          phrase or password.
        </p>
      </div>

      <div className="mx-auto mt-8 grid max-w-xl gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={onAskAnother}
          className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-accent px-6 text-lg font-bold text-white transition-[background-color,transform] duration-200 hover:bg-accent/90 active:scale-[0.98]"
        >
          Ask another question
        </button>
        <Link
          to="/"
          className="inline-flex min-h-14 items-center justify-center rounded-2xl border-2 border-charcoal bg-white px-6 text-lg font-bold text-charcoal transition-colors duration-200 hover:bg-charcoal hover:text-white"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
