import { ICON_FILES } from '@/lib/icon-total';
import { shippedSvgs } from '@/lib/shipped';

const shipped = shippedSvgs(Object.values(ICON_FILES));
export const sources = Object.fromEntries(
  Object.entries(ICON_FILES).map(([key, file]) => [key.replace(/-outline$/, ''), shipped[file]]),
);
