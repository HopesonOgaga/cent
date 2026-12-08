import { useEffect, useRef } from 'react';

interface EmberCanvasProps {
  count: number;
  className?: string;
}

interface Ember {
  x: number;
  y: number;
  radius: number;
  rise: number;
  drift: number;
  life: number;
  maxLife: number;
  phase: number;
}

const CREAM = '225, 220, 201';

function createEmber(width: number, height: number, anywhere: boolean): Ember {
  return {
    x: width * (0.2 + Math.random() * 0.6),
    y: anywhere ? Math.random() * height : height + Math.random() * 20,
    radius: 0.6 + Math.random() * 1.6,
    rise: 0.25 + Math.random() * 0.55,
    drift: (Math.random() - 0.5) * 0.15,
    life: anywhere ? Math.random() * 300 : 0,
    maxLife: 260 + Math.random() * 280,
    phase: Math.random() * 1000,
  };
}

/**
 * Slow cream embers rising from the bottom. Pauses when off-screen,
 * caps device pixel ratio at 2, and cleans up on unmount.
 */
export function EmberCanvas({ count, className }: EmberCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let frameId = 0;
    let running = false;
    let last = performance.now();

    const resize = (): void => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const embers: Ember[] = Array.from({ length: count }, () => createEmber(width, height, true));

    const draw = (now: number): void => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        if (!e) continue;
        e.life += dt;
        e.y -= e.rise * dt;
        e.x += (Math.sin((e.life + e.phase) * 0.02) * 0.25 + e.drift) * dt;

        const t = e.life / e.maxLife;
        if (t >= 1 || e.y < -10) {
          embers[i] = createEmber(width, height, false);
          continue;
        }

        const alpha = Math.sin(Math.PI * t) * 0.75;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${CREAM}, ${alpha * 0.18})`;
        ctx.arc(e.x, e.y, e.radius * 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = `rgba(${CREAM}, ${alpha})`;
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      frameId = requestAnimationFrame(draw);
    };

    const start = (): void => {
      if (running) return;
      running = true;
      last = performance.now();
      frameId = requestAnimationFrame(draw);
    };
    const stop = (): void => {
      running = false;
      cancelAnimationFrame(frameId);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const visibility = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) start();
      else stop();
    });
    visibility.observe(canvas);

    return () => {
      stop();
      resizeObserver.disconnect();
      visibility.disconnect();
    };
  }, [count]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
