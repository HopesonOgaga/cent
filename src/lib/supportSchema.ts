import { z } from 'zod';
import { ASSETS, NETWORKS, TRANSACTION_TOPICS, topicOptions } from '../data/faq';
import type { CallTime, SupportRequestInput } from '../services/support';

export const SECRET_WARNING = "Please don't share your recovery phrase, private key or password with anyone — including us.";
export const QUESTION_MAX = 1000;
export const ATTACHMENT_MAX_BYTES = 5 * 1024 * 1024;
export const CALL_TIMES: ReadonlyArray<{ id: CallTime; label: string; hint: string }> = [
  { id: 'morning', label: 'Morning', hint: '8am – 12pm' },
  { id: 'afternoon', label: 'Afternoon', hint: '12pm – 5pm' },
  { id: 'evening', label: 'Evening', hint: '5pm – 8pm' },
];

/**
 * Common English words that are NOT in the 2048-word recovery phrase list.
 * A run of 12+ plain words containing any of these is ordinary writing.
 */
const NOT_SEED_WORDS = new Set(
  'the and have that with this from they you for not was are but can has had our your its did does what when where why how will would could should there their were been into than then them she him her his who please thanks yesterday today'.split(
    ' ',
  ),
);

/** 12 or more lowercase words in a row that look like recovery-phrase words. */
function looksLikeRecoveryPhrase(text: string): boolean {
  let run = 0;
  for (const token of text.split(/[\s,;]+/)) {
    const word = token.replace(/^\d+[.)]/, ''); // allow "1. apple 2. banana"
    if (/^[a-z]{3,8}$/.test(word) && !NOT_SEED_WORDS.has(word)) {
      run += 1;
      if (run >= 12) return true;
    } else if (word !== '') {
      run = 0;
    }
  }
  return false;
}

/**
 * "seed phrase: …", "private key = …", "my password is Summer2024!".
 * Questions *about* these ("what is a seed phrase?", "I forgot my password")
 * are allowed.
 */
const LABELLED_SECRET = /\b(?:seed phrase|recovery phrase|secret phrase|private key|password|passcode)\s*[:=]\s*\S+/i;
const PASSWORD_IS_VALUE = /\b(?:password|passcode)\s+is\s+["']?\S*[\d!@#$%^&*]\S*/i;
const PHRASE_IS_WORDS = /\b(?:seed|recovery|secret)\s+phrase\s+is\s+["']?(?:[a-z]{3,8}[\s,]+){5,}/i;

/** True when the text looks like it contains a recovery phrase, private key or password. */
export function containsSecret(text: string): boolean {
  return (
    looksLikeRecoveryPhrase(text) ||
    LABELLED_SECRET.test(text) ||
    PASSWORD_IS_VALUE.test(text) ||
    PHRASE_IS_WORDS.test(text)
  );
}

const TOPIC_IDS = topicOptions.map((t) => t.id);
const PHONE = /^[+()\d\s.-]{7,20}$/;

export const supportSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your full name, like Mary Jones.').max(200),
    email: z
      .string()
      .trim()
      .min(1, 'Please enter your email address.')
      .email('Please enter a valid email, like name@example.com.'),
    phone: z
      .string()
      .trim()
      .refine((v) => v === '' || PHONE.test(v), 'Please enter a phone number, like 555 123 4567.'),
    topic: z.string().refine((v) => TOPIC_IDS.includes(v), 'Please choose the topic closest to your question.'),
    asset: z.string(),
    network: z.string(),
    amount: z
      .string()
      .trim()
      .refine((v) => v === '' || (Number.isFinite(Number(v)) && Number(v) > 0), 'Please enter an amount above 0, like 25 or 0.5.'),
    txHash: z.string().trim().max(200, 'That looks too long for a transaction ID. Please check it.'),
    txDate: z
      .string()
      .refine((v) => v === '' || v <= new Date().toISOString().slice(0, 10), "That date is in the future. Please check it."),
    question: z
      .string()
      .trim()
      .min(10, 'Please tell us a little more — at least 10 characters.')
      .max(QUESTION_MAX, `Please keep your question under ${QUESTION_MAX} characters.`)
      .refine((v) => !containsSecret(v), SECRET_WARNING),
    contactMethod: z.enum(['email', 'phone']),
    callTime: z.string().nullable(),
    attachment: z
      .custom<File | null>((v) => v === null || v instanceof File)
      .refine((f) => !f || f.type.startsWith('image/'), 'Please choose a picture file, like a PNG or JPG.')
      .refine((f) => !f || f.size <= ATTACHMENT_MAX_BYTES, 'That picture is bigger than 5MB. Please choose a smaller one.'),
    consent: z.boolean().refine((v) => v, 'Please tick the box so we can reply to you.'),
  })
  .superRefine((v, ctx) => {
    if (v.contactMethod !== 'phone') return;
    if (v.phone === '') {
      ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Please add a phone number so we can call you.' });
    }
    if (!CALL_TIMES.some((t) => t.id === v.callTime)) {
      ctx.addIssue({ code: 'custom', path: ['callTime'], message: 'Please choose the best time to call you.' });
    }
  });

export type SupportFormValues = z.infer<typeof supportSchema>;

export const supportDefaults: SupportFormValues = {
  fullName: '',
  email: '',
  phone: '',
  topic: '',
  asset: '',
  network: '',
  amount: '',
  txHash: '',
  txDate: '',
  question: '',
  contactMethod: 'email',
  callTime: null,
  attachment: null,
  consent: false,
};

const isCallTime = (v: string | null): v is CallTime => CALL_TIMES.some((t) => t.id === v);
const pick = <T extends string>(list: readonly T[], v: string): T | undefined => list.find((x) => x === v);

/** Turn validated form values into the service input. */
export function toSupportRequest(v: SupportFormValues, userId?: string): SupportRequestInput {
  const phoneCall = v.contactMethod === 'phone';
  const transaction = TRANSACTION_TOPICS.includes(v.topic)
    ? {
        asset: pick(ASSETS, v.asset),
        network: pick(NETWORKS, v.network),
        amount: v.amount === '' ? undefined : Number(v.amount),
        txHash: v.txHash || undefined,
        date: v.txDate || undefined,
      }
    : undefined;
  const hasTransaction = transaction && Object.values(transaction).some((x) => x !== undefined);
  return {
    fullName: v.fullName,
    email: v.email,
    phone: v.phone || undefined,
    topic: v.topic,
    question: v.question,
    contactMethod: v.contactMethod,
    callTime: phoneCall && isCallTime(v.callTime) ? v.callTime : undefined,
    transaction: hasTransaction ? transaction : undefined,
    attachment: v.attachment ?? undefined,
    consent: true,
    userId,
  };
}
