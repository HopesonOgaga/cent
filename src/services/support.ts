/**
 * Support requests ("Ask a question" form).
 *
 * The page only talks to `supportService`. Today that is a mock; when
 * Supabase is ready, uncomment `supabaseSupportService` below and switch
 * the export at the bottom. The table and policies are in
 * supabase/support_requests.sql.
 */

export type ContactMethod = 'email' | 'phone';
export type CallTime = 'morning' | 'afternoon' | 'evening';

export interface TransactionDetailsInput {
  asset?: string;
  network?: string;
  amount?: number;
  txHash?: string;
  /** YYYY-MM-DD */
  date?: string;
}

export interface SupportRequestInput {
  fullName: string;
  email: string;
  phone?: string;
  /** A FaqCategory id, or 'other'. */
  topic: string;
  question: string;
  contactMethod: ContactMethod;
  callTime?: CallTime;
  transaction?: TransactionDetailsInput;
  attachment?: File;
  consent: true;
  /** Set when the person is logged in. */
  userId?: string;
}

export interface SupportResponse {
  data: { reference: string } | null;
  error: { message: string } | null;
}

export interface SupportService {
  submitQuestion(input: SupportRequestInput): Promise<SupportResponse>;
}

/** HELP-48213 */
export function makeReference(): string {
  return `HELP-${Math.floor(10000 + Math.random() * 90000)}`;
}

const wait = (ms: number): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, ms));

/** Demo service: 1 second delay. fail@example.com returns an error. */
export const mockSupportService: SupportService = {
  async submitQuestion(input) {
    await wait(1000);
    if (input.email.trim().toLowerCase() === 'fail@example.com') {
      return {
        data: null,
        error: { message: "We couldn't send your question just now. Your answers are still here, so please try again." },
      };
    }
    return { data: { reference: makeReference() }, error: null };
  },
};

/*
 * ── Supabase version (not wired up yet) ─────────────────────────────────
 *
 * import { supabase } from '../lib/supabase'; // your existing client
 *
 * const BUCKET = 'support-attachments';
 *
 * export const supabaseSupportService: SupportService = {
 *   async submitQuestion(input) {
 *     const reference = makeReference();
 *
 *     let attachmentUrl: string | null = null;
 *     if (input.attachment) {
 *       const ext = input.attachment.name.split('.').pop() ?? 'jpg';
 *       const path = `${input.userId ?? 'anonymous'}/${reference}.${ext}`;
 *       const { error: uploadError } = await supabase.storage
 *         .from(BUCKET)
 *         .upload(path, input.attachment, { contentType: input.attachment.type, upsert: false });
 *       if (uploadError) {
 *         return { data: null, error: { message: "We couldn't upload your screenshot. Please try again, or send your question without it." } };
 *       }
 *       attachmentUrl = path; // private bucket: store the path, sign URLs when staff view it
 *     }
 *
 *     const { error } = await supabase.from('support_requests').insert({
 *       reference,
 *       user_id: input.userId ?? null,
 *       full_name: input.fullName,
 *       email: input.email,
 *       phone: input.phone ?? null,
 *       topic: input.topic,
 *       question: input.question,
 *       contact_method: input.contactMethod,
 *       call_time: input.callTime ?? null,
 *       asset: input.transaction?.asset ?? null,
 *       network: input.transaction?.network ?? null,
 *       amount: input.transaction?.amount ?? null,
 *       tx_hash: input.transaction?.txHash ?? null,
 *       tx_date: input.transaction?.date ?? null,
 *       attachment_url: attachmentUrl,
 *     });
 *     if (error) {
 *       return { data: null, error: { message: "We couldn't send your question just now. Your answers are still here, so please try again." } };
 *     }
 *     return { data: { reference }, error: null };
 *   },
 * };
 */

export const supportService: SupportService = mockSupportService;
