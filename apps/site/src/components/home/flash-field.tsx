'use client';

import { useEffect, useRef } from 'react';

function filaments(ctx: CanvasRenderingContext2D) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(width / 900, height / 540);
  ctx.globalCompositeOperation = 'lighter';
  const path = new Path2D();
  for (let arm = 0; arm < 15; arm++) {
    const angle = arm * 2.4;
    for (let strand = 0; strand < 8; strand++) {
      const offset = (strand - 3.5) / 8;
      for (let r = 0; r < 540; r += 1.5) {
        const phase = r / 60 + angle * 5;
        const spread = offset * (0.15 + 0.12 * Math.sin(phase * 1.7));
        const twist =
          angle +
          0.23 * Math.sin(phase) +
          spread +
          0.041 * Math.sin(phase * 3.3 + offset) +
          0.009 * Math.sin(phase * 12 + strand);
        const x = r * Math.cos(twist);
        const y = r * Math.sin(twist) * 0.76;
        if (r === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
    }
  }
  for (const [line, opacity] of [
    [14, 0.009],
    [4, 0.03],
    [0.85, 0.25],
  ] as const) {
    ctx.lineWidth = line;
    ctx.strokeStyle = `rgba(181,235,117,${opacity})`;
    ctx.stroke(path);
  }
  ctx.restore();
}

export function FlashField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) filaments(ctx);
  }, []);
  return (
    <span className="flash-field" aria-hidden="true">
      <canvas ref={ref} width={1440} height={864} />
    </span>
  );
}
