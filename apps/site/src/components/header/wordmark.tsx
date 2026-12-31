import { BotIconFilled } from '@azlan-icons/react';
import Link from 'next/link';

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="azlan/icons home"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-md font-semibold text-base tracking-[-0.04em] outline-none focus-visible:ring-2 focus-visible:ring-guide"
    >
      <BotIconFilled className="text-(--logo-color)" size={24} aria-hidden />
      {!compact && 'azlan/icons'}
    </Link>
  );
}
