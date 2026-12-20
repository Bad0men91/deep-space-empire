import React, { useEffect, useRef } from "react";
import { useSettings } from "../contexts/SettingsContext";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export default function HologramEffects() {
  const {
    holoScanSweepEnabled,
    holoScanSpeed,
    holoGlitchEnabled,
    holoGlitchIntensity,
    aurebeshWatermark,
    holoCursorTrail,
    theme,
  } = useSettings();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Interactive Holo-Particle Cursor Trail
  useEffect(() => {
    if (!holoCursorTrail) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const particles: Particle[] = [];
    const colors = ["#38bdf8", "#00f0ff", "#818cf8", "#67e8f9", "#e0f2fe"];

    const handleMouseMove = (e: MouseEvent) => {
      // Spawn 2-3 glowing micro-hologram sparks per mouse movement
      for (let i = 0; i < 2; i++) {
        particles.push({
          x: e.clientX + (Math.random() - 0.5) * 8,
          y: e.clientY + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 1.2,
          vy: (Math.random() - 0.5) * 1.2 - 0.4,
          size: Math.random() * 2.2 + 1,
          life: 1,
          maxLife: 24 + Math.random() * 12,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };
    window.addEventListener("mousemove", handleMouseMove);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1 / p.maxLife;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life * 0.7);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [holoCursorTrail]);

  return (
    <>
      {/* 1. Holo-Laser Scan Sweep Beam */}
      {holoScanSweepEnabled && (
        <div
          id="holo-laser-sweep"
          className={`holo-scan-sweep speed-${holoScanSpeed}`}
          aria-hidden="true"
        />
      )}

      {/* 2. Holographic Glitch & Transmission Jitter */}
      {holoGlitchEnabled && (
        <div id="holo-glitch-layer" className="holo-glitch-layer" aria-hidden="true">
          <div className={`holo-glitch-bar intensity-${holoGlitchIntensity}`} />
        </div>
      )}

      {/* 4. Interactive Holo-Particle Cursor Canvas */}
      {holoCursorTrail && (
        <canvas
          id="holo-cursor-trail-canvas"
          ref={canvasRef}
          className="fixed inset-0 pointer-events-none z-[9997]"
        />
      )}
    </>
  );
}
