import React, { useEffect, useRef } from 'react';

interface HoloMesh3DProps {
  width?: number;
  height?: number;
}

/**
 * Lightweight 3D Parametric Torus-Ribbon Wireframe rendered on Canvas 2D (<1MB memory, 60fps).
 * Mouse-reactive tilt + depth-sorted glowing vertices & edges.
 */
export const HoloMesh3D: React.FC<HoloMesh3DProps> = ({ width = 260, height = 160 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Parametric torus grid (U rings x V segments = 16 * 12 = 192 vertices, ultra light)
    const U = 18;
    const V = 10;
    const R = 1.05;
    const r = 0.42;

    const baseVerts: { x: number; y: number; z: number; u: number; v: number }[] = [];
    for (let i = 0; i < U; i++) {
      const u = (i / U) * Math.PI * 2;
      for (let j = 0; j < V; j++) {
        const v = (j / V) * Math.PI * 2;
        const x = (R + r * Math.cos(v)) * Math.cos(u);
        const y = (R + r * Math.cos(v)) * Math.sin(u);
        const z = r * Math.sin(v);
        baseVerts.push({ x, y, z, u: i, v: j });
      }
    }

    let rotX = 0.65;
    let rotY = 0;
    let targetRotX = 0.65;
    let animId = 0;

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetRotX = 0.65 + ny * 0.45;
    };
    const onLeave = () => {
      targetRotX = 0.65;
    };
    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerleave', onLeave);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const scaleBase = Math.min(width, height) * 0.42;

    const render = () => {
      if (document.hidden) {
        animId = requestAnimationFrame(render);
        return;
      }

      rotY += 0.0016;
      rotX += (targetRotX - rotX) * 0.03;

      ctx.clearRect(0, 0, width, height);

      // Ambient core glow
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, scaleBase * 1.45);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.20)');
      glow.addColorStop(0.5, 'rgba(148, 163, 184, 0.08)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const proj = baseVerts.map((pt) => {
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.z * cosY + pt.x * sinY;
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + pt.y * sinX;
        const persp = 3.2 / (3.2 - z2);
        return {
          sx: cx + x1 * scaleBase * persp,
          sy: cy + y2 * scaleBase * persp,
          z: z2,
          persp,
        };
      });

      // Draw torus rings
      ctx.lineWidth = 0.7;
      for (let i = 0; i < U; i++) {
        const nextI = (i + 1) % U;
        for (let j = 0; j < V; j++) {
          const idx = i * V + j;
          const idxNextU = nextI * V + j;
          const idxNextV = i * V + ((j + 1) % V);

          const a = proj[idx];
          const b = proj[idxNextU];
          const c = proj[idxNextV];

          const depthA = Math.max(0.08, Math.min(0.85, (a.z + 1.5) / 2.8));

          ctx.strokeStyle =
            i % 3 === 0
              ? `rgba(56, 189, 248, ${depthA * 0.44})`
              : `rgba(226, 232, 240, ${depthA * 0.24})`;

          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();

          ctx.strokeStyle = `rgba(96, 165, 250, ${depthA * 0.18})`;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(c.sx, c.sy);
          ctx.stroke();
        }
      }

      // Glowing highlight nodes
      for (let i = 0; i < proj.length; i += 3) {
        const p = proj[i];
        const alpha = Math.max(0.15, Math.min(1, (p.z + 1.4) / 2.4));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 6 === 0 ? '#38BDF8' : '#E2E8F0';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 1.3 * p.persp, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [width, height]);

  return (
    <canvas
      ref={canvasRef}
      className="mx-auto block cursor-pointer"
      aria-label="3D 全息拓扑模型"
    />
  );
};
