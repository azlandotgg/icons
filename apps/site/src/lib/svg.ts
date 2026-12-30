import { expandPolygon } from '../../../../scripts/lib/expand';

/** Match the component's variable-weight fills in standalone SVGs. */
export function expandPaths(svg: string, strokeWidth: number): string {
  return svg.replace(/<path [^>]* data-expand="([^"]+)"[^>]*>/g, (tag, polygon) => {
    const path = tag.replace(/ data-expand="[^"]+"/, '');
    return strokeWidth === 1.5 ? path : path.replace(/ d="[^"]+"/, ` d="${expandPolygon(polygon, strokeWidth)}"`);
  });
}

/** One tag per line, indented by nesting depth. Works on the library's SVGs, which have no text nodes. */
export function prettySvg(markup: string): string {
  const tags = markup.match(/<[^>]+>/g) ?? [];
  let depth = 0;
  return tags
    .map((tag) => {
      if (tag.startsWith('</')) depth -= 1;
      const line = `${'  '.repeat(Math.max(depth, 0))}${tag}`;
      if (!tag.startsWith('</') && !tag.endsWith('/>')) depth += 1;
      return line;
    })
    .join('\n');
}

const camel = (name: string) => name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

export function toJsx(svg: string): string {
  return svg
    .replace(/ ([a-z]+(?:-[a-z]+)+)=/g, (_, name: string) => ` ${camel(name)}=`)
    .replace(/style="([^"]*)"/g, (_, css: string) => {
      const entries = css
        .split(';')
        .filter((declaration) => declaration.trim())
        .map((declaration) => {
          const [key = '', ...value] = declaration.split(':');
          return `${camel(key.trim())}: '${value.join(':').trim()}'`;
        });
      return `style={{ ${entries.join(', ')} }}`;
    });
}

export interface SvgSettings {
  size: number;
  strokeWidth: number;
  /** Hex color, or `null` to keep `currentColor`. */
  color: string | null;
  /** Hex color for modifiers, or `null` to follow the icon color. */
  accent: string | null;
  dim: number;
}

const ACCENT_STYLE = / style="(stroke|fill): var\(--azlan-icons-accent, currentColor\)"/;

/**
 * Standalone SVG has no use for the library's accent variable. An accent part already follows the icon color
 * through the root stroke and fill, so with no accent chosen the variable is simply dropped; an explicit
 * stroke or fill is only written when an accent color is set.
 */
function resolveAccent(svg: string, accent: string | null): string {
  return svg.replace(/<[^>]*--azlan-icons-accent[^>]*>/g, (tag) => {
    const match = tag.match(ACCENT_STYLE);
    if (!match) return tag;
    const [style, property] = match;
    const without = tag.replace(style, '');
    if (!accent) return without;
    return without.includes(` ${property}="`)
      ? without.replace(new RegExp(` ${property}="[^"]*"`), ` ${property}="${accent}"`)
      : without.replace(/(\/?>)$/, ` ${property}="${accent}"$1`);
  });
}

/**
 * Applies the user's sidebar settings to an icon's source SVG, so the code they copy matches what they see.
 * The mask cut stays strokeWidth + 2, the same rule the components follow. No CSS variables are left in the output.
 */
export function customizeSvg(svg: string, { size, strokeWidth, color, accent, dim }: SvgSettings): string {
  let out = svg;
  if (size !== 20) out = out.replace('width="20" height="20" viewBox', `width="${size}" height="${size}" viewBox`);
  // Filled icons keep the drawn stroke, the same as the components.
  if (strokeWidth !== 1.5 && !/<svg[^>]*fill="currentColor"/.test(svg)) {
    out = out.replace('stroke-width="1.5"', `stroke-width="${strokeWidth}"`);
    out = out.replaceAll('stroke-width="3.5"', `stroke-width="${strokeWidth + 2}"`);
  }
  out = expandPaths(out, strokeWidth);
  out = resolveAccent(out, accent);
  // The opacity attribute beside it holds the value, so the variable is dropped and the chosen dim written in.
  out = out.replaceAll(' style="opacity: var(--azlan-icons-dim-opacity, 0.35)"', '');
  if (dim !== 0.35) out = out.replaceAll('opacity="0.35"', `opacity="${dim}"`);
  if (color) out = out.replaceAll('currentColor', color);
  return out;
}

/**
 * Gives the mask a fresh id each time the SVG is copied or downloaded, so pasting the same icon twice into one page
 * never leaves two elements with the same id (the second icon would use the first one's mask).
 */
export const withUniqueMaskId = (svg: string): string => {
  const suffix = Math.random().toString(36).slice(2, 7);
  return svg.replace(/(id="|url\(#)([a-z0-9-]+-cut)\b/g, `$1$2-${suffix}`);
};

export const usesAccent = (svg: string): boolean => svg.includes('--azlan-icons-accent');
export const usesDim = (svg: string): boolean => svg.includes('--azlan-icons-dim-opacity');
