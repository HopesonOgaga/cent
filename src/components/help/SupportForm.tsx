import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ImagePlus, Mail, Phone, RotateCcw, ShieldX, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { TRANSACTION_TOPICS, topicOptions } from '../../data/faq';
import {
  CALL_TIMES,
  QUESTION_MAX,
  SECRET_WARNING,
  containsSecret,
  supportDefaults,
  supportSchema,
  toSupportRequest,
  type SupportFormValues,
} from '../../lib/supportSchema';
import { supportService, type CallTime, type ContactMethod } from '../../services/support';
import { scrollToSection } from '../../lib/helpScroll';
import { TextField } from '../auth/TextField';
import { Checkbox } from '../auth/FormBits';
import { SubmitButton } from '../auth/SubmitButton';
import { Collapsible } from './Collapsible';
import { SelectField, TextAreaField } from './Fields';
import { TransactionDetails } from './TransactionDetails';
import { SuccessState } from './SuccessState';

type Status =
  | { kind: 'idle' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; reference: string; firstName: string; email: string; contactMethod: ContactMethod; callTime?: CallTime };

const RADIO_CARD =
  'flex min-h-20 cursor-pointer items-center gap-4 rounded-2xl border-2 border-line bg-white px-5 py-4 text-xl font-bold text-charcoal transition-[border-color,background-color,box-shadow] duration-200 hover:border-subtle/60 has-[:checked]:border-accent has-[:checked]:shadow-[0_0_0_4px_rgb(31_21_12/0.12)] has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent';
const RADIO_INPUT = 'h-6 w-6 shrink-0 cursor-pointer accent-accent focus-visible:outline-none';

