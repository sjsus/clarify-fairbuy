import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  phase: number;
}

const COLORS = ['#E2E8F0', '#94A3B8', '#38BDF8', '#60A5FA', '#F8FAFC'];

interface ParticleField3DProps {
  dimmed?: boolean;
  paused?: boolean;
}

export const ParticleField3D: React.FC<ParticleField3DProps> = ({
  dimmed = false,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const PARTICLE_COUNT = 135;
    const DEPTH = 1000;
    const FOV = 440;
    const LINK_DIST = 140;
    const CURSOR_LINK_DIST = 185;

    let mouseNormX = 0;
    let mouseNormY = 0;
    let targetMouseNormX = 0;
    let targetMouseNormY = 0;
    let pointerPxX = -9999;
    let pointerPxY = -9999;
    let pointerActive = false;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e: PointerEvent) => {
      pointerPxX = e.clientX;
      pointerPxY = e.clientY;
      pointerActive = true;
      targetMouseNormX = (e.clientX / width - 0.5) * 2;
      targetMouseNormY = (e.clientY / height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointerActive = false;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    const spawnParticle = (initial = false): Particle => ({
      x: (Math.random() - 0.5) * 1750,
      y: (Math.random() - 0.5) * 1100,
      z: initial ? Math.random() * DEPTH : DEPTH,
      vx: (Math.random() - 0.5) * 0.36,
      vy: (Math.random() - 0.5) * 0.28,
      vz: -0.65 - Math.random() * 0.85,
      size: 1.3 + Math.random() * 2.4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      phase: Math.random() * Math.PI * 2,
    });

    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () =>
      spawnParticle(true)
    );

    const projected: {
      sx: number;
      sy: number;
      prevSx: number;
      prevSy: number;
      scale: number;
      alpha: number;
      z: number;
      color: string;
      size: number;
    }[] = new Array(PARTICLE_COUNT);

    let tick = 0;

    const render = () => {
      if (document.hidden || pausedRef.current) {
        animId = requestAnimationFrame(render);
        return;
      }

      tick += 0.02;
      mouseNormX += (targetMouseNormX - mouseNormX) * 0.045;
      mouseNormY += (targetMouseNormY - mouseNormY) * 0.045;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        const prevZ = p.z;

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        if (p.z <= 24) {
          particles[i] = spawnParticle(false);
        }

        const cur = particles[i];
        const parallax = (DEPTH - cur.z) * 0.16;
        const px = cur.x + mouseNormX * parallax;
        const py = cur.y + mouseNormY * parallax * 0.8;

        const scale = FOV / (FOV + cur.z);
        const sx = cx + px * scale;
        const sy = cy + py * scale;

        const prevScale = FOV / (FOV + Math.max(24, prevZ));
        const prevSx = cx + px * prevScale;
        const prevSy = cy + py * prevScale;

        const twinkle = 0.82 + 0.18 * Math.sin(tick * 2 + cur.phase);
        const alpha = Math.max(0.1, Math.min(0.95, (1 - cur.z / DEPTH) * 1.15)) * twinkle;

        projected[i] = {
          sx,
          sy,
          prevSx,
          prevSy,
          scale,
          alpha,
          z: cur.z,
          color: cur.color,
          size: cur.size,
        };
      }

      // 1. Draw 3D constellation links between nearby particles
      ctx.lineWidth = 0.75;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const a = projected[i];
        if (a.sx < -60 || a.sx > width + 60 || a.sy < -60 || a.sy > height + 60) continue;

        // Interactive cursor magnetic filaments
        if (pointerActive) {
          const cdx = a.sx - pointerPxX;
          const cdy = a.sy - pointerPxY;
          const cDistSq = cdx * cdx + cdy * cdy;
          if (cDistSq < CURSOR_LINK_DIST * CURSOR_LINK_DIST) {
            const cRatio = 1 - Math.sqrt(cDistSq) / CURSOR_LINK_DIST;
            ctx.strokeStyle = `rgba(56, 189, 248, ${cRatio * a.alpha * 0.42})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(pointerPxX, pointerPxY);
            ctx.stroke();
          }
        }

        for (let j = i + 1; j < PARTICLE_COUNT; j++) {
          const b = projected[j];
          // Connect particles close in both 2D screen space and Z depth for real 3D structure
          if (Math.abs(a.z - b.z) > 260) continue;
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const distSq = dx * dx + dy * dy;
          if (distSq < LINK_DIST * LINK_DIST) {
            const ratio = 1 - Math.sqrt(distSq) / LINK_DIST;
            ctx.strokeStyle = `rgba(148, 163, 184, ${ratio * Math.min(a.alpha, b.alpha) * 0.28})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // 2. Draw 3D particles with motion streaks and foreground depth bloom
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const pt = projected[i];
        if (pt.sx < -30 || pt.sx > width + 30 || pt.sy < -30 || pt.sy > height + 30) continue;

        const r = Math.max(0.8, pt.size * pt.scale * 1.55);

        // Foreground warp streak for fast near-camera particles
        if (pt.z < 420) {
          ctx.strokeStyle = pt.color;
          ctx.globalAlpha = pt.alpha * 0.35;
          ctx.lineWidth = r * 0.85;
          ctx.beginPath();
          ctx.moveTo(pt.prevSx, pt.prevSy);
          ctx.lineTo(pt.sx, pt.sy);
          ctx.stroke();
        }

        // Soft glowing bloom halo for close/medium particles
        if (pt.z < 520) {
          ctx.globalAlpha = pt.alpha * 0.24;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, r * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp luminous core
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
        ctx.fill();

        if (pt.z < 360) {
          ctx.globalAlpha = pt.alpha * 0.9;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, r * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-0 transition-opacity duration-500 ${
        paused ? 'opacity-0' : dimmed ? 'opacity-45' : 'opacity-95'
      }`}
      aria-hidden="true"
    />
  );
};
