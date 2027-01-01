'use client';

import { CheckIcon, CopyIcon } from '@azlan-icons/react';
import { Button } from '@base-ui/react/button';
import { useMemo } from 'react';
import { highlight } from 'sugar-high';
import { useActionStatus } from '@/hooks/use-action-status';
import { copyText } from '@/lib/clipboard';
import { Tabs } from './tabs';

export interface CodeTab<T extends string> {
  value: T;
  label: string;
  code: string;
}

interface CodeTabsProps<T extends string> {
  onCopy?: () => void;
  tabs: readonly CodeTab<T>[];
  value: T;
  onValueChange: (value: T) => void;
  'aria-label': string;
}

export function CodeTabs<T extends string>({ tabs, value, onValueChange, ...props }: CodeTabsProps<T>) {
  const [status, run] = useActionStatus();
  const copied = status === '';
  const active = tabs.find((tab) => tab.value === value) ?? tabs[0];
  const html = useMemo(() => highlight(active?.code ?? ''), [active?.code]);
  if (!active) return null;

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-line">
      <div className="flex items-center justify-between px-1.5 py-1.5">
        <Tabs
          aria-label={props['aria-label']}
          value={active.value}
          onValueChange={onValueChange}
          items={tabs}
          className="code-format"
        />
        <Button
          disabled={!active.code}
          onClick={() =>
            run(async () => {
              await copyText(active.code);
              props.onCopy?.();
            })
          }
          aria-label={copied ? 'Copied' : `Copy ${active.label} code`}
          className="flex h-9 min-w-9 items-center justify-center rounded-lg px-2 font-medium text-muted text-xs hover:bg-ink/5 hover:text-ink outline-none transition active:translate-y-px focus-visible:ring-2 focus-visible:ring-guide"
        >
          <span aria-live="polite">
            {status === null ? (
              <CopyIcon size={16} aria-hidden />
            ) : copied ? (
              <>
                <CheckIcon size={16} aria-hidden className="text-(--logo-color)" />
                <span className="sr-only">Copied</span>
              </>
            ) : (
              status
            )}
          </span>
        </Button>
      </div>
      <div data-base-ui-swipe-ignore="">
        <pre className="h-28 overflow-auto overscroll-contain whitespace-pre border-line border-t p-3.5 font-mono text-xs leading-relaxed [--sh-class:#161616] [--sh-comment:#8a8a8a] [--sh-entity:#161616] [--sh-identifier:#404040] [--sh-jsxliterals:#6b6b6b] [--sh-keyword:#161616] [--sh-property:#666666] [--sh-sign:#8a8a8a] [--sh-space:#404040] [--sh-string:#6b6b6b] dark:[--sh-class:#ededed] dark:[--sh-comment:#7a7a7a] dark:[--sh-entity:#ededed] dark:[--sh-identifier:#c8c8c8] dark:[--sh-jsxliterals:#959595] dark:[--sh-keyword:#ededed] dark:[--sh-property:#9a9a9a] dark:[--sh-sign:#7a7a7a] dark:[--sh-space:#c8c8c8] dark:[--sh-string:#959595]">
          {/* biome-ignore lint/security/noDangerouslySetInnerHtml: generated from the site's own icon sources, escaped by the highlighter */}
          <code dangerouslySetInnerHTML={{ __html: html }} />
        </pre>
      </div>
    </div>
  );
}
