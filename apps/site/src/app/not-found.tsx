import { ArrowRightIcon, BotIconFilled } from '@azlan-icons/react';
import Link from 'next/link';

export const metadata = { title: 'Page not found' };

function Four() {
  return (
    <svg viewBox="0 0 72 84" fill="none" className="w-[29%]" aria-hidden>
      <path
        d="M50 76V13C50 6 42 6 38 12L10 48C6 53 8 57 15 57H64"
        stroke="currentColor"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function NotFound() {
  return (
    <main className="flex min-h-[calc(100dvh-3.5625rem)] flex-col items-center justify-center px-5 pt-10 pb-[max(5rem,12dvh)] text-center">
      <div aria-hidden className="flex w-[min(64vw,34dvh,18rem)] items-center justify-center">
        <Four />
        <BotIconFilled size="42%" className="h-auto -rotate-6 text-(--logo-color)" />
        <Four />
      </div>
      <h1 className="mt-6 text-[28px] leading-tight font-semibold tracking-[-0.045em] sm:text-[32px]">
        <span className="sr-only">404. </span>Page not found
      </h1>
      <p className="mt-2 max-w-[34ch] text-[15px] leading-6 text-balance text-muted">
        Looking for an icon? Try searching the collection by name or keyword.
      </p>
      <Link
        href="/icons"
        className="group mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-[22px] text-sm font-medium tracking-[-0.02em] text-bg transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guide motion-safe:active:scale-[0.98]"
      >
        Browse all icons{' '}
        <ArrowRightIcon
          size={16}
          className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
        />
      </Link>
    </main>
  );
}
