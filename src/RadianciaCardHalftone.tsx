import { useEffect, useRef } from 'react';

interface Dot {
  ox: number;
  oy: number;
  x: number;
  y: number;
}

/**
 * Interactive dark-comic halftone grid that smoothly disperses dots away from the cursor.
 */
export function RadianciaCardHalftone() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const spacing = 12;
    const radius = 1.5;
    const repelRadius = 90;
    const maxPush = 26;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots: Dot[] = [];
    let pointer: { x: number; y: number } | null = null;
    let rafId = 0;
    let active = false;

    const buildGrid = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      dots = [];
      for (let y = 8; y < height - 4; y += spacing) {
        for (let x = 8; x < width - 4; x += spacing) {
          dots.push({ ox: x, oy: y, x, y });
        }
      }
      drawFrame(false);
    };

    const drawFrame = (animate: boolean) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      let needsMoreFrames = false;

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        let tx = dot.ox;
        let ty = dot.oy;

        if (pointer && !reduceMotion) {
          const dx = dot.ox - pointer.x;
          const dy = dot.oy - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 0.001 && distSq < repelRadius * repelRadius) {
            const dist = Math.sqrt(distSq);
            const strength = Math.pow(1 - dist / repelRadius, 1.35);
            const push = strength * maxPush;
            tx = dot.ox + (dx / dist) * push;
            ty = dot.oy + (dy / dist) * push;
          } else if (distSq <= 0.001) {
            tx = dot.ox + maxPush;
          }
        }

        if (animate && !reduceMotion) {
          const ex = tx - dot.x;
          const ey = ty - dot.y;
          dot.x += ex * 0.24;
          dot.y += ey * 0.24;
          if (Math.abs(ex) > 0.12 || Math.abs(ey) > 0.12) {
            needsMoreFrames = true;
          } else {
            dot.x = tx;
            dot.y = ty;
          }
        } else {
          dot.x = tx;
          dot.y = ty;
        }

        const disp = Math.hypot(dot.x - dot.ox, dot.y - dot.oy);
        const normDisp = Math.min(1, disp / maxPush);
        const r = radius + normDisp * 0.75;

        if (normDisp > 0.12) {
          const alpha = 0.3 + normDisp * 0.42;
          ctx.fillStyle = normDisp > 0.55
            ? `rgba(250, 204, 21, ${alpha.toFixed(2)})`
            : `rgba(96, 165, 250, ${alpha.toFixed(2)})`;
        } else {
          ctx.fillStyle = 'rgba(96, 165, 250, 0.24)';
        }

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (pointer !== null || needsMoreFrames) {
        rafId = requestAnimationFrame(() => drawFrame(true));
      } else {
        active = false;
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!active) {
        active = true;
        rafId = requestAnimationFrame(() => drawFrame(true));
      }
    };

    const handleMove = (e: MouseEvent) => {
      const rect = host.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      if (reduceMotion) {
        drawFrame(false);
      } else {
        startLoop();
      }
    };

    const handleLeave = () => {
      pointer = null;
      if (reduceMotion) {
        drawFrame(false);
      } else {
        startLoop();
      }
    };

    buildGrid();

    const ro = new ResizeObserver(() => buildGrid());
    ro.observe(host);
    host.addEventListener('mousemove', handleMove, { passive: true });
    host.addEventListener('mouseleave', handleLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      host.removeEventListener('mousemove', handleMove);
      host.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-radiancia-halftone="true"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
