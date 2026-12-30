'use client';

import { Menu } from '@base-ui/react/menu';
import { useActionStatus } from '@/lib/use-action-status';

export type ActionItem = { label: string; onSelect: () => unknown } | { label: string; items: ActionItem[] };

interface ActionMenuProps {
  label: string;
  primary?: { label: string; onSelect: () => unknown };
  doneLabel?: string;
  failLabel?: string;
  items: ActionItem[];
}

const ITEM =
  'flex h-9 cursor-default items-center justify-between gap-4 rounded-lg px-3 text-[13px] outline-none data-highlighted:bg-ink/6 data-popup-open:bg-ink/6';
const POPUP =
  'min-w-(--anchor-width) rounded-xl border border-line bg-paper p-1 text-ink shadow-popover outline-none popup-motion';

function Chevron({ d, className = '' }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}

function Items({ items, onRun }: { items: ActionItem[]; onRun: (action: () => unknown) => void }) {
  return items.map((item) =>
    'items' in item ? (
      <Menu.SubmenuRoot key={item.label}>
        <Menu.SubmenuTrigger className={ITEM}>
          {item.label}
          <Chevron d="M8 5.5l4.5 4.5L8 14.5" />
        </Menu.SubmenuTrigger>
        <Menu.Portal>
          <Menu.Positioner side="right" align="start" sideOffset={4} className="z-[70]">
            <Menu.Popup className={POPUP}>
              <Items items={item.items} onRun={onRun} />
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.SubmenuRoot>
    ) : (
      <Menu.Item key={item.label} onClick={() => onRun(item.onSelect)} className={ITEM}>
        {item.label}
      </Menu.Item>
    ),
  );
}

export function ActionMenu({ label, primary, doneLabel, failLabel = 'Failed', items }: ActionMenuProps) {
  const [status, run] = useActionStatus(failLabel);

  return (
    <Menu.Root>
      <div className={`flex h-11 rounded-[10px] font-medium text-[13px] sm:h-10 ${primary ? 'bg-ink text-paper' : ''}`}>
        {primary && (
          <button
            type="button"
            onClick={() => run(primary.onSelect)}
            className="min-w-0 flex-1 truncate rounded-l-[10px] px-2 hover:bg-paper/10 focus-visible:ring-inset focus-visible:ring-2"
            aria-live="polite"
          >
            {status === null ? primary.label : status || doneLabel || primary.label}
          </button>
        )}
        <Menu.Trigger
          aria-label={primary ? `More ${label.toLowerCase()} options` : undefined}
          className={`flex items-center justify-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-inset ${primary ? 'w-10 rounded-r-[10px] border-paper/20 border-l hover:bg-paper/10 data-popup-open:bg-paper/10' : 'w-full rounded-[10px] button-outline'}`}
        >
          {!primary && <span aria-live="polite">{status === null ? label : status || doneLabel || label}</span>}
          <Chevron d="M5.5 8l4.5 4.5L14.5 8" />
        </Menu.Trigger>
      </div>
      <Menu.Portal>
        <Menu.Positioner side="top" sideOffset={4} className="z-[60]">
          <Menu.Popup className={POPUP}>
            <Items items={items} onRun={run} />
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
