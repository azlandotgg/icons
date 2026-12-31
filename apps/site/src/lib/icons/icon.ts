export interface IconEntry {
  name: string;
  category: string;
  categories?: string[];
  keywords: string[];
  createdAt: string;
  updatedAt: string;
}

export type Variant = 'outline' | 'filled';

export function iconUrl(name: string, variant: Variant) {
  return `/icons/${name}${variant === 'filled' ? '?style=filled' : ''}`;
}
