import { ArrowRightIcon } from '@azlan-icons/react';
import Link from 'next/link';
import { REPO_URL } from '@/lib/site';

const FIGMA_URL = '#';
const LINKS = [
  ['GitHub', REPO_URL],
  ['Docs', `${REPO_URL}#readme`],
  ['Changelog', `${REPO_URL}/releases`],
  ['Support', `${REPO_URL}/issues`],
] as const;

export function HomeActions() {
  return (
    <div className="home-actions mt-5 flex flex-wrap items-center justify-center gap-5 font-medium text-[13px] sm:text-sm">
      <Link href="/icons" className="group inline-flex h-10 items-center gap-2 underline-offset-4 hover:underline">
        Browse all icons
        <ArrowRightIcon size={16} className="transition group-hover:translate-x-0.5" />
      </Link>
      <span className="h-4 w-px bg-grid-strong" aria-hidden="true" />
      <a
        href={FIGMA_URL}
        className="button-outline inline-flex h-10 items-center gap-2 underline-offset-4 hover:underline"
      >
        <svg width="14" height="20" viewBox="0 0 14 21" aria-hidden="true">
          <path fill="#f24e1e" d="M7 0H3.5a3.5 3.5 0 0 0 0 7H7Z" />
          <path fill="#ff7262" d="M7 0h3.5a3.5 3.5 0 0 1 0 7H7Z" />
          <path fill="#a259ff" d="M7 7H3.5a3.5 3.5 0 0 0 0 7H7Z" />
          <circle fill="#1abcfe" cx="10.5" cy="10.5" r="3.5" />
          <path fill="#0acf83" d="M7 14H3.5A3.5 3.5 0 1 0 7 17.5Z" />
        </svg>
        <span>Get Figma file</span>
      </a>
    </div>
  );
}
export function HomeFooter({ hideGithub = false }: { hideGithub?: boolean }) {
  return (
    <footer className="flex flex-col items-center justify-between gap-2 border-line/50 border-t py-5 text-[13px] text-muted sm:flex-row sm:px-10">
      <p>
        By{' '}
        <a
          href="https://x.com/azlandotgg"
          className="font-medium text-ink underline-offset-4 hover:underline focus-visible:outline-guide"
        >
          Azlan Ibrahim
        </a>
      </p>

      <nav aria-label="Project" className="flex items-center gap-5 sm:gap-6">
        {LINKS.filter(([, href]) => !hideGithub || href !== REPO_URL).map(([label, href]) => (
          <a key={label} href={href} className="transition hover:text-ink focus-visible:outline-guide">
            {label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
