'use client';

import {
  ActivityIcon,
  AppWindowIcon,
  BatteryHalfIcon,
  BoltIconFilled,
  BotAntennaIcon,
  BotIconFilled,
  BubbleIcon,
  FolderPlusIcon,
  UserCheckIcon,
} from '@azlan-icons/react';
import { useEffect, useRef, useState } from 'react';
import { DraftingGrid } from './drafting-grid';

const samples = [
  { Icon: FolderPlusIcon, note: ['Plus', 'modifier'] },
  { Icon: UserCheckIcon, note: ['Check', 'modifier'] },
  { Icon: ActivityIcon, note: ['1.5px', 'stroke'] },
  { Icon: AppWindowIcon, note: ['1.5px', 'stroke'] },
  { Icon: BatteryHalfIcon, note: ['Half', 'charge'] },
  { Icon: BoltIconFilled, note: ['Solid', 'fill'] },
  { Icon: BotIconFilled, note: ['Solid', 'fill'] },
  { Icon: BotAntennaIcon, note: ['1.5px', 'stroke'] },
  { Icon: BubbleIcon, note: ['1.5px', 'stroke'] },
];

export function StudioSpecimen() {
  const [index, setIndex] = useState(0);
  const { Icon, note } = samples[index];
  const remaining = useRef(samples.map((_, i) => i).slice(1));
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || samples.length < 2) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => {
      if (document.hidden || reduced.matches) return;
      const pool = remaining.current;
      if (!pool.length) pool.push(...samples.map((_, i) => i).filter((i) => i !== index));
      const [next] = pool.splice(Math.floor(Math.random() * pool.length), 1);
      setIndex(next);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [paused, index]);

  return (
    <figure className="studio-specimen" aria-label="Icon specimens on a 20 by 20 pixel grid">
      <span className="specimen-note note-grid" aria-hidden="true">
        20 × 20
        <br />
        grid
        <NoteArrow />
      </span>
      <button
        type="button"
        className="specimen-plate"
        aria-label={paused ? 'Resume icon preview' : 'Pause icon preview'}
        onClick={() => setPaused(!paused)}
      >
        <DraftingGrid className="absolute inset-0 size-full opacity-70" />
        <Icon key={index} size="100%" className="specimen-drawing relative" aria-hidden />
      </button>
      <span className="specimen-note note-style" data-modifier={note[1] === 'modifier'} aria-hidden="true">
        <NoteArrow />
        {note[0]}
        <br />
        {note[1]}
      </span>
    </figure>
  );
}

function NoteArrow() {
  return (
    <svg
      viewBox="0 0 60 34"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 6 Q33 1 56 28 M45 26 L56 28 L54 17" />
    </svg>
  );
}
