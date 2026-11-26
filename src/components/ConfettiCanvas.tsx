import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  shape: 'ribbon' | 'circle' | 'heart' | 'spark';
  alpha: number;
  gravity: number;
  drag: number;
}

interface ConfettiCanvasProps {
  burstKey: number;
  fireworks?: boolean;
  paused?: boolean;
}

const CONFETTI_COLORS = [
  '#C81E4A',
  '#F4A8BE',
  '#D89A8E',
  '#EAE3F8',
  '#F4C977',
  '#FFFFFF',
  '#7C1D3D',
];

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.65, 0, s * 1.2);
  ctx.bezierCurveTo(s * 1.1, s * 0.65, s, -s * 0.4, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
}

export function ConfettiCanvas({
  burstKey,
  fireworks = false,
  paused = false,
}: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const piecesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (burstKey <= 0 || paused) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const shapes: Particle['shape'][] = ['ribbon', 'heart', 'circle', 'spark'];

    const newPieces: Particle[] = [];
    const total = fireworks ? 210 : 140;

    for (let i = 0; i < total; i += 1) {
      const originType = i % 4;
      let startX = w * 0.5;
      let startY = h * 0.5;
      let angle = -Math.PI / 2;
      let speed = 7 + Math.random() * 10;

      if (fireworks && originType === 3) {
        // Radial firework ring
        startX = w * (0.25 + (burstKey % 3) * 0.25);
        startY = h * 0.26;
        angle = (i / total) * Math.PI * 2;
        speed = 4 + Math.random() * 7.5;
      } else if (originType === 0) {
        startX = w * 0.14;
        startY = h * 0.72;
        angle = -Math.PI / 3 + (Math.random() - 0.5) * 0.7;
      } else if (originType === 1) {
        startX = w * 0.86;
        startY = h * 0.72;
        angle = (-2 * Math.PI) / 3 + (Math.random() - 0.5) * 0.7;
      } else {
        startX = w * (0.2 + Math.random() * 0.6);
        startY = h * 0.28;
        angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
      }

      newPieces.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 6 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.22,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        shape: shapes[i % shapes.length],
        alpha: 1,
        gravity: 0.14 + Math.random() * 0.06,
        drag: 0.986,
      });
    }

    piecesRef.current = [...piecesRef.current, ...newPieces];

    const renderFrame = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      const nextPieces: Particle[] = [];
      for (const p of piecesRef.current) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        if (p.y > height * 0.76) {
          p.alpha -= 0.024;
        }

        if (p.alpha > 0.02 && p.y < height + 40) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.shape === 'ribbon') {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.22, p.size, p.size * 0.45);
          } else if (p.shape === 'circle' || p.shape === 'spark') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.34, 0, Math.PI * 2);
            ctx.fill();
          } else {
            drawHeart(ctx, p.size);
          }

          ctx.restore();
          nextPieces.push(p);
        }
      }

      piecesRef.current = nextPieces;
      if (nextPieces.length > 0) {
        rafRef.current = window.requestAnimationFrame(renderFrame);
      } else {
        rafRef.current = null;
        ctx.clearRect(0, 0, width, height);
      }
    };

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [burstKey, fireworks, paused]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="confetti-canvas"
      data-bursts={burstKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
