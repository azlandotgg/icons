'use client';

import { CheckIcon, CopyIcon, SearchIcon, XSmallIcon } from '@azlan-icons/react';
import meta from '@icons/icons.json';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { copyText } from '@/lib/clipboard';
import { customizeSvg, withUniqueMaskId } from '@/lib/svg';
import { useActionStatus } from '@/lib/use-action-status';
import './specimen.css';

const terms = new Map(
  meta.map((item) => [item.name, [...item.keywords, ...(item.categories ?? [item.category])].join(' ')]),
);
const drawn = { size: 20, strokeWidth: 1.5, color: null, accent: null, dim: 0.35 };

export function Specimen({ sources }: { sources: Record<string, string> }) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [index, setIndex] = useState(0);
  const [last, setLast] = useState('');
  const [status, run] = useActionStatus('Could not copy SVG');
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase().replace(/\s+/g, '-');
  const open = focused && !!q;
  const results = useMemo(
    () =>
      q
        ? Object.keys(sources)
            .filter(
              (name) => name.includes(q) || terms.get(name.replace(/-filled$/, ''))?.includes(q.replaceAll('-', ' ')),
            )
            .sort(
              (a, b) => Number(b.startsWith(q)) - Number(a.startsWith(q)) || a.length - b.length || a.localeCompare(b),
            )
        : [],
    [q, sources],
  );
  const selected = results[index];
  const copy = (name: string) => {
    setLast(name);
    run(() => copyText(withUniqueMaskId(customizeSvg(sources[name], drawn))));
  };
  // Constrain the popup to the visible viewport, including when the phone keyboard is up.
  useLayoutEffect(() => {
    const panel = list.current;
    const anchor = panel?.parentElement;
    if (!open || !panel || !anchor) return;
    const viewport = window.visualViewport;
    function position() {
      if (!anchor || !panel) return;
      const rect = anchor.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const below = top + (viewport?.height ?? window.innerHeight) - rect.bottom - 20;
      const above = rect.top - top - 20;
      const up = below < 150 && above > below;
      panel.dataset.side = up ? 'top' : 'bottom';
      panel.style.maxHeight = `${Math.max(0, Math.min(280, up ? above : below))}px`;
    }
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position);
    viewport?.addEventListener('resize', position);
    viewport?.addEventListener('scroll', position);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position);
      viewport?.removeEventListener('resize', position);
      viewport?.removeEventListener('scroll', position);
    };
  }, [open]);

  function reset() {
    setIndex(0);
    setQuery('');
    input.current?.focus();
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && e.target !== input.current) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  function glyph(name: string) {
    const svg = sources[name];
    return (
      <span
        aria-hidden="true"
        className="finder-glyph"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: only repository SVGs processed at build time
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }
  return (
    <>
      <div className="finder">
        <div className="flex h-[54px] items-center gap-3 px-4">
          <SearchIcon size={20} className="shrink-0 text-muted" />
          <input
            ref={input}
            role="combobox"
            aria-label="Search icons"
            aria-autocomplete="list"
            aria-controls="icon-results"
            aria-expanded={open}
            onFocus={() => {
              setFocused(true);
              setIndex(0);
              if (list.current) list.current.scrollTop = 0;
            }}
            onBlur={() => setFocused(false)}
            aria-activedescendant={open && selected ? `result-${index}` : undefined}
            placeholder="Search icons by name or keyword"
            value={query}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
              if (list.current) list.current.scrollTop = 0;
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') reset();
              if (!selected || e.nativeEvent.isComposing) return;
              if (e.key === 'Enter') {
                e.preventDefault();
                copy(selected);
              }
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
                const next = (index + (e.key === 'ArrowUp' ? -1 : 1) + results.length) % results.length;
                setIndex(next);
                const panel = list.current;
                const row = panel?.children[next] as HTMLElement | undefined;
                if (panel && row) {
                  const top = row.offsetTop - 6;
                  const bottom = row.offsetTop + row.offsetHeight + 6;
                  if (top < panel.scrollTop) panel.scrollTop = top;
                  else if (bottom > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom - panel.clientHeight;
                }
              }
            }}
            className="min-w-0 flex-1 outline-none placeholder:text-muted"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onMouseDown={(e) => e.preventDefault()}
              onClick={reset}
              className="cursor-pointer"
            >
              <XSmallIcon size={20} />
            </button>
          ) : (
            <kbd className="hidden size-6 items-center justify-center rounded-md border border-line bg-bg font-mono text-muted text-sm sm:flex">
              /
            </kbd>
          )}
        </div>
        <div
          id="icon-results"
          ref={list}
          role="listbox"
          aria-label="Matching icons"
          hidden={!open}
          onMouseDown={(e) => e.preventDefault()}
          className="finder-results"
        >
          {q && !selected && <p className="p-3 text-sm text-muted">No icons found. Try a different keyword.</p>}
          {open &&
            results.map((name, i) => (
              <div
                role="option"
                tabIndex={-1}
                aria-selected={index === i}
                key={name}
                id={`result-${i}`}
                onMouseMove={() => setIndex(i)}
                onClick={() => copy(name)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') copy(name);
                }}
                className="flex h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm aria-selected:bg-grid"
              >
                {glyph(name)}
                <span className="truncate">{name}</span>
                <span
                  className={`ml-auto flex shrink-0 items-center gap-2 text-muted text-xs ${index === i || (last === name && status === '') ? '' : 'invisible'}`}
                >
                  {last === name && status === '' ? (
                    <>
                      <CheckIcon size={16} />
                      Copied
                    </>
                  ) : (
                    <>
                      <CopyIcon size={16} />
                      <span className="hidden sm:inline">Copy SVG</span>
                    </>
                  )}
                </span>
              </div>
            ))}
        </div>
      </div>
      <div
        role="status"
        className="pointer-events-none fixed top-16 z-40 rounded-lg bg-ink px-4 py-2 text-bg text-sm empty:hidden"
      >
        {status === null ? null : status || `Copied ${last} SVG`}
      </div>
    </>
  );
}
