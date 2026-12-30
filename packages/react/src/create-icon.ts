import {
  type ComponentPropsWithoutRef,
  type CSSProperties,
  createElement,
  type ForwardRefExoticComponent,
  forwardRef,
  type ReactNode,
  type RefAttributes,
  useContext,
  useId,
} from 'react';
import { IconDefaultsContext } from './provider';

export type IconNode = readonly [
  tag: string,
  props: Readonly<Record<string, string | CSSProperties>>,
  children?: readonly IconNode[],
];

export interface AzlanIconProps extends ComponentPropsWithoutRef<'svg'> {
  /** Width and height. CSS width/height (e.g. Tailwind `size-6`) wins over this. @default 20 */
  size?: number | string;
  /** Outline icons only; filled icons keep their drawn 1.5. @default 1.5 */
  strokeWidth?: number | string;
  /** Keep the outline stroke width in screen pixels, whatever the size. @default false */
  absoluteStrokeWidth?: boolean;
  /** Icon color. Defaults to the inherited text color (`currentColor`). */
  color?: string;
  /** Color of modifiers. Sets `--azlan-icons-accent`; defaults to the icon color. */
  accentColor?: string;
  /** Opacity of the parts of a level icon that are off, like weak Wi-Fi arcs. Sets `--azlan-icons-dim-opacity`. @default 0.35 */
  dimOpacity?: number | string;
  /** Accessible name. Without a title (or aria-label) the icon is hidden from assistive tech. */
  title?: string;
}

export type AzlanIcon = ForwardRefExoticComponent<AzlanIconProps & RefAttributes<SVGSVGElement>>;

const VIEWBOX_SIZE = 20;
const DRAWN_STROKE = 1.5;

function varStyle(
  color: string | undefined,
  accentColor: string | undefined,
  dimOpacity: number | string | undefined,
  style: CSSProperties | undefined,
): CSSProperties | undefined {
  if (color === undefined && accentColor === undefined && dimOpacity === undefined) return style;
  return {
    ...(color !== undefined && { color }),
    ...(accentColor !== undefined && { '--azlan-icons-accent': accentColor }),
    ...(dimOpacity !== undefined && { '--azlan-icons-dim-opacity': dimOpacity }),
    ...style,
  } as CSSProperties;
}

type Expand = (path: string, stroke: number) => string;

interface RenderContext {
  stroke: number;
  expand?: Expand;
  maskId: string;
  /** Stroke plus a 1px gap on each side. */
  gapStrokeWidth: number;
}

function renderNodes(nodes: readonly IconNode[], ctx: RenderContext): ReactNode[] {
  return nodes.map(([tag, attrs, children], key) => {
    const props: Record<string, unknown> = { ...attrs, key };
    if (typeof attrs.expand === 'string' && ctx.expand) {
      if (ctx.stroke !== DRAWN_STROKE) props.d = ctx.expand(attrs.expand, ctx.stroke);
      delete props.expand;
    }
    if (tag === 'mask') props.id = ctx.maskId;
    if (attrs.mask !== undefined) props.mask = `url(#${ctx.maskId})`;
    if (attrs.strokeWidth === 'gap') props.strokeWidth = ctx.gapStrokeWidth;
    return createElement(tag, props, children ? renderNodes(children, ctx) : undefined);
  });
}

/** @internal Used by the generated icon files. */
export function createIcon(
  displayName: string,
  fill: 'none' | 'currentColor',
  nodes: readonly IconNode[],
  expand?: Expand,
): AzlanIcon {
  // biome-ignore lint/correctness/noComponentHookFactories: called once per icon at module level, never during render
  const Icon = forwardRef<SVGSVGElement, AzlanIconProps>(function AzlanIcon(
    {
      size: sizeProp,
      strokeWidth: strokeWidthProp,
      absoluteStrokeWidth: absoluteProp,
      color: colorProp,
      accentColor: accentProp,
      dimOpacity: dimProp,
      title,
      style,
      children,
      ...rest
    },
    ref,
  ) {
    // An icon's own prop wins, then the nearest provider, then the library default.
    const defaults = useContext(IconDefaultsContext);
    const size = sizeProp ?? defaults.size ?? 20;
    const strokeWidth = strokeWidthProp ?? defaults.strokeWidth ?? 1.5;
    const absoluteStrokeWidth = absoluteProp ?? defaults.absoluteStrokeWidth ?? false;
    const color = colorProp ?? defaults.color;
    const accentColor = accentProp ?? defaults.accentColor;
    const dimOpacity = dimProp ?? defaults.dimOpacity;
    const maskId = `azlan-icons-${useId().replace(/[^\w-]/g, '')}`;

    const px = Number(size);
    // Filled icons are solid shapes: like Heroicons and Tabler, they keep their drawn weight whatever the stroke props say.
    const solid = fill === 'currentColor';
    const scale = !solid && absoluteStrokeWidth && px > 0 ? VIEWBOX_SIZE / px : 1;
    const stroke = solid ? DRAWN_STROKE : Number(strokeWidth) * scale;
    const labelled = Boolean(title || rest['aria-label'] || rest['aria-labelledby']);

    return createElement(
      'svg',
      {
        ref,
        xmlns: 'http://www.w3.org/2000/svg',
        // Attributes, not inline style, so CSS width/height (e.g. Tailwind size-6) wins.
        width: size,
        height: size,
        viewBox: `0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`,
        fill,
        stroke: 'currentColor',
        strokeWidth: stroke,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        role: labelled ? 'img' : undefined,
        'aria-hidden': labelled ? undefined : true,
        // Via CSS color so strokes, fills and the accent fallback all follow it; the two variables only when set.
        style: varStyle(color, accentColor, dimOpacity, style),
        ...rest,
      },
      title ? createElement('title', null, title) : null,
      ...renderNodes(nodes, { maskId, stroke, expand, gapStrokeWidth: stroke + 2 * scale }),
      children,
    );
  });
  Icon.displayName = displayName;
  return Icon;
}
