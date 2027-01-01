'use client';

import { usePathname } from 'next/navigation';
import { GithubMark } from '@/components/brand/github-mark';
import { REPO_URL } from '@/lib/site';
import { InstallPopover } from './install-popover';
import { Wordmark } from './wordmark';

export function SiteHeader({ version }: { version: string }) {
  const compact = usePathname() === '/';
  return (
    <header className="sticky top-0 z-30 border-line/50 border-b bg-bg">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Wordmark compact={compact} />
          <span className="truncate font-mono text-muted/65 dark:text-muted/85 text-xs">v{version}</span>
        </div>
        <div className="-mr-2 flex shrink-0 items-center sm:gap-1">
          <InstallPopover />
          <span aria-hidden="true" className="mx-2 hidden h-4 w-px bg-grid-strong sm:block" />
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex size-9 items-center justify-center rounded-lg outline-none transition-colors hover:bg-ink/6 focus-visible:ring-2 focus-visible:ring-guide"
            aria-label="GitHub"
            title="GitHub"
          >
            <GithubMark width={17} height={17} />
          </a>
        </div>
      </div>
    </header>
  );
}
