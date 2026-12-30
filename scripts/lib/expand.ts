/**
 * Expand a clockwise, straight-sided SVG polygon (absolute M/L, closed with Z)
 * by half the stroke. A single fill keeps a translucent accent uniform, including
 * at the edges. Only use for shapes that stay simple over the stroke range.
 */
export function expandPolygon(path: string, stroke: number): string {
  if (stroke <= 0) return path;
  const points = path
    .slice(1, -1)
    .split('L')
    .map((pair) => {
      const [x, y] = pair.split(' ').map(Number);
      return { x: x ?? NaN, y: y ?? NaN };
    });
  const normal = (i: number) => {
    const from = points[i];
    const next = points[(i + 1) % points.length];
    if (!from || !next) throw new Error('Invalid polygon');
    const { x, y } = from;
    const length = Math.hypot(next.x - x, next.y - y);
    return { x: (next.y - y) / length, y: (x - next.x) / length };
  };
  const r = stroke / 2;
  const round = (n: number) => Math.round(n * 100) / 100;
  const outline = points
    .map(({ x, y }, i) => {
      const a = normal((i + points.length - 1) % points.length);
      const b = normal(i);
      const at = (dx: number, dy: number) => `${round(x + r * dx)} ${round(y + r * dy)}`;
      const start = i ? 'L' : 'M';
      // Outside corners follow a round join. Inside corners meet at the intersection of the offsets.
      if (a.x * b.y > a.y * b.x) return `${start}${at(a.x, a.y)}A${r} ${r} 0 0 1 ${at(b.x, b.y)}`;
      const divisor = 1 + a.x * b.x + a.y * b.y;
      return start + at((a.x + b.x) / divisor, (a.y + b.y) / divisor);
    })
    .join('');
  return `${outline}Z`;
}
