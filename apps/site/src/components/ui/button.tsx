'use client';

import { Button as BaseButton } from '@base-ui/react/button';
import type { ComponentProps } from 'react';

type ButtonProps = Omit<ComponentProps<typeof BaseButton>, 'className'> & {
  variant?: 'outline' | 'toolbar';
  className?: string;
};

export function Button({ variant = 'outline', className = '', ...props }: ButtonProps) {
  const styles = {
    toolbar: 'h-full gap-2 rounded-xl button-outline px-4 max-sm:w-12 max-sm:px-0',
    outline: `h-8 min-w-8 max-[390px]:w-8 gap-1.5 rounded-lg button-outline px-3 max-[390px]:px-0`,
  };
  return (
    <BaseButton
      {...props}
      className={`inline-flex items-center justify-center font-medium text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-guide ${styles[variant]} ${className}`}
    />
  );
}
