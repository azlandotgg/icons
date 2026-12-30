'use client';

import './tabs.css';
import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { useEffect, useRef, useState } from 'react';

export interface TabItem<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface TabsProps<T extends string> {
  items: readonly TabItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  'aria-label': string;
  className?: string;
}

export function Tabs<T extends string>({ items, value, onValueChange, className = '', ...props }: TabsProps<T>) {
  const list = useRef<HTMLDivElement>(null);
  const [resizing, setResizing] = useState(false);
  // A selection restored on load should appear in place, not slide there; animate only after the first frame.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  // The indicator animates between tabs, but when the tabs themselves change width (window resize) it must
  // follow instantly, so the transition is paused while the list is being resized.
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      setResizing(true);
      clearTimeout(timer);
      timer = setTimeout(() => setResizing(false), 150);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <BaseTabs.Root value={value} onValueChange={(next) => onValueChange(next as T)} className={className}>
      <BaseTabs.List
        ref={list}
        aria-label={props['aria-label']}
        className="relative flex h-10 rounded-lg bg-paper inset-ring inset-ring-line transition-colors hover:inset-ring-grid-strong has-[:focus-visible]:inset-ring-guide has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-guide/15"
      >
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className={`relative z-10 h-full min-w-[4.5rem] flex-1 rounded-md px-2 text-[13px] focus-visible:ring-2 focus-visible:ring-guide focus-visible:ring-inset text-muted outline-none transition-colors hover:not-data-active:not-data-disabled:text-ink data-active:text-bg data-disabled:opacity-40`}
          >
            {item.label}
          </BaseTabs.Tab>
        ))}
        <BaseTabs.Indicator
          data-tab-indicator=""
          className={`absolute top-[3px] left-[calc(var(--active-tab-left)+3px)] h-[calc(var(--active-tab-height)-6px)] w-[calc(var(--active-tab-width)-6px)] rounded-md bg-ink ${resizing || !settled ? '' : 'transition-[left,width] duration-150 ease-out motion-reduce:transition-none'}`}
        />
      </BaseTabs.List>
    </BaseTabs.Root>
  );
}
