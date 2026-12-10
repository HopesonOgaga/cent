import { useId, type ReactNode, type Ref, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { useShakeOnError } from '../../hooks/useShakeOnError';

const BOX =
  'relative rounded-xl border-2 bg-white transition-[border-color,box-shadow] duration-200 focus-within:border-accent focus-within:shadow-[0_0_0_4px_rgb(31_21_12/0.15)]';
const boxState = (error?: string): string => (error ? 'border-danger' : 'border-line hover:border-subtle/60');

function ErrorText({ id, error }: { id: string; error?: string }) {
  return (
    <p id={id} data-error aria-live="polite" className="mt-2 text-lg font-bold text-danger empty:mt-0">
      {error ?? ''}
    </p>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  /** Shown as the first, empty choice. */
  placeholder: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  ref?: Ref<HTMLSelectElement>;
}

/** Native <select> styled to match TextField (label sits in the raised position). */
export function SelectField({ label, error, placeholder, options, id, ref, ...rest }: SelectFieldProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const errorId = `${selectId}-error`;
  const wrap = useShakeOnError<HTMLDivElement>(error);
  return (
    <div ref={wrap}>
      <div data-field className={`${BOX} ${boxState(error)}`}>
        <label
          htmlFor={selectId}
          className="pointer-events-none absolute left-4 top-[1.1rem] -translate-y-1/2 text-lg text-subtle"
        >
          {label}
        </label>
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="block h-[4.5rem] w-full cursor-pointer appearance-none rounded-xl bg-transparent px-4 pb-2 pt-7 pr-12 text-xl text-charcoal outline-none"
          {...rest}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 h-6 w-6 -translate-y-1/2 text-charcoal" />
      </div>
      <ErrorText id={errorId} error={error} />
    </div>
  );
}

interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'placeholder'> {
  label: string;
  error?: string;
  /** Marks the field invalid without repeating a message shown elsewhere. */
  invalid?: boolean;
  /** Extra ids for aria-describedby (counter, warnings). */
  describedBy?: string;
  /** Rendered between the box and the error (e.g. a character counter). */
  footer?: ReactNode;
  ref?: Ref<HTMLTextAreaElement>;
}

/** Floating-label textarea, matching TextField. */
export function TextAreaField({ label, error, invalid, describedBy, footer, id, ref, ...rest }: TextAreaFieldProps) {
  const autoId = useId();
  const areaId = id ?? autoId;
  const errorId = `${areaId}-error`;
  const wrap = useShakeOnError<HTMLDivElement>(error);
  const describe = [describedBy, error ? errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <div ref={wrap}>
      <div data-field className={`${BOX} ${boxState(error || (invalid ? ' ' : undefined))}`}>
        <textarea
          ref={ref}
          id={areaId}
          placeholder=" "
          rows={6}
          aria-invalid={error || invalid ? true : undefined}
          aria-describedby={describe}
          className="peer block min-h-48 w-full resize-y rounded-xl bg-transparent px-4 pb-4 pt-10 text-xl leading-relaxed text-charcoal outline-none"
          {...rest}
        />
        <label
          htmlFor={areaId}
          className="pointer-events-none absolute left-4 top-8 -translate-y-1/2 text-xl text-subtle transition-all duration-200 ease-out peer-focus:top-[1.1rem] peer-focus:text-lg peer-focus:text-accent peer-[:not(:placeholder-shown)]:top-[1.1rem] peer-[:not(:placeholder-shown)]:text-lg motion-reduce:transition-none"
        >
          {label}
        </label>
      </div>
      {footer}
      <ErrorText id={errorId} error={error} />
    </div>
  );
}
