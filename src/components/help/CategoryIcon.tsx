import { createElement } from 'react';
import {
  ArrowLeftRight,
  CircleQuestionMark,
  IdCard,
  KeyRound,
  Landmark,
  Receipt,
  Send,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react';

/** Maps the `icon` string in data/faq.ts to a lucide icon. */
const ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  'id-card': IdCard,
  'arrow-left-right': ArrowLeftRight,
  send: Send,
  landmark: Landmark,
  receipt: Receipt,
  'key-round': KeyRound,
  'shield-check': ShieldCheck,
};

export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  return createElement(ICONS[name] ?? CircleQuestionMark, { 'aria-hidden': true, strokeWidth: 1.6, ...props });
}
