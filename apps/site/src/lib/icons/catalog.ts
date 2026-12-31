import { ICON_FILES } from './icon-total';
import { shippedSvgs } from './shipped';

// Read once at build time, in the form the packages ship (filled icons flattened), without shipping a parser.
const shipped = shippedSvgs(Object.values(ICON_FILES));
export const sources = Object.fromEntries(Object.entries(ICON_FILES).map(([key, file]) => [key, shipped[file] ?? '']));
