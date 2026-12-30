'use client';
import { animate } from 'motion/react';
import { useEffect, useRef } from 'react';
import { FlashField } from './flash-field';

function isInteractive(event: MouseEvent) {
  return event
    .composedPath()
    .some(
      (node) =>
        node instanceof Element &&
        node.matches(
          'a, button, input, select, textarea, label, summary, dialog, [contenteditable], [tabindex], [role="button"], [role="link"], [role="dialog"], [role="menu"], [role="tab"], [role="slider"]',
        ),
    );
}

// Lettering on a 100-unit baseline, with the library's bot as the dot over the i.
const a =
  'M3 52C4 36 16 28 36 28C56 28 66 37 66 55V100H47V90C43 98 34 102 23 102C9 102 0 94 0 81C0 67 10 61 28 59L47 57V54C47 46 43 42 35 42C27 42 23 46 21 52ZM47 69L33 71C24 72 19 75 19 81C19 86 23 89 30 89C40 89 47 83 47 74Z';
const n = 'M0 30H19V41C23 32 32 28 42 28C57 28 66 38 66 55V100H47V60C47 50 42 44 34 44C25 44 19 51 19 61V100H0Z';
export function StudioMark() {
  const mark = useRef<HTMLHeadingElement>(null);
  const bot = useRef<SVGGElement>(null);
  const head = useRef<SVGGElement>(null);

  useEffect(() => {
    const anchor = bot.current;
    const face = head.current;
    if (!anchor || !face) return;
    const origin = mark.current;
    if (!origin) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let settled = reduced.matches;
    const entrance = settled
      ? null
      : animate(0, 1, {
          type: 'spring',
          stiffness: 82,
          damping: 14.5,
          delay: 0.48,
          onUpdate(value) {
            origin.style.setProperty('--progress', String(value));
          },
          onComplete() {
            settled = true;
          },
        });
    const enabled = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    // Cache the resting position. Pointer events only update the target.
    let center: DOMMatrix | null = null;
    let frame = 0;
    let previous = 0;
    let x = 0,
      y = 0,
      targetX = 0,
      targetY = 0;
    function render(now: number) {
      const amount = 1 - Math.exp(-Math.min(40, now - previous) / 82);
      previous = now;
      x += (targetX - x) * amount;
      y += (targetY - y) * amount;
      const moving = Math.hypot(targetX - x, targetY - y) > 0.0005;
      if (!moving) {
        x = targetX;
        y = targetY;
      }
      const yaw = x * 0.48;
      const pitch = y * 0.42;
      face?.setAttribute(
        'transform',
        `matrix(${Math.cos(yaw)} ${-Math.sin(yaw) * Math.sin(pitch)} 0 ${Math.cos(pitch)} ${4.6 * Math.sin(yaw)} ${4.6 * Math.sin(pitch)})`,
      );
      frame = moving ? requestAnimationFrame(render) : 0;
    }
    function aim(horizontal: number, vertical: number) {
      targetX = horizontal;
      targetY = vertical;
      if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(render);
      }
    }
    const invalidate = () => {
      center = null;
    };
    const reset = () => aim(0, 0);
    function follow(event: PointerEvent) {
      if (!enabled.matches || event.pointerType !== 'mouse' || !anchor || !settled) return;
      center ??= anchor.getScreenCTM();
      if (!center) return;
      const dx = event.clientX - center.e;
      const dy = event.clientY - center.f;
      const distance = Math.hypot(dx, dy, 180);
      aim(dx / distance, dy / distance);
    }
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate);
    let releaseTimer: number | undefined;
    let pressedAt = 0;
    let activePointer: number | null = null;
    const press = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || isInteractive(event)) return;
      window.clearTimeout(releaseTimer);
      activePointer = event.pointerId;
      pressedAt = performance.now();
      face.setAttribute('data-pressed', '');
    };
    const release = (event: PointerEvent | FocusEvent) => {
      if (activePointer === null || ('pointerId' in event && event.pointerId !== activePointer)) return;
      activePointer = null;
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(
        () => face.removeAttribute('data-pressed'),
        Math.max(60, 185 - (performance.now() - pressedAt)),
      );
    };
    window.addEventListener('pointerdown', press, true);
    window.addEventListener('pointerup', release, true);
    window.addEventListener('pointercancel', release, true);
    window.addEventListener('blur', release);
    window.addEventListener('pointermove', follow);
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    enabled.addEventListener('change', reset);
    return () => {
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('resize', invalidate);
      cancelAnimationFrame(frame);
      entrance?.stop();
      window.clearTimeout(releaseTimer);
      window.removeEventListener('pointerdown', press, true);
      window.removeEventListener('pointerup', release, true);
      window.removeEventListener('pointercancel', release, true);
      window.removeEventListener('blur', release);
      window.removeEventListener('pointermove', follow);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      enabled.removeEventListener('change', reset);
    };
  }, []);

  return (
    <h1 className="flash-mark" ref={mark}>
      <span className="sr-only">azlan/icons</span>
      <FlashField />
      <svg viewBox="0 -216 685 319" fill="currentColor" fillRule="evenodd" aria-hidden="true">
        <path d={a} />
        <path transform="translate(72)" d="M0 30H60V44L24 85H61V100H-1V86L36 45H0Z" />
        <path d="M140 4H159V100H140Z" />
        <path transform="translate(166)" d={a} />
        <path transform="translate(240)" d={n} />
        <path d="M318.34 100L349 1H366L335.34 100Z" />
        <path d="M373 30H392V100H373Z" />
        <path
          transform="translate(399)"
          d="M69 57H51C50 48 44 43 36 43C26 43 20 51 20 65C20 79 26 87 36 87C44 87 50 82 51 73H69C67 91 55 102 35 102C14 102 0 87 0 65C0 43 14 28 35 28C55 28 67 39 69 57Z"
        />
        <path
          transform="translate(471)"
          d="M36 28C58 28 72 43 72 65C72 87 58 102 36 102C14 102 0 87 0 65C0 43 14 28 36 28ZM36 43C26 43 20 51 20 65C20 79 26 87 36 87C46 87 52 79 52 65C52 51 46 43 36 43Z"
        />
        <path transform="translate(549)" d={n} />
        <path
          transform="translate(620)"
          d="M63 51H45C44 45 39 41 31 41C24 41 19 44 19 49C19 53 24 55 33 56L43 58C58 61 65 67 65 79C65 93 52 102 32 102C12 102 1 94 0 78H18C19 85 25 89 33 89C41 89 46 86 46 81C46 76 42 74 33 72L22 70C8 69 1 62 1 51C1 37 14 28 32 28C51 28 62 36 63 51Z"
        />
        <g className="studio-flight" transform="translate(382.5 13.5)">
          <circle className="studio-dot" r="10" />
          <g ref={bot} className="studio-bot">
            <g transform="scale(1.75) translate(-10 -10)">
              <path d="M11.89 2.65A11.62 11.62 0 0 0 8.11 2.65A9.16 9.16 0 0 0 6.42 3.09A7.66 7.66 0 0 0 4.95 3.82A7 7 0 0 0 2.74 6.07A7.8 7.8 0 0 0 2.05 7.53A9.31 9.31 0 0 0 1.64 9.19A11.6 11.6 0 0 0 1.5 11L1.5 11.75A8.92 8.92 0 0 0 1.59 13.07A5.91 5.91 0 0 0 1.88 14.23Q2.28 15.32 3.12 16.02A4.38 4.38 0 0 0 4.04 16.6A5.85 5.85 0 0 0 5.13 16.98A8.75 8.75 0 0 0 6.36 17.19A13.84 13.84 0 0 0 7.75 17.25L12.25 17.25A13.83 13.83 0 0 0 13.64 17.19A8.75 8.75 0 0 0 14.87 16.98A5.84 5.84 0 0 0 15.96 16.6A4.38 4.38 0 0 0 16.88 16.02Q17.72 15.32 18.12 14.23A5.91 5.91 0 0 0 18.41 13.07A8.93 8.93 0 0 0 18.5 11.75L18.5 11A11.59 11.59 0 0 0 18.36 9.19A9.3 9.3 0 0 0 17.95 7.53A7.8 7.8 0 0 0 17.26 6.07A7 7 0 0 0 15.05 3.82A7.67 7.67 0 0 0 13.58 3.09A9.17 9.17 0 0 0 11.89 2.65Z" />
              <g transform="translate(10 10.25)">
                <g ref={head} className="studio-head">
                  <rect x="-5" y="-3" width="10" height="6" rx="3" fill="var(--bg)" stroke="none" />
                  <g className="studio-eyes" stroke="none">
                    <rect x="-2.75" y="-1.5" width="1.5" height="3" rx=".75" />
                    <rect x="1.25" y="-1.5" width="1.5" height="3" rx=".75" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </h1>
  );
}
