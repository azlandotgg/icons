import { useCallback, useEffect, useState } from 'react';

// null means idle, an empty string means success, and errors carry a short label.
export function useActionStatus(failLabel = 'Failed') {
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (status === null) return;
    const timeout = setTimeout(() => setStatus(null), 1500);
    return () => clearTimeout(timeout);
  }, [status]);

  const run = useCallback(
    async (action: () => unknown) => {
      try {
        await action();
        setStatus('');
      } catch (error) {
        console.error(error);
        setStatus(error instanceof Error && error.message.length <= 32 ? error.message : failLabel);
      }
    },
    [failLabel],
  );

  return [status, run] as const;
}
