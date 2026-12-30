import { createRequire } from 'node:module';
import type { CanvasKit, Path } from 'canvaskit-wasm';
import { type INode, parse } from 'svgson';
import { IconError } from './parse.ts';

// Filled icons ship as pure fill shapes with a fixed weight: every stroke is turned into area at the drawn 1.5,
// masks are applied, and each paint layer becomes one path. Overlaps are painted once, so translucent colors
// never darken a join, and the stroke props cannot change the shape.

const require = createRequire(import.meta.url);
let kit: Promise<CanvasKit> | undefined;
const canvasKit = (): Promise<CanvasKit> => {
  kit ??= (require('canvaskit-wasm') as () => Promise<CanvasKit>)();
  return kit;
};

const ACCENT = 'fill: var(--azlan-icons-accent, currentColor)';
const WHITE = new Set(['#fff', '#ffffff', 'white']);
const SHAPES = new Set(['g', 'mask', 'path', 'circle', 'rect', 'line']);

interface Paint {
  fill: string;
  stroke: string;
  strokeWidth: number;
}

interface Layer {
  /** Attributes written on the output path, besides `d`. */
  attrs: Record<string, string>;
  area: Path | null;
}

export async function flattenFilled(source: string): Promise<string> {
  const svg = await parse(source);
  if (svg.attributes.fill !== 'currentColor') return source;
  const CK = await canvasKit();

  const union = (a: Path | null, b: Path | null): Path | null =>
    a && b ? CK.Path.MakeFromOp(a, b, CK.PathOp.Union) : (a ?? b);
  const minus = (a: Path | null, b: Path | null): Path | null =>
    a && b ? CK.Path.MakeFromOp(a, b, CK.PathOp.Difference) : a;
  const within = (a: Path | null, b: Path | null): Path | null =>
    a && b ? CK.Path.MakeFromOp(a, b, CK.PathOp.Intersect) : null;

  const num = (node: INode, key: string) => Number(node.attributes[key] ?? 0);
  const outline = (node: INode): Path | null => {
    const b = new CK.PathBuilder();
    switch (node.name) {
      case 'path': {
        const path = CK.Path.MakeFromSVGString(node.attributes.d ?? '');
        if (!path) throw new IconError(`path data could not be read: "${node.attributes.d}"`);
        return path;
      }
      case 'circle':
        b.addCircle(num(node, 'cx'), num(node, 'cy'), num(node, 'r'));
        break;
      case 'rect': {
        const rect = CK.XYWHRect(num(node, 'x'), num(node, 'y'), num(node, 'width'), num(node, 'height'));
        const rx = num(node, 'rx') || num(node, 'ry');
        if (rx > 0) b.addRRect(CK.RRectXY(rect, rx, num(node, 'ry') || rx));
        else b.addRect(rect);
        break;
      }
      case 'line':
        b.moveTo(num(node, 'x1'), num(node, 'y1'));
        b.lineTo(num(node, 'x2'), num(node, 'y2'));
        break;
      case 'g':
      case 'mask':
        return null;
      default:
        // Anything else would be dropped silently and ship as a missing shape.
        throw new IconError(`<${node.name}> is not supported in a filled icon`);
    }
    return b.detach();
  };

  const paintOf = (node: INode, parent: Paint): Paint => ({
    fill: node.attributes.fill ?? parent.fill,
    stroke: node.attributes.stroke ?? parent.stroke,
    strokeWidth: node.attributes['stroke-width'] ? Number(node.attributes['stroke-width']) : parent.strokeWidth,
  });
  /** Fill area then stroke area, in paint order, each with the color it is painted in. */
  const areas = (node: INode, paint: Paint): [Path, string][] => {
    const raw = outline(node);
    if (!raw) return [];
    const shape = withoutConics(CK, raw);
    const out: [Path, string][] = [];
    if (paint.fill !== 'none') {
      const filled = shape.copy();
      if (node.attributes['fill-rule'] === 'evenodd') filled.setFillType(CK.FillType.EvenOdd);
      out.push([filled, paint.fill]);
    }
    if (paint.stroke !== 'none') {
      const stroke = (path: Path) =>
        path.makeStroked({
          width: paint.strokeWidth,
          // The icons are tiny: without a high resolution scale the stroker cuts corners by up to 0.2 units.
          precision: 1000,
          cap: CK.StrokeCap.Round,
          join: CK.StrokeJoin.Round,
        });
      // Lines that meet at a point put their round ends and joins on the same circle there. Stroked together, the
      // path ops that apply a mask leave a sliver where those coincide; stroked one by one and merged, they don't.
      const lines = contours(CK, shape);
      const points = lines.map((line) => pointsOf(CK, line));
      const meet = points.some((a, i) => points.some((b, j) => i < j && a.some((p) => b.some((q) => close(p, q)))));
      const stroked = meet ? lines.map(stroke).reduce<Path | null>((all, one) => union(all, one), null) : stroke(shape);
      if (stroked) out.push([stroked, paint.stroke]);
    }
    return out;
  };

  const rootPaint: Paint = {
    fill: 'currentColor',
    stroke: svg.attributes.stroke ?? 'none',
    strokeWidth: Number(svg.attributes['stroke-width'] ?? 1.5),
  };
  const masks = new Map<string, INode>();
  const collectMasks = (node: INode) => {
    if (node.name === 'mask' && node.attributes.id) masks.set(node.attributes.id, node);
    for (const child of node.children) collectMasks(child);
  };
  collectMasks(svg);

  /** Luminance masks here are black and white only: white keeps, black cuts, in document order. */
  const maskRegion = (mask: INode): Path | null => {
    let region: Path | null = null;
    const walk = (node: INode, parent: Paint) => {
      const paint = paintOf(node, parent);
      for (const [area, color] of areas(node, paint)) {
        region = WHITE.has(color.toLowerCase()) ? union(region, area) : minus(region, area);
      }
      for (const child of elements(node)) walk(child, paint);
    };
    for (const child of elements(mask)) walk(child, rootPaint);
    return region;
  };

  const layers = new Map<string, Layer>();
  const layerFor = (node: INode): Layer => {
    const style = node.attributes.style ?? '';
    const opacity = node.attributes.opacity ?? '';
    const key = style.includes('--azlan-icons-accent')
      ? 'accent'
      : style || opacity
        ? `dim:${opacity}|${style}`
        : 'base';
    let layer = layers.get(key);
    if (!layer) {
      const attrs: Record<string, string> = { stroke: 'none' };
      if (key === 'accent') Object.assign(attrs, { fill: 'currentColor', style: ACCENT });
      else if (key !== 'base') {
        if (node.attributes.opacity) attrs.opacity = node.attributes.opacity;
        if (style) attrs.style = style;
      }
      layer = { attrs, area: null };
      layers.set(key, layer);
    }
    return layer;
  };

  const visit = (node: INode, parent: Paint, clip: Path | null, clipped: boolean) => {
    if (!SHAPES.has(node.name)) throw new IconError(`<${node.name}> is not supported in a filled icon`);
    if (node.name === 'mask') return;
    const paint = paintOf(node, parent);
    let region = clip;
    let isClipped = clipped;
    const ref = node.attributes.mask?.match(/^url\(#(.+)\)$/)?.[1];
    if (ref) {
      const mask = masks.get(ref);
      if (!mask) throw new IconError(`mask "${ref}" not found`);
      const own = maskRegion(mask);
      region = isClipped ? within(region, own) : own;
      isClipped = true;
    }
    for (const [area] of areas(node, paint)) {
      const layer = layerFor(node);
      const painted = isClipped ? within(area, region) : area;
      // Paint order: what is painted now covers every other layer below it, so every pixel is painted once.
      for (const other of layers.values()) if (other !== layer) other.area = minus(other.area, painted);
      layer.area = union(layer.area, painted);
    }
    for (const child of elements(node)) visit(child, paint, region, isClipped);
  };
  for (const child of elements(svg)) visit(child, rootPaint, null, false);

  const start = source.indexOf('<svg');
  const root = source.slice(start, source.indexOf('>', start) + 1);
  for (const layer of layers.values()) if (layer.area) layer.area = withoutDust(CK, layer.area);
  const body = [...layers.values()]
    .filter((layer) => layer.area && !layer.area.isEmpty())
    .map((layer) => {
      const area = layer.area as Path;
      const attrs: Record<string, string> = { d: toPathData(CK, area), ...layer.attrs };
      if (area.getFillType() === CK.FillType.EvenOdd) attrs['fill-rule'] = 'evenodd';
      return `<path ${Object.entries(attrs)
        .map(([k, v]) => `${k}="${v}"`)
        .join(' ')}/>`;
    });
  return `${root}\n  ${body.join('')}\n</svg>`;
}

const elements = (node: INode): INode[] => node.children.filter((c) => c.type === 'element');

type Point = [number, number];
const fmt = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
};
const close = (a: Point, b: Point, tolerance = 0.01) => Math.hypot(a[0] - b[0], a[1] - b[1]) < tolerance;

/**
 * The circle a curve piece was cut from, if it was one: the normals at both ends meet at its centre, and the end
 * and the middle sit on the same radius within a hair (a quad standing in for an arc bulges by up to 0.4% of r).
 */
function circleOf(p0: Point, c0: Point, c3: Point, p3: Point, m: Point): { center: Point; r: number } | null {
  const n0: Point = [-(c0[1] - p0[1]), c0[0] - p0[0]];
  const n3: Point = [-(p3[1] - c3[1]), p3[0] - c3[0]];
  const det = n0[0] * -n3[1] - n0[1] * -n3[0];
  if (Math.abs(det) < 1e-9) return null;
  const s = ((p3[0] - p0[0]) * -n3[1] - (p3[1] - p0[1]) * -n3[0]) / det;
  const center: Point = [p0[0] + s * n0[0], p0[1] + s * n0[1]];
  const dist = (p: Point) => Math.hypot(p[0] - center[0], p[1] - center[1]);
  const r = dist(p0);
  return r < 100 && Math.abs(dist(p3) - r) < 0.02 && Math.abs(dist(m) - r) < 0.005 * r + 0.01 ? { center, r } : null;
}

/** The same path with every conic as a cubic: Skia's stroker offsets cubics precisely but conics only roughly. */
function withoutConics(CK: CanvasKit, path: Path): Path {
  const read = reader(path.toCmds());
  const out: number[] = [];
  let at: Point = [0, 0];
  while (!read.done()) {
    const verb = read.next();
    if (verb === CK.CONIC_VERB) {
      const c = read.point();
      const end = read.point();
      const w = read.next();
      const k = (4 * w) / (3 * (1 + w));
      const lerp = (from: Point, t: number): number[] => [
        from[0] + t * (c[0] - from[0]),
        from[1] + t * (c[1] - from[1]),
      ];
      out.push(CK.CUBIC_VERB, ...lerp(at, k), ...lerp(end, k), ...end);
      at = end;
    } else {
      const count = verb === CK.CLOSE_VERB ? 0 : verb === CK.QUAD_VERB ? 2 : verb === CK.CUBIC_VERB ? 3 : 1;
      out.push(verb);
      for (let n = 0; n < count; n++) {
        at = read.point();
        out.push(...at);
      }
    }
  }
  return CK.Path.MakeFromCmds(out) ?? path;
}

/** Each contour of a path as a path of its own, or the whole path as one if a contour cannot be rebuilt. */
function contours(CK: CanvasKit, path: Path): Path[] {
  const cmds = path.toCmds();
  const out: Path[] = [];
  let start = 0;
  let failed = false;
  const cut = (end: number) => {
    if (end > start) {
      const piece = CK.Path.MakeFromCmds(Array.from(cmds.subarray(start, end)));
      if (piece) out.push(piece);
      else failed = true;
    }
    start = end;
  };
  for (let i = 0; i < cmds.length; ) {
    const verb = cmds[i];
    if (verb === CK.MOVE_VERB) cut(i);
    const points =
      verb === CK.CLOSE_VERB ? 0 : verb === CK.QUAD_VERB || verb === CK.CONIC_VERB ? 2 : verb === CK.CUBIC_VERB ? 3 : 1;
    i += 1 + points * 2 + (verb === CK.CONIC_VERB ? 1 : 0);
  }
  cut(cmds.length);
  return failed ? [path] : out;
}

/** The points a contour passes through: its ends and every corner, where a round cap or join can sit. */
function pointsOf(CK: CanvasKit, line: Path): Point[] {
  const read = reader(line.toCmds());
  const out: Point[] = [];
  while (!read.done()) {
    const verb = read.next();
    if (verb === CK.CLOSE_VERB) continue;
    const count = verb === CK.QUAD_VERB || verb === CK.CONIC_VERB ? 2 : verb === CK.CUBIC_VERB ? 3 : 1;
    for (let n = 0; n < count; n++) {
      const at = read.point();
      if (n === count - 1) out.push(at);
    }
    if (verb === CK.CONIC_VERB) read.next();
  }
  return out;
}

/** The path without dust: contours under 0.05 across, which path ops leave where two outlines touch. */
function withoutDust(CK: CanvasKit, path: Path): Path {
  const all = contours(CK, path);
  const kept = all.filter((piece) => {
    const [x0, y0, x1, y1] = Array.from(piece.computeTightBounds()) as [number, number, number, number];
    return x1 - x0 >= 0.05 || y1 - y0 >= 0.05;
  });
  if (kept.length === all.length) return path;
  if (!kept.length) return new CK.PathBuilder().detach();
  const clean = CK.Path.MakeFromCmds(kept.flatMap((piece) => Array.from(piece.toCmds())));
  if (!clean) return path;
  clean.setFillType(path.getFillType());
  return clean;
}

function reader(cmds: Float32Array) {
  let i = 0;
  const next = (): number => cmds[i++] as number;
  return { done: () => i >= cmds.length, next, point: (): Point => [next(), next()] };
}

/** SVG path data with circular pieces written back as arcs, so the output stays short and exact. */
function toPathData(CK: CanvasKit, path: Path): string {
  const read = reader(path.toCmds());
  const out: string[] = [];
  let at: Point = [0, 0];
  let arc: { start: Point; center: Point; r: number; pieces: number; sweep: number; end: Point } | null = null;
  const flush = () => {
    if (!arc) return;
    const { sweep, end } = arc;
    // Each piece only estimates the circle; radii in this set sit on the 0.25 grid, so snap when close.
    const snapped = Math.round(arc.r * 4) / 4;
    const r = Math.abs(snapped - arc.r) < 0.04 ? snapped : arc.r;
    const flag = sweep > 0 ? 1 : 0;
    if (Math.abs(sweep) > 359.5) {
      // A full turn needs two arcs. Rounded ends can sit a hair closer than the diameter: with the full radius,
      // the halves then meet in points (an oval) or swing round an off-centre point. A radius no bigger than half
      // of either rounded chord makes SVG draw two exact half circles, centred within rounding of the true centre.
      const mid: Point = [2 * arc.center[0] - end[0], 2 * arc.center[1] - end[1]];
      const rounded = (p: Point): Point => [Number(fmt(p[0])), Number(fmt(p[1]))];
      const chord = (a: Point, b: Point) =>
        Math.hypot(rounded(a)[0] - rounded(b)[0], rounded(a)[1] - rounded(b)[1]) / 2;
      const half = Math.min(chord(arc.start, mid), chord(mid, end));
      const rr = fmt(Math.min(r, Math.floor(half * 100) / 100));
      out.push(`A${rr} ${rr} 0 0 ${flag} ${fmt(mid[0])} ${fmt(mid[1])}`);
      out.push(`A${rr} ${rr} 0 0 ${flag} ${fmt(end[0])} ${fmt(end[1])}`);
      arc = null;
      return;
    }
    const large = Math.abs(sweep) > 180 && Math.abs(sweep) <= 359.5 ? 1 : 0;
    out.push(`A${fmt(r)} ${fmt(r)} 0 ${large} ${flag} ${fmt(end[0])} ${fmt(end[1])}`);
    arc = null;
  };
  /** A curve piece: written as part of an arc when it is circular, else as itself. */
  const curve = (c0: Point, c3: Point, end: Point, m: Point, literal: string) => {
    const circle = circleOf(at, c0, c3, end, m);
    if (circle) {
      const a0 = Math.atan2(at[1] - circle.center[1], at[0] - circle.center[0]);
      const a3 = Math.atan2(end[1] - circle.center[1], end[0] - circle.center[0]);
      const cross = (c0[0] - at[0]) * (end[1] - c3[1]) - (c0[1] - at[1]) * (end[0] - c3[0]);
      let delta = ((a3 - a0) * 180) / Math.PI;
      if (cross > 0 && delta < 0) delta += 360;
      if (cross < 0 && delta > 0) delta -= 360;
      if (
        arc &&
        close(arc.center, circle.center, 0.015 * circle.r + 0.03) &&
        Math.abs(arc.r - circle.r) < 0.012 * circle.r + 0.02 &&
        Math.sign(arc.sweep) === Math.sign(delta)
      ) {
        const n = arc.pieces;
        arc.r = (arc.r * n + circle.r) / (n + 1);
        arc.center = [
          (arc.center[0] * n + circle.center[0]) / (n + 1),
          (arc.center[1] * n + circle.center[1]) / (n + 1),
        ];
        arc.pieces += 1;
        arc.sweep += delta;
        arc.end = end;
      } else {
        flush();
        arc = { start: at, center: circle.center, r: circle.r, pieces: 1, sweep: delta, end };
      }
    } else {
      flush();
      out.push(literal);
    }
    at = end;
  };
  while (!read.done()) {
    const verb = read.next();
    const pt = read.point;
    if (verb === CK.MOVE_VERB || verb === CK.LINE_VERB) {
      flush();
      at = pt();
      out.push(`${verb === CK.MOVE_VERB ? 'M' : 'L'}${fmt(at[0])} ${fmt(at[1])}`);
    } else if (verb === CK.QUAD_VERB || verb === CK.CONIC_VERB) {
      const c = pt();
      const end = pt();
      const w = verb === CK.CONIC_VERB ? read.next() : 1;
      const m: Point = [(at[0] + 2 * w * c[0] + end[0]) / (2 + 2 * w), (at[1] + 2 * w * c[1] + end[1]) / (2 + 2 * w)];
      curve(c, c, end, m, `Q${fmt(c[0])} ${fmt(c[1])} ${fmt(end[0])} ${fmt(end[1])}`);
    } else if (verb === CK.CUBIC_VERB) {
      const c1 = pt();
      const c2 = pt();
      const end = pt();
      const m: Point = [(at[0] + 3 * c1[0] + 3 * c2[0] + end[0]) / 8, (at[1] + 3 * c1[1] + 3 * c2[1] + end[1]) / 8];
      curve(c1, c2, end, m, `C${[...c1, ...c2, ...end].map(fmt).join(' ')}`);
    } else if (verb === CK.CLOSE_VERB) {
      flush();
      out.push('Z');
    }
  }
  flush();
  return out.join('');
}
