import type { AzlanIcon } from '@azlan-icons/react';
import * as Icons from '@azlan-icons/react';

const components = Icons as unknown as Record<string, AzlanIcon | undefined>;
export const componentName = (name: string) =>
  `${name.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())}Icon`;

export function iconsOf({ name }: { name: string }) {
  const base = componentName(name);
  return { outline: components[base], filled: components[`${base}Filled`] };
}
