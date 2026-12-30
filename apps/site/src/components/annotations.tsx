import type { ReactNode } from 'react';

function Arrow({ mirrored }: { mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 48 28"
      width="48"
      height="28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${mirrored ? '-scale-x-100' : ''}`}
    >
      <path d="M2 5C14 3 28 8 41 21" />
      <path d="M33 20.5 41.5 21.5 41 12.5" />
    </svg>
  );
}

interface NoteProps {
  side: 'left' | 'right';
  top: number;
  rotate?: number;
  children: ReactNode;
}

function Note({ side, top, rotate = 0, children }: NoteProps) {
  const left = side === 'left';
  return (
    <p
      className={`absolute hidden items-center gap-2 whitespace-nowrap font-hand text-[28px] text-ink/50 leading-[1] lg:flex ${
        left ? 'right-[calc(100%+1.5rem)] flex-row text-right' : 'left-[calc(100%+1.5rem)] flex-row-reverse text-left'
      }`}
      style={{ top: `${top}%`, rotate: `${rotate}deg` }}
    >
      <span>{children}</span>
      <Arrow mirrored={!left} />
    </p>
  );
}

export function Annotations({ iconCount }: { iconCount: number }) {
  return (
    <>
      <Note side="left" top={8} rotate={-3}>
        20 × 20
        <br />
        canvas
      </Note>
      <Note side="right" top={34} rotate={-2}>
        stroke 1.5,
        <br />
        round ends
      </Note>
      <Note side="left" top={62} rotate={2}>
        corners
        <br />
        2.75 · 1.75 · 0.75
      </Note>
      <Note side="right" top={78} rotate={-2}>
        {iconCount} icons
        <br />
        and counting
      </Note>
    </>
  );
}
