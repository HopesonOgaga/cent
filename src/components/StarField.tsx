import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { BufferGeometry, Color, Float32BufferAttribute, NormalBlending, type Group, type ShaderMaterial } from 'three';
import { scrollState } from '../lib/scrollStore';
import { useMotionMode } from '../hooks/useMotionMode';

const INK = new Color('#0e0e0c');
const MILK = new Color('#f7f3ea');

/** Depth of the star volume; stars wrap around it, so the flight never ends. */
const DEPTH = 70;
/** How far the camera travels through the stars over the whole page. */
const TRAVEL = 150;
const SPREAD = 46;

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;

  uniform float uTime;
  uniform float uTravel;
  uniform float uStretch;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform float uDepth;
  uniform float uAspect;
  uniform float uTwinkle;

  varying vec2 vDir;
  varying float vHead;
  varying float vLen;
  varying float vAlpha;

  void main() {
    // Move the stars toward the camera and wrap them, which reads as a
    // camera dolly through an endless field.
    float z = mod(position.z + uTravel, uDepth) - uDepth;
    vec4 mv = modelViewMatrix * vec4(position.xy, z, 1.0);
    vec4 clip = projectionMatrix * mv;
    gl_Position = clip;

    float depth = -mv.z;
    float base = clamp(aSize * uSizeScale * 70.0 / depth, 0.9, 9.0) * uPixelRatio;

    // Screen-space direction from the centre: the streak trails behind it.
    vec2 ndc = clip.xy / clip.w;
    vec2 screen = ndc * vec2(uAspect, 1.0);
    float r = length(screen);
    vDir = r > 0.0001 ? screen / r : vec2(0.0, 1.0);

    float near = clamp(14.0 / depth, 0.25, 1.6);
    float streak = min(uStretch * (0.25 + r) * 60.0 * near, 90.0) * uPixelRatio;

    float size = max(base, base + 2.0 * streak);
    gl_PointSize = size;
    vHead = base / size;
    vLen = streak / size;

    float twinkle = mix(1.0, 0.62 + 0.38 * sin(uTime * (0.6 + aSeed * 1.6) + aSeed * 40.0), uTwinkle);
    float fade = smoothstep(uDepth, uDepth * 0.72, depth) * smoothstep(0.4, 3.0, depth);
    vAlpha = twinkle * fade;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  varying vec2 vDir;
  varying float vHead;
  varying float vLen;
  varying float vAlpha;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    p.y = -p.y;

    // Distance to a segment from the star's centre back toward the screen centre.
    vec2 b = -vDir * vLen;
    float h = vLen > 0.0001 ? clamp(dot(p, b) / dot(b, b), 0.0, 1.0) : 0.0;
    float d = length(p - b * h);

    float radius = vHead * 0.5;
    float core = 1.0 - smoothstep(radius * 0.35, radius, d);
    float tail = mix(1.0, 1.0 - h * 0.85, step(0.0001, vLen));

    float alpha = core * tail * vAlpha * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

interface StarsProps {
  count: number;
  animate: boolean;
}

function createGeometry(count: number): BufferGeometry {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() * 2 - 1) * SPREAD;
    positions[i * 3 + 1] = (Math.random() * 2 - 1) * SPREAD * 0.7;
    positions[i * 3 + 2] = -Math.random() * DEPTH;
    // Mostly tiny specks, a few brighter stars.
    sizes[i] = 0.55 + Math.pow(Math.random(), 3) * 1.4;
    seeds[i] = Math.random();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('aSize', new Float32BufferAttribute(sizes, 1));
  geometry.setAttribute('aSeed', new Float32BufferAttribute(seeds, 1));
  return geometry;
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function Stars({ count, animate }: StarsProps) {
  const group = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const smooth = useRef({ travel: 0, stretch: 0, night: scrollState.night, drift: 0 });
  const { gl, size, invalidate } = useThree();

  const geometry = useMemo(() => createGeometry(count), [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTravel: { value: 0 },
      uStretch: { value: 0 },
      uPixelRatio: { value: 1 },
      uSizeScale: { value: 1 },
      uDepth: { value: DEPTH },
      uAspect: { value: 1 },
      uTwinkle: { value: animate ? 1 : 0 },
      uColor: { value: INK.clone() },
      uOpacity: { value: 0.3 },
    }),
    [animate],
  );

  // Reduced motion: no frame loop. Repaint only when the night chapter changes.
  useEffect(() => {
    if (animate) return;
    const onScroll = (): void => invalidate();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [animate, invalidate]);

  useFrame((state, delta) => {
    const m = material.current;
    if (!m) return;
    const dt = Math.min(delta, 0.05);
    const s = smooth.current;
    const u = m.uniforms;

    if (animate) {
      s.drift += dt * 0.8;
      s.travel = damp(s.travel, scrollState.progress * TRAVEL + s.drift, 4, dt);
      const speed = Math.min(Math.abs(scrollState.velocity) / 28, 1);
      s.stretch = damp(s.stretch, speed, speed > s.stretch ? 10 : 3, dt);
      s.night = damp(s.night, scrollState.night, 6, dt);
    } else {
      s.travel = scrollState.progress * 6;
      s.stretch = 0;
      s.night = scrollState.night;
    }

    const t = state.clock.elapsedTime;
    u.uTime!.value = t;
    u.uTravel!.value = s.travel;
    u.uStretch!.value = s.stretch;
    u.uPixelRatio!.value = gl.getPixelRatio();
    u.uAspect!.value = size.width / Math.max(size.height, 1);
    u.uSizeScale!.value = 0.85 + s.night * 0.45;
    u.uOpacity!.value = 0.28 + s.night * 0.67;
    (u.uColor!.value as Color).copy(INK).lerp(MILK, s.night);

    const g = group.current;
    if (g && animate) {
      g.rotation.z = scrollState.progress * 0.6 + Math.sin(t * 0.05) * 0.04;
      g.position.x = Math.sin(t * 0.07) * 1.2;
      g.position.y = Math.cos(t * 0.06) * 0.8;
    }
  });

  return (
    <group ref={group}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={material}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={NormalBlending}
        />
      </points>
    </group>
  );
}

/**
 * One persistent, fixed, full-screen 3D star field behind all content.
 * Scroll flies the camera forward; fast scrolling stretches stars into
 * streaks; the night chapter turns them from ink specks to bright milk.
 */
export default function StarField() {
  const mode = useMotionMode();
  const [hidden, setHidden] = useState(() => document.hidden);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onVisibility = (): void => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(frame);
    };
  }, []);

  const animate = mode !== 'reduced';
  const count = mode === 'desktop' ? 4000 : 1200;
  const frameloop = hidden ? 'never' : animate ? 'always' : 'demand';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-[1500ms] ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      <Canvas
        frameloop={frameloop}
        dpr={mode === 'desktop' ? [1, 2] : [1, 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 0], fov: 65, near: 0.1, far: 200 }}
      >
        <Stars key={count} count={count} animate={animate} />
      </Canvas>
    </div>
  );
}
