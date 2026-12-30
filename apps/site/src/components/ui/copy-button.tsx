'use client';

import { Button } from '@base-ui/react/button';
import type { ReactNode } from 'react';
import { copyText } from '@/lib/clipboard';
import { useActionStatus } from '@/lib/use-action-status';

interface CopyButtonProps {
  text: string;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
  label?: string;
  /** When set, the button shows this in place of `children` after copying, and has no trailing "copy" hint. */
  doneLabel?: ReactNode;
}

export function CopyButton({ text, disabled, className = '', children, label, doneLabel }: CopyButtonProps) {
  const [status, run] = useActionStatus();
  const copied = status === '';

  return (
    <Button
      disabled={disabled}
      onClick={() => run(() => copyText(text))}
      aria-label={copied ? 'Copied' : (label ?? `Copy ${text}`)}
      className={`outline-none transition active:translate-y-px focus-visible:ring-2 focus-visible:ring-guide ${className}`}
    >
      {doneLabel ? (
        <span aria-live="polite">{status === null ? children : copied ? doneLabel : status}</span>
      ) : (
        <>
          {children}
          <span aria-live="polite" className="font-mono text-muted text-sm">
            {status === null ? 'copy' : copied ? 'copied' : status}
          </span>
        </>
      )}
    </Button>
  );
}
