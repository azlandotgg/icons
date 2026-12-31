import { type DefineSetupFnComponent, defineComponent, h, inject, type SVGAttributes, useId, type VNode } from 'vue';
import { type AzlanIconDefaults, defaultProps, ICON_DEFAULTS } from './provider';

type IconNode = readonly [tag: string, attrs: Readonly<Record<string, string>>, children?: readonly IconNode[]];

/** The icon's own props, plus every SVG attribute and event (`class`, `id`, `@click`…), which fall through to `<svg>`. */
export interface AzlanIconProps extends AzlanIconDefaults, Omit<SVGAttributes, keyof AzlanIconDefaults> {
  /** Accessible name. Unlabelled icons are hidden from assistive technology. */
  title?: string;
}

export type AzlanIcon = DefineSetupFnComponent<AzlanIconProps>;

const VIEWBOX_SIZE = 20;
const DRAWN_STROKE = 1.5;

type Expand = (path: string, stroke: number) => string;

interface RenderContext {
  stroke: number;
  expand?: Expand;
  maskId: string;
  /** Stroke plus a 1px gap on each side. */
  gapStrokeWidth: number;
}

function renderNodes(nodes: readonly IconNode[], ctx: RenderContext): VNode[] {
  return nodes.map(([tag, attrs, children]) => {
    const props: Record<string, unknown> = { ...attrs };
    if (typeof attrs.expand === 'string' && ctx.expand) {
      if (ctx.stroke !== DRAWN_STROKE) props.d = ctx.expand(attrs.expand, ctx.stroke);
      delete props.expand;
    }
    if (tag === 'mask') props.id = ctx.maskId;
    if (attrs.mask !== undefined) props.mask = `url(#${ctx.maskId})`;
    if (attrs['stroke-width'] === 'gap') props['stroke-width'] = ctx.gapStrokeWidth;
    return h(tag, props, children ? renderNodes(children, ctx) : undefined);
  });
}

/** @internal Used by the generated icon files. */
export function createIcon(
  name: string,
  fill: 'none' | 'currentColor',
  nodes: readonly IconNode[],
  expand?: Expand,
): AzlanIcon {
  return defineComponent(
    (props: AzlanIconProps, { attrs, slots }) => {
      const maskId = `azlan-icons-${useId().replace(/[^\w-]/g, '')}`;
      const defaults = inject(ICON_DEFAULTS, null);

      return () => {
        const d = defaults?.value ?? {};
        const size = props.size ?? d.size ?? VIEWBOX_SIZE;
        const absolute = props.absoluteStrokeWidth ?? d.absoluteStrokeWidth ?? false;
        const color = props.color ?? d.color;
        const accentColor = props.accentColor ?? d.accentColor;
        const dimOpacity = props.dimOpacity ?? d.dimOpacity;
        const style = {
          ...(color !== undefined && { color }),
          ...(accentColor !== undefined && { '--azlan-icons-accent': accentColor }),
          ...(dimOpacity !== undefined && { '--azlan-icons-dim-opacity': dimOpacity }),
        };
        const px = Number(size);
        const solid = fill === 'currentColor';
        const scale = !solid && absolute && px > 0 ? VIEWBOX_SIZE / px : 1;
        const stroke = solid ? DRAWN_STROKE : Number(props.strokeWidth ?? d.strokeWidth ?? DRAWN_STROKE) * scale;
        const labelled = Boolean(props.title || attrs['aria-label'] || attrs['aria-labelledby']);

        return h(
          'svg',
          {
            xmlns: 'http://www.w3.org/2000/svg',
            width: size,
            height: size,
            viewBox: `0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`,
            fill,
            stroke: 'currentColor',
            'stroke-width': stroke,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            ...(labelled ? { role: 'img' } : { 'aria-hidden': 'true' }),
            ...(Object.keys(style).length > 0 && { style }),
          },
          [
            ...(props.title ? [h('title', props.title)] : []),
            ...renderNodes(nodes, { maskId, stroke, expand, gapStrokeWidth: stroke + 2 * scale }),
            ...(slots.default?.() ?? []),
          ],
        );
      };
    },
    {
      name,
      props: { ...defaultProps, title: String },
    },
  );
}
