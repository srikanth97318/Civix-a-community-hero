/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';

export default function DynamicWave() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left - width / 2;
      const y = e.clientY - rect.top - height / 2;
      setMouse((prev) => ({
        ...prev,
        targetX: x * 0.05,
        targetY: y * 0.05,
      }));
    };

    canvas.addEventListener('mousemove', handleMouseMove);

    let phase = 0;
    const colors = [
      'rgba(99, 102, 241, 0.45)',  // Indigo
      'rgba(168, 85, 247, 0.35)',  // Purple
      'rgba(6, 182, 212, 0.4)'    // Cyan
    ];

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse interpolation for fluid transition
      setMouse((prev) => {
        const nextX = prev.x + (prev.targetX - prev.x) * 0.1;
        const nextY = prev.y + (prev.targetY - prev.y) * 0.1;
        
        phase += 0.015;

        // Draw multiple overlapping colorful wave structures with a 3D grid line style
        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          ctx.strokeStyle = colors[w];
          ctx.lineWidth = 1.5;

          const waveHeight = 25 + w * 12;
          const frequency = 0.008 + w * 0.002;

          for (let x = 0; x < width; x += 10) {
            // Apply sine wave pattern with mouse influence
            const angle = x * frequency + phase + w;
            const y =
              height / 2 +
              Math.sin(angle) * waveHeight +
              Math.cos(angle * 0.5) * (waveHeight * 0.3) +
              nextY * (1 + w * 0.2);

            if (x === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }

            // Draw vertical modern lattice lines to construct the 3D depth feeling
            if (x % 30 === 0) {
              ctx.save();
              ctx.strokeStyle = `rgba(99, 102, 241, ${0.03 + (w * 0.02)})`;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x, height);
              ctx.stroke();
              ctx.restore();
            }
          }
          ctx.stroke();
        }

        return { ...prev, x: nextX, y: nextY };
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      if (canvas) {
        canvas.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-44 rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 border border-slate-800 shadow-xl group">
      {/* Absolute decorative overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.12),transparent_60%)]"></div>
      
      {/* The Wave Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block cursor-pointer" />

      {/* Hero content card overlapping the wave */}
      <div className="absolute inset-0 p-5 flex flex-col justify-between pointer-events-none">
        <div className="flex justify-between items-start">
          <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2.5 py-1 rounded-md font-bold">
            Dynamic Wave Interface
          </span>
          <span className="text-[10px] font-mono text-slate-400">Interact with cursor</span>
        </div>

        <div>
          <h2 className="text-white text-base font-black tracking-tight leading-snug">
            Sensing Neighborhood Pulse
          </h2>
          <p className="text-[11px] text-slate-300 mt-0.5 max-w-md">
            This live abstract 3D wave visualizes the community request throughput, resolving roadblocks dynamically.
          </p>
        </div>
      </div>
    </div>
  );
}