export function SupportForm() {
  const { user } = useAuth();
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [preview, setPreview] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const ids = useId();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SupportFormValues>({
    resolver: zodResolver(supportSchema),
    defaultValues: supportDefaults,
  });

  const topic = useWatch({ control, name: 'topic' });
  const contactMethod = useWatch({ control, name: 'contactMethod' });
  const question = useWatch({ control, name: 'question' });
  const attachment = useWatch({ control, name: 'attachment' });

  const hasSecret = containsSecret(question);
  const isPhone = contactMethod === 'phone';
  const questionError = errors.question?.message;

  // Logged in? Fill in what we already know (without overwriting typing).
  useEffect(() => {
    if (!user) return;
    if (!getValues('fullName')) setValue('fullName', user.fullName);
    if (!getValues('email')) setValue('email', user.email);
    if (!getValues('phone') && user.phone) setValue('phone', user.phone);
  }, [user, getValues, setValue]);

  // Free the preview image when leaving the page.
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  const setPreviewUrl = (url: string | null): void => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = url;
    setPreview(url);
  };

  const onFile = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = ''; // so choosing the same file again still works
    if (!file) return;
    setValue('attachment', file, { shouldValidate: true });
    setPreviewUrl(file.type.startsWith('image/') ? URL.createObjectURL(file) : null);
  };

  const removeFile = (): void => {
    setValue('attachment', null, { shouldValidate: true });
    setPreviewUrl(null);
    fileInputRef.current?.focus();
  };

  const send = async (values: SupportFormValues): Promise<void> => {
    setStatus({ kind: 'idle' });
    const input = toSupportRequest(values, user?.id);
    const { data, error } = await supportService.submitQuestion(input);
    if (error || !data) {
      // Keep every answer; show a friendly message with a retry.
      setStatus({ kind: 'error', message: error?.message ?? 'Something went wrong. Please try again.' });
      window.setTimeout(() => alertRef.current?.focus(), 30);
      return;
    }
    setStatus({
      kind: 'done',
      reference: data.reference,
      firstName: values.fullName.trim().split(/\s+/)[0] ?? values.fullName,
      email: values.email,
      contactMethod: input.contactMethod,
      callTime: input.callTime,
    });
    scrollToSection('ask', null);
  };

  const askAnother = (): void => {
    const { fullName, email, phone } = getValues();
    reset({ ...supportDefaults, fullName, email, phone });
    setPreviewUrl(null);
    setStatus({ kind: 'idle' });
    scrollToSection('ask', 'support-topic');
  };

  const submit = (event?: FormEvent<HTMLFormElement>): Promise<void> => handleSubmit(send)(event);

  return (
    <section id="ask" aria-labelledby="ask-title" className="scroll-mt-28 px-6 pb-24 outline-none md:pb-32">
      <div className="mx-auto max-w-3xl rounded-[2rem] bg-milk p-6 shadow-[0_30px_70px_-40px_rgb(17_17_17/0.45)] sm:p-10 md:p-14">
        {status.kind === 'done' ? (
          <SuccessState
            firstName={status.firstName}
            reference={status.reference}
            email={status.email}
            contactMethod={status.contactMethod}
            callTime={status.callTime}
            onAskAnother={askAnother}
          />
        ) : (
          <>
            <h2 id="ask-title" className="font-serif text-[clamp(2.25rem,4.5vw,3.25rem)] font-semibold leading-tight text-charcoal">
              Ask us anything
            </h2>
            <p className="mt-3 text-xl text-subtle">No question is too small — especially about crypto.</p>
            <p className="mt-2 text-lg text-subtle">Fields marked optional can be left empty.</p>

            {status.kind === 'error' && (
              <div
                ref={alertRef}
                tabIndex={-1}
                role="alert"
                className="mt-8 flex flex-col gap-4 rounded-2xl border-2 border-danger/40 bg-white p-5 outline-none sm:flex-row sm:items-center"
              >
                <AlertCircle aria-hidden="true" className="h-7 w-7 shrink-0 text-danger" strokeWidth={1.8} />
                <p className="flex-1 text-lg font-bold text-danger">{status.message}</p>
                <button
                  type="button"
                  onClick={() => void submit()}
                  className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-charcoal px-5 text-lg font-bold text-charcoal hover:bg-milk"
                >
                  <RotateCcw aria-hidden="true" className="h-5 w-5" />
                  Try again
                </button>
              </div>
            )}

            <form onSubmit={submit} noValidate className="mt-10 grid gap-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <TextField label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
                <TextField
                  label="Email address"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  hint="The one on your account, if you have one."
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>

              <TextField
                label={isPhone ? 'Phone number' : 'Phone number (optional)'}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                hint={isPhone ? "We'll call you on this number." : 'Needed only if you would like a phone call.'}
                error={errors.phone?.message}
                {...register('phone')}
              />

              <SelectField
                id="support-topic"
                label="Topic"
                placeholder="Choose the closest topic"
                options={topicOptions.map((t) => ({ value: t.id, label: t.title }))}
                error={errors.topic?.message}
                {...register('topic')}
              />

              <TransactionDetails open={TRANSACTION_TOPICS.includes(topic)} register={register} errors={errors} />

              <TextAreaField
                label="Your question"
                invalid={hasSecret}
                error={questionError === SECRET_WARNING ? undefined : questionError}
                describedBy={`${ids}-count${hasSecret ? ` ${ids}-secret` : ''}`}
                footer={
                  <>
                    <p
                      id={`${ids}-count`}
                      className={`mt-2 text-right text-lg ${question.length > QUESTION_MAX ? 'font-bold text-danger' : 'text-subtle'}`}
                    >
                      {question.length} / {QUESTION_MAX} characters
                    </p>
                    <div aria-live="assertive">
                      {hasSecret && (
                        <div
                          id={`${ids}-secret`}
                          className="mt-3 flex gap-3 rounded-2xl border-2 border-danger/50 bg-white p-4 text-lg text-charcoal"
                        >
                          <ShieldX aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-danger" strokeWidth={1.8} />
                          <p>
                            <strong className="text-danger">{SECRET_WARNING}</strong> Please remove it before sending. If you
                            think someone has seen it, call us now on the number above.
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                }
                {...register('question')}
              />

              <fieldset>
                <legend className="mb-3 text-xl font-bold text-charcoal">How should we reply?</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className={RADIO_CARD}>
                    <input type="radio" value="email" className={RADIO_INPUT} {...register('contactMethod')} />
                    <Mail aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
                    Email
                  </label>
                  <label className={RADIO_CARD}>
                    <input type="radio" value="phone" className={RADIO_INPUT} {...register('contactMethod')} />
                    <Phone aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
                    Phone call
                  </label>
                </div>
              </fieldset>

              <Collapsible open={isPhone}>
                <fieldset aria-describedby={errors.callTime ? `${ids}-calltime-error` : undefined}>
                  <legend className="mb-3 text-xl font-bold text-charcoal">Best time to call</legend>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {CALL_TIMES.map((t) => (
                      <label key={t.id} className={`${RADIO_CARD} min-h-16 text-lg`}>
                        <input type="radio" value={t.id} className={RADIO_INPUT} {...register('callTime')} />
                        <span>
                          {t.label}
                          <span className="block text-lg font-normal text-subtle">{t.hint}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  <p id={`${ids}-calltime-error`} aria-live="polite" className="mt-2 text-lg font-bold text-danger empty:mt-0">
                    {errors.callTime?.message ?? ''}
                  </p>
                </fieldset>
              </Collapsible>

              {/* Screenshot */}
              <div>
                <p id={`${ids}-shot`} className="text-xl font-bold text-charcoal">
                  Screenshot (optional)
                </p>
                <p className="mt-1 text-lg text-subtle">One picture, up to 5MB. Never include your recovery phrase or password.</p>
                {attachment ? (
                  <div className="mt-3 flex items-center gap-4 rounded-2xl border-2 border-line bg-white p-3">
                    {preview ? (
                      <img src={preview} alt="Your screenshot" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-milk">
                        <ImagePlus aria-hidden="true" className="h-7 w-7 text-charcoal" />
                      </span>
                    )}
                    <p className="min-w-0 flex-1 truncate text-lg text-charcoal">{attachment.name}</p>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full px-4 text-lg font-bold text-charcoal hover:bg-milk"
                    >
                      <Trash2 aria-hidden="true" className="h-5 w-5" />
                      Remove
                    </button>
                  </div>
                ) : (
                  <label className="mt-3 flex min-h-24 cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-subtle/50 bg-white px-5 text-lg font-bold text-charcoal transition-colors duration-200 hover:border-accent has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
                    <ImagePlus aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
                    Choose a picture
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={onFile}
                      aria-describedby={`${ids}-shot ${ids}-shot-error`}
                      className="sr-only"
                    />
                  </label>
                )}
                <p id={`${ids}-shot-error`} aria-live="polite" className="mt-2 text-lg font-bold text-danger empty:mt-0">
                  {errors.attachment?.message ?? ''}
                </p>
              </div>

              <Checkbox error={errors.consent?.message} {...register('consent')}>
                I agree to be contacted about my question.
              </Checkbox>

              <SubmitButton loading={isSubmitting} loadingText="Sending your question…">
                Send my question
              </SubmitButton>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
