'use client';

import { CheckIcon, CopyIcon, TerminalIcon } from '@azlan-icons/react';
import { Popover } from '@base-ui/react/popover';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs } from '@/components/ui/tabs';
import { useActionStatus } from '@/hooks/use-action-status';
import { copyText } from '@/lib/clipboard';

const MANAGERS = {
  pnpm: 'pnpm add',
  npm: 'npm install',
  yarn: 'yarn add',
  bun: 'bun add',
} as const;
type Manager = keyof typeof MANAGERS;

const MANAGER_ITEMS = (Object.keys(MANAGERS) as Manager[]).map((value) => ({ value, label: value }));
const PACKAGES = [
  { label: 'React', name: '@azlan-icons/react' },
  { label: 'Vue', name: '@azlan-icons/vue' },
];

function CommandRow({ label, command }: { label: string; command: string }) {
  const [status, run] = useActionStatus();
  const copied = status === '';

  return (
    <div className="flex flex-col gap-1.5">
      <span className="px-0.5 text-[12px] text-muted">{label}</span>
      <button
        type="button"
        onClick={() => run(() => copyText(command))}
        aria-label={copied ? 'Copied' : `Copy ${command}`}
        className="group flex h-9 w-full items-center justify-between gap-3 rounded-lg bg-bg px-3 text-left font-mono text-[13px] outline-none transition-colors hover:bg-line focus-visible:ring-2 focus-visible:ring-guide"
      >
        <span className="min-w-0 truncate">
          <span className="text-muted">{command.split(' ').slice(0, -1).join(' ')} </span>
          {command.split(' ').at(-1)}
        </span>
        <span aria-live="polite" className="text-muted transition-colors group-hover:text-ink">
          {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
          <span className="sr-only">{copied ? 'Copied' : ''}</span>
        </span>
      </button>
    </div>
  );
}

export function InstallPopover() {
  const [manager, setManager] = useState<Manager>('pnpm');

  return (
    <Popover.Root>
      <Popover.Trigger render={<Button className="max-sm:hidden" />} aria-label="Install packages">
        <TerminalIcon size={17} aria-hidden />
        Install
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={8} collisionPadding={12} className="z-50">
          <Popover.Popup className="flex w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-4 rounded-xl border border-line bg-(--panel) p-4 shadow-popover text-ink outline-none popup-motion">
            <Tabs aria-label="Package manager" value={manager} onValueChange={setManager} items={MANAGER_ITEMS} />
            {PACKAGES.map(({ label, name }) => (
              <CommandRow key={label} label={label} command={`${MANAGERS[manager]} ${name}`} />
            ))}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
