const LINES = Array.from({ length: 21 }, (_, i) => i);

export function DraftingGrid({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M0 0h20v20h-20zM1 1v18h18v-18z" fill="var(--guide-soft)" fillRule="evenodd" />
      {LINES.map((i) => (
        <g key={i} stroke={i % 5 === 0 ? 'var(--grid-strong)' : 'var(--grid)'} vectorEffect="non-scaling-stroke">
          <line x1={i} y1={0} x2={i} y2={20} vectorEffect="non-scaling-stroke" />
          <line x1={0} y1={i} x2={20} y2={i} vectorEffect="non-scaling-stroke" />
        </g>
      ))}
      <rect
        x={1}
        y={1}
        width={18}
        height={18}
        fill="none"
        stroke="var(--guide)"
        strokeDasharray="4 3"
        vectorEffect="non-scaling-stroke"
        opacity={0.7}
      />
      <path d="M9.4 10h1.2M10 9.4v1.2" stroke="var(--guide)" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
