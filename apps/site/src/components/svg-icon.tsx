'use client';

// Render trusted local SVGs without loading the entire React icon package.
import type { AzlanIcon, AzlanIconProps } from '@azlan-icons/react';
import { useId } from 'react';
import { expandPaths } from '@/lib/icons/svg';

export function svgIcon(source: string): AzlanIcon {
  return ((props: AzlanIconProps) => <SvgIcon source={source} {...props} />) as AzlanIcon;
}

function SvgIcon({
  source,
  size = 20,
  strokeWidth = 1.5,
  color,
  style,
  className,
}: AzlanIconProps & { source: string }) {
  const fill = /<svg[^>]*fill="currentColor"/.test(source) ? 'currentColor' : 'none';
  const body = source.slice(source.indexOf('>') + 1, source.lastIndexOf('</svg>'));

  const id = `svg-${useId().replace(/[^\w-]/g, '')}`;
  // Same as the components: filled icons keep the drawn stroke.
  const stroke = fill === 'currentColor' ? 1.5 : Number(strokeWidth);
  // Same mask rule as the components: cuts are stroke + 2.
  const inner = expandPaths(body, stroke)
    .replaceAll('stroke-width="3.5"', `stroke-width="${stroke + 2}"`)
    .replace(/(mask id="|url\(#)[a-z0-9-]+-cut/g, `$1${id}`);
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill={fill}
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={color ? { color, ...style } : style}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: the site's own icon files
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}
