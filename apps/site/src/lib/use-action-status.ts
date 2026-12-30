import { useCallback, useEffect, useState } from 'react';

/**
 * Runs an action and reports how it went for a moment: `''` on success, a message on failure, `null` otherwise.
 * Errors with a short message are ours and say what to do; browser errors are too long for a button.
 */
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
