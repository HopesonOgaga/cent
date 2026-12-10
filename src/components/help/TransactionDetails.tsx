import { useId, useState } from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { CircleQuestionMark } from 'lucide-react';
import { ASSETS, NETWORKS } from '../../data/faq';
import type { SupportFormValues } from '../../lib/supportSchema';
import { TextField } from '../auth/TextField';
import { Collapsible } from './Collapsible';
import { SelectField } from './Fields';

interface TransactionDetailsProps {
  open: boolean;
  register: UseFormRegister<SupportFormValues>;
  errors: FieldErrors<SupportFormValues>;
}

const toOptions = (list: readonly string[]) => list.map((v) => ({ value: v, label: v }));

/** Optional details for payment / transfer questions. Slides open for those topics. */
export function TransactionDetails({ open, register, errors }: TransactionDetailsProps) {
  const [showHashHelp, setShowHashHelp] = useState(false);
  const hashHelpId = useId();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <Collapsible open={open}>
      <fieldset className="rounded-2xl border-2 border-line bg-white/70 p-5 md:p-6">
        <legend className="px-2 text-xl font-bold text-charcoal">Transaction details (optional)</legend>
        <p className="text-lg text-subtle">If your question is about a payment or transfer, these help us find it faster.</p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <SelectField label="Crypto" placeholder="Choose one" options={toOptions(ASSETS)} {...register('asset')} />
          <SelectField label="Network" placeholder="Choose one" options={toOptions(NETWORKS)} {...register('network')} />
          <TextField
            label="Amount"
            inputMode="decimal"
            autoComplete="off"
            error={errors.amount?.message}
            {...register('amount')}
          />
          <TextField
            label="Date of transaction"
            type="date"
            raised
            max={today}
            error={errors.txDate?.message}
            {...register('txDate')}
          />
        </div>

        <div className="mt-5">
          <TextField
            label="Transaction ID (also called a hash)"
            autoComplete="off"
            spellCheck={false}
            error={errors.txHash?.message}
            {...register('txHash')}
          />
          <button
            type="button"
            aria-expanded={showHashHelp}
            aria-controls={hashHelpId}
            onClick={() => setShowHashHelp((s) => !s)}
            className="mt-2 inline-flex min-h-12 items-center gap-2 text-lg font-bold text-charcoal underline decoration-2 underline-offset-4"
          >
            <CircleQuestionMark aria-hidden="true" className="h-5 w-5" />
            Where do I find this?
          </button>
          <Collapsible open={showHashHelp} id={hashHelpId}>
            <p className="mt-2 rounded-xl bg-milk p-4 text-lg leading-relaxed text-charcoal">
              In the app, open <strong>Activity</strong>, tap the transfer, then tap <strong>Transaction ID</strong> to copy it.
              It is a long line of letters and numbers, like <span className="break-all font-mono">0x5c50…e9a1</span>. It is safe
              to share — it is <em>not</em> your password or recovery phrase.
            </p>
          </Collapsible>
        </div>
      </fieldset>
    </Collapsible>
  );
}
