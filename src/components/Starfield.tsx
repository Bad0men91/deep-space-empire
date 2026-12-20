import React, { useEffect, useRef } from 'react';
import { useSettings } from '../contexts/SettingsContext';

interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
}

export default function Starfield() {
  const { starfieldEnabled, starfieldSpeed } = useSettings();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!starfieldEnabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const numStars = starfieldSpeed === "lightspeed" ? 280 : 200;
    const stars: Star[] = [];
    const starColors = ['#e2e8f0', '#93c5fd', '#38bdf8', '#c084fc', '#fef08a', '#67e8f9'];

    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: (Math.random() - 0.5) * width * 2,
        y: (Math.random() - 0.5) * height * 2,
        z: Math.random() * width,
        size: Math.random() * 1.5 + 0.5,
        color: starColors[Math.floor(Math.random() * starColors.length)]
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const speed = starfieldSpeed === "drift" ? 0.35 : starfieldSpeed === "lightspeed" ? 4.8 : 1.2;

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        star.z -= speed;

        if (star.z <= 0) {
          star.z = width;
          star.x = (Math.random() - 0.5) * width * 2;
          star.y = (Math.random() - 0.5) * height * 2;
        }

        const k = 260 / star.z;
        const px = star.x * k + cx;
        const py = star.y * k + cy;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const alpha = Math.min(1, Math.max(0.1, (1 - star.z / width) * 1.3));
          const size = Math.max(0.5, star.size * (1 - star.z / width) * 2.2);

          ctx.fillStyle = star.color;
          ctx.strokeStyle = star.color;
          ctx.globalAlpha = alpha * 0.5;

          if (starfieldSpeed === "lightspeed") {
            // Draw warp speed streak
            const prevK = 260 / (star.z + speed * 3.5);
            const prevPx = star.x * prevK + cx;
            const prevPy = star.y * prevK + cy;

            ctx.lineWidth = size * 0.9;
            ctx.beginPath();
            ctx.moveTo(prevPx, prevPy);
            ctx.lineTo(px, py);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(px, py, size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [starfieldEnabled, starfieldSpeed]);

  if (!starfieldEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-60"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
