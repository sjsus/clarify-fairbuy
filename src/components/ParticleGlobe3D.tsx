import React, { useEffect, useRef } from 'react';

interface SpherePoint {
  x: number;
  y: number;
  z: number;
  accent: boolean;
  satellite?: boolean;
}

export const ParticleGlobe3D: React.FC<{ size?: number }> = ({ size = 240 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(size * dpr);
    canvas.height = Math.floor(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 230 Fibonacci 3D surface particles + 18 floating outer orbital nodes
    const COUNT = 230;
    const points: SpherePoint[] = [];
    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < COUNT; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / COUNT);
      points.push({
        x: Math.cos(theta) * Math.sin(phi),
        y: Math.sin(theta) * Math.sin(phi),
        z: Math.cos(phi),
        accent: i % 8 === 0,
      });
    }

    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const rOut = 1.24 + (i % 3) * 0.06;
      points.push({
        x: Math.cos(a) * rOut,
        y: Math.sin(a * 2) * 0.28,
        z: Math.sin(a) * rOut,
        accent: true,
        satellite: true,
      });
    }

    let angleY = 0;
    let angleX = 0.3;
    let targetAngleX = 0.3;
    let speedY = 0.002;
    let targetSpeedY = 0.002;
    let animId = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetAngleX = 0.3 + ny * 0.55;
      targetSpeedY = 0.002 + nx * 0.006;
    };
    const onPointerLeave = () => {
      targetAngleX = 0.3;
      targetSpeedY = 0.002;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);

    const radius = size * 0.34;
    const cx = size * 0.5;
    const cy = size * 0.5;

    const draw = () => {
      if (document.hidden) {
        animId = requestAnimationFrame(draw);
        return;
      }

      speedY += (targetSpeedY - speedY) * 0.08;
      angleX += (targetAngleX - angleX) * 0.08;
      angleY += speedY;

      ctx.clearRect(0, 0, size, size);

      // Multi-layer core atmospheric glow (restrained Glacier Ice & Silver)
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius * 1.4);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
      grad.addColorStop(0.5, 'rgba(96, 165, 250, 0.09)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.4, 0, Math.PI * 2);
      ctx.fill();

      // Dynamic tilted orbital energy rings
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.14)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.24, radius * 0.36, -0.25 + angleX * 0.2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.15, radius * 0.32, 0.45 - angleX * 0.15, 0, Math.PI * 2);
      ctx.stroke();

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const transformed = points.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;
        const perspective = 2.7 / (2.7 - z2);
        return {
          sx: cx + x1 * radius * perspective,
          sy: cy + y2 * radius * perspective,
          z: z2,
          scale: perspective,
          accent: p.accent,
          satellite: p.satellite,
        };
      });

      transformed.sort((a, b) => a.z - b.z);

      // Subtle glowing mesh connections between front accent nodes
      ctx.lineWidth = 0.6;
      const frontAccents = transformed.filter((p) => p.accent && p.z > 0.15);
      for (let i = 0; i < frontAccents.length; i++) {
        for (let j = i + 1; j < frontAccents.length; j++) {
          const dx = frontAccents[i].sx - frontAccents[j].sx;
          const dy = frontAccents[i].sy - frontAccents[j].sy;
          const dSq = dx * dx + dy * dy;
          if (dSq < 1800) {
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dSq / 1800) * 0.32})`;
            ctx.beginPath();
            ctx.moveTo(frontAccents[i].sx, frontAccents[i].sy);
            ctx.lineTo(frontAccents[j].sx, frontAccents[j].sy);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < transformed.length; i++) {
        const p = transformed[i];
        const depthAlpha = Math.max(0.14, Math.min(1, (p.z + 1.35) / 2.35));
        const dotR = (p.satellite ? 2.6 : p.accent ? 2.2 : 1.25) * p.scale;

        // Soft bloom for foreground accent/satellite particles
        if ((p.accent || p.satellite) && p.z > 0) {
          ctx.globalAlpha = depthAlpha * 0.28;
          ctx.fillStyle = p.satellite ? '#2DD4BF' : '#38BDF8';
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, dotR * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = depthAlpha;
        ctx.fillStyle = p.satellite
          ? '#38BDF8'
          : p.accent
          ? '#60A5FA'
          : p.z > 0.35
          ? '#F8FAFC'
          : '#94A3B8';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [size]);

  return (
    <div className="relative flex items-center justify-center select-none">
      <canvas ref={canvasRef} className="cursor-grab" aria-label="3D 消费需求网络粒子球体" />
    </div>
  );
};
