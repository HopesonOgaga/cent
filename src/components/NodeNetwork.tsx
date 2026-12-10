import { useRef } from 'react';
import { useGSAP, ScrollTrigger } from '../lib/gsap';
import { useMotionMode } from '../hooks/useMotionMode';

const NODE_COUNT = 34;
const LINKS_PER_NODE = 2;

interface NetNode {
  x: number;
  y: number;
  phase: number;
}

/** Small seeded random, so the network looks the same on every visit. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildNetwork(): { nodes: NetNode[]; edges: Array<[number, number]> } {
  const rand = seeded(7);
  const nodes: NetNode[] = Array.from({ length: NODE_COUNT }, () => ({
    x: 0.04 + rand() * 0.92,
    y: 0.06 + rand() * 0.8,
    phase: rand() * Math.PI * 2,
  }));
  const seen = new Set<string>();
  const edges: Array<[number, number]> = [];
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 }))
      .filter(({ j }) => j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, LINKS_PER_NODE)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) return;
        seen.add(key);
        edges.push([i, j]);
      });
  });
  // Connect from left to right, like the herd crossing the frame.
  edges.sort((e, f) => {
    const mid = (k: [number, number]): number => ((nodes[k[0]]?.x ?? 0) + (nodes[k[1]]?.x ?? 0)) / 2;
    return mid(e) - mid(f);
  });
  return { nodes, edges };
}

const NETWORK = buildNetwork();

function NetworkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const section = canvas?.closest('section');
    if (!canvas || !ctx || !section) return;

    let width = 0;
    let height = 0;
    let target = 0; // scroll progress 0–1
    let shown = 0; // eased progress
    let raf = 0;
    let visible = false;

    const resize = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const point = (n: NetNode, t: number): [number, number] => [
      n.x * width + Math.sin(t * 0.00035 + n.phase) * 5,
      n.y * height + Math.cos(t * 0.0003 + n.phase) * 4,
    ];

    const draw = (t: number): void => {
      shown += (target - shown) * 0.06;
      ctx.clearRect(0, 0, width, height);
      const { nodes, edges } = NETWORK;
      const exact = shown * edges.length;
      const full = Math.floor(exact);
      const active = new Set<number>();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      edges.forEach(([a, b], i) => {
        if (i > full) return;
        const na = nodes[a];
        const nb = nodes[b];
        if (!na || !nb) return;
        const [ax, ay] = point(na, t);
        const [bx, by] = point(nb, t);
        const f = i < full ? 1 : exact - full; // the newest link grows in
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f);
        active.add(a);
        if (f > 0.98) active.add(b);
      });
      ctx.stroke();

      nodes.forEach((n, i) => {
        const [x, y] = point(n, t);
        ctx.fillStyle = active.has(i) ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.14)';
        ctx.beginPath();
        ctx.arc(x, y, active.has(i) ? 2.4 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const loop = (t: number): void => {
      draw(t);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top 70%',
      end: '+=170%',
      onUpdate: (self) => {
        target = self.progress;
      },
    });

    // Paused whenever it is off screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    return () => {
      st.kill();
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  });

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

/**
 * A sparse network of people (nodes) over the herd video, connecting as
 * you scroll through the section. Desktop with motion only.
 */
export function NodeNetwork() {
  const mode = useMotionMode();
  return mode === 'desktop' ? <NetworkCanvas /> : null;
}
