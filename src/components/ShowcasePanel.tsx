/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, MouseEvent, FormEvent } from 'react';
import { 
  Sparkles, Layers, Grid, Sliders, Play, Pause, 
  ChevronRight, ArrowUpRight, AppWindow, RotateCw, 
  Smartphone, Monitor, Tablet, Trello, Calendar, User, CheckCircle, Clock, Trash, Eye
} from 'lucide-react';

interface TaskCard {
  id: string;
  title: string;
  category: string;
  assignee: string;
  avatar: string;
  status: 'backlog' | 'progress' | 'resolved';
  deadline: string;
  color: string; // e.g. '#FF5A5F' (coral), '#00E5FF' (electric cyan), '#8B5CF6' (violet)
}

const INITIAL_TASK_CARDS: TaskCard[] = [
  {
    id: 't-1',
    title: 'Deformable Mesh Canvas Optimization',
    category: 'VIRTUAL CANVAS',
    assignee: 'Nikolas Tesla',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    status: 'progress',
    deadline: 'July 05',
    color: '#FF5A5F' // coral
  },
  {
    id: 't-2',
    title: 'Liquid Chrome GL Environment Maps',
    category: 'WEBGL EXPERIMENT',
    assignee: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80',
    status: 'backlog',
    deadline: 'July 10',
    color: '#8B5CF6' // violet
  },
  {
    id: 't-3',
    title: '3-Axis Isometric CSS Matrix Math',
    category: 'UI GEOMETRY',
    assignee: 'Sarah Jenkins',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
    status: 'resolved',
    deadline: 'Resolved',
    color: '#00E5FF' // electric cyan
  },
  {
    id: 't-4',
    title: 'Brutalist High-Contrast Typography Pairing',
    category: 'DESIGN SYSTEM',
    assignee: 'Liam Sterling',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    status: 'backlog',
    deadline: 'July 15',
    color: '#1E293B' // dark charcoal
  }
];

export default function ShowcasePanel() {
  const [selectedTheme, setSelectedTheme] = useState<'tidy' | 'scarabyth'>('tidy');
  const [deviceFrame, setDeviceFrame] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  
  // Simulation states
  const [tidyScrollPercent, setTidyScrollPercent] = useState(0);
  const [scarabythScrollPercent, setScarabythScrollPercent] = useState(0);

  // TIDY State
  const [tidyTasks, setTidyTasks] = useState<TaskCard[]>(INITIAL_TASK_CARDS);
  const [isTidyIsometric, setIsTidyIsometric] = useState(true);
  const [tidyMeshSpeed, setTidyMeshSpeed] = useState(1);
  const [tidyNewTitle, setTidyNewTitle] = useState('');
  const [tidyNewColor, setTidyNewColor] = useState('#FF5A5F');

  // SCARABYTH State
  const [chromeReflectivity, setChromeReflectivity] = useState(0.85);
  const [particleBlastForce, setParticleBlastForce] = useState(1.2);
  const [scarabythHoveredCase, setScarabythHoveredCase] = useState<number | null>(null);

  // References for scroll capture
  const tidyViewportRef = useRef<HTMLDivElement>(null);
  const scarabythViewportRef = useRef<HTMLDivElement>(null);

  // Canvas Refs
  const tidyMeshCanvasRef = useRef<HTMLCanvasElement>(null);
  const scarabythChromeCanvasRef = useRef<HTMLCanvasElement>(null);

  // Scroll handler for TIDY simulated viewport
  const handleTidyScroll = () => {
    const el = tidyViewportRef.current;
    if (!el) return;
    const pct = el.scrollTop / (el.scrollHeight - el.clientHeight);
    setTidyScrollPercent(isNaN(pct) ? 0 : pct);
  };

  // Scroll handler for SCARABYTH simulated viewport
  const handleScarabythScroll = () => {
    const el = scarabythViewportRef.current;
    if (!el) return;
    const pct = el.scrollTop / (el.scrollHeight - el.clientHeight);
    setScarabythScrollPercent(isNaN(pct) ? 0 : pct);
  };

  // 3D Mathematical Mesh canvas rendering (TIDY)
  useEffect(() => {
    if (selectedTheme !== 'tidy') return;
    const canvas = tidyMeshCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    let angleX = 0.4 + tidyScrollPercent * 1.5;
    let angleY = 0.5 + tidyScrollPercent * 2.2;
    let phase = 0;

    // Generate coordinates on a torus or sphere grid
    const cols = 20;
    const rows = 15;
    const rOuter = Math.min(width, height) * 0.28;
    const rInner = Math.min(width, height) * 0.12;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      
      // Update angles based on auto-rotation + scroll mapping
      angleX += 0.005 * tidyMeshSpeed;
      angleY += 0.007 * tidyMeshSpeed;
      phase += 0.02 * tidyMeshSpeed;

      const currentAngleX = angleX + tidyScrollPercent * 1.2;
      const currentAngleY = angleY + tidyScrollPercent * 1.8;

      // Projection and coordinate calculations
      const points: { x: number; y: number; z: number; color: string }[] = [];

      for (let i = 0; i < cols; i++) {
        const theta = (i / cols) * Math.PI * 2;
        for (let j = 0; j < rows; j++) {
          const phi = (j / rows) * Math.PI * 2;

          // Torus parametric equation with a twist
          const wave = Math.sin(phase + i * 0.3) * 8;
          const x = (rOuter + (rInner + wave) * Math.cos(phi)) * Math.cos(theta);
          const y = (rOuter + (rInner + wave) * Math.cos(phi)) * Math.sin(theta);
          const z = (rInner + wave) * Math.sin(phi);

          // 3D rotation around X axis
          let y1 = y * Math.cos(currentAngleX) - z * Math.sin(currentAngleX);
          let z1 = y * Math.sin(currentAngleX) + z * Math.cos(currentAngleX);

          // 3D rotation around Y axis
          let x2 = x * Math.cos(currentAngleY) + z1 * Math.sin(currentAngleY);
          let z2 = -x * Math.sin(currentAngleY) + z1 * Math.cos(currentAngleY);

          // Project with simple perspective division
          const dist = rOuter * 3;
          const scale = dist / (dist + z2);
          const projX = width / 2 + x2 * scale;
          const projY = height / 2 + y1 * scale;

          // Dynamically map color depending on spatial coordinates
          let col = 'rgba(99, 102, 241, 0.4)'; // Indigo
          if (z2 < -10) col = 'rgba(255, 90, 95, 0.5)'; // Coral
          else if (z2 > 10) col = 'rgba(0, 229, 255, 0.45)'; // Cyan

          points.push({ x: projX, y: projY, z: z2, color: col });
        }
      }

      // Draw wireframe grid lines
      ctx.lineWidth = 0.6;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const idxCurrent = i * rows + j;
          const idxNextCol = ((i + 1) % cols) * rows + j;
          const idxNextRow = i * rows + ((j + 1) % rows);

          const pt = points[idxCurrent];
          const ptCol = points[idxNextCol];
          const ptRow = points[idxNextRow];

          // Fade out based on depth (z-coordinate)
          const opacity = Math.max(0.08, Math.min(0.6, 0.4 - (pt.z / rOuter) * 0.3));

          // Stroke lines
          ctx.beginPath();
          ctx.strokeStyle = pt.color.replace('0.', `${opacity.toFixed(2)}`);
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(ptCol.x, ptCol.y);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(ptRow.x, ptRow.y);
          ctx.stroke();
        }
      }

      // Draw anchor particles
      points.forEach((pt, index) => {
        if (index % 3 === 0) {
          const size = Math.max(1, Math.min(4.5, 2.5 - (pt.z / rOuter) * 1.5));
          ctx.fillStyle = pt.color.replace('0.', '0.9');
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [selectedTheme, tidyScrollPercent, tidyMeshSpeed]);


  // SCARABYTH Interactive Liquid Chrome & Scroll Particle Blast Canvas
  useEffect(() => {
    if (selectedTheme !== 'scarabyth') return;
    const canvas = scarabythChromeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    let mouseX = width / 2;
    let mouseY = height / 2;
    let targetMouseX = width / 2;
    let targetMouseY = height / 2;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetMouseX = e.clientX - rect.left;
      targetMouseY = e.clientY - rect.top;
    };
    // Typecast to any to hook into vanilla events safely
    (canvas as any).addEventListener('mousemove', handleMouseMove);

    // Particles for the cosmic explosion
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      alpha: number;
      decay: number;
    }

    const particles: Particle[] = [];
    const maxParticles = 300;

    // Fluid Chrome morph state variables
    let angle = 0;
    const numMetaballs = 6;
    const metaballs = Array.from({ length: numMetaballs }).map((_, i) => ({
      x: width / 2 + Math.cos(i) * 30,
      y: height / 2 + Math.sin(i) * 30,
      r: 45 + Math.random() * 25,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2
    }));

    const render = () => {
      // Clear with pitch black
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Damp mouse coordinates
      mouseX += (targetMouseX - mouseX) * 0.08;
      mouseY += (targetMouseY - mouseY) * 0.08;
      angle += 0.015;

      const scrollImpact = scarabythScrollPercent; // 0 to 1

      if (scrollImpact < 0.25) {
        // --- PHASE 1: LIQUID CHROME METABALL/ORGANIC SHAPE SHIFTING ---
        // We draw morphing fluid shapes with silver metallic chrome shading
        
        ctx.save();
        
        // Define paths for overlapping liquid segments with chrome gradient fills
        metaballs.forEach((mb, index) => {
          // Slowly orbit and deform
          const orbitRadius = 15 + index * 6 + scrollImpact * 100;
          const targetX = width / 2 + Math.cos(angle * 0.5 + index * (Math.PI / 3)) * orbitRadius + (mouseX - width / 2) * 0.15;
          const targetY = height / 2 + Math.sin(angle * 0.4 + index * (Math.PI / 3)) * orbitRadius + (mouseY - height / 2) * 0.15;

          mb.x += (targetX - mb.x) * 0.05;
          mb.y += (targetY - mb.y) * 0.05;

          const morphR = mb.r + Math.sin(angle * 1.5 + index) * 12 * (1 - scrollImpact * 4);

          // Draw the liquid chrome droplet with linear reflective gradient
          const grad = ctx.createLinearGradient(
            mb.x - morphR, mb.y - morphR,
            mb.x + morphR, mb.y + morphR
          );

          // Chrome environments have hard high-contrast bands
          grad.addColorStop(0, '#111111');
          grad.addColorStop(0.2, '#ffffff');
          grad.addColorStop(0.3, '#333333');
          grad.addColorStop(0.5, '#f5f5f5');
          grad.addColorStop(0.7, '#111111');
          grad.addColorStop(0.85, '#dcdcdc');
          grad.addColorStop(1, '#000000');

          ctx.beginPath();
          ctx.arc(mb.x, mb.y, Math.max(5, morphR), 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.shadowColor = 'rgba(139, 92, 246, 0.45)'; // Violet glow
          ctx.shadowBlur = 18 * chromeReflectivity;
          ctx.fill();
        });

        ctx.restore();

      } else {
        // --- PHASE 2: COSMIC EXPLOSION INTO VIOLET DUST ---
        // As user scrolls past 25%, the fluid chrome bursts into particles!
        
        // Spawn more particles as scroll increases or stays high
        if (particles.length < maxParticles) {
          const spawnCount = Math.ceil(4 * particleBlastForce);
          for (let s = 0; s < spawnCount; s++) {
            const angleRad = Math.random() * Math.PI * 2;
            const speed = (1 + Math.random() * 4.5) * particleBlastForce * (1 + scrollImpact * 1.5);
            particles.push({
              x: width / 2 + (Math.random() - 0.5) * 20,
              y: height / 2 + (Math.random() - 0.5) * 20,
              vx: Math.cos(angleRad) * speed,
              vy: Math.sin(angleRad) * speed,
              size: 1 + Math.random() * 3.5,
              color: Math.random() > 0.5 ? '#8B5CF6' : Math.random() > 0.3 ? '#A78BFA' : '#C084FC', // Violet, purple hues
              alpha: 0.7 + Math.random() * 0.3,
              decay: 0.005 + Math.random() * 0.01
            });
          }
        }

        // Draw and update particles
        particles.forEach((p, idx) => {
          // Particle motion - spiral / expand
          p.x += p.vx;
          p.y += p.vy;

          // Drag / Orbit pull
          p.vx *= 0.985;
          p.vy *= 0.985;

          // Swirling force around center
          const dx = p.x - width / 2;
          const dy = p.y - height / 2;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const swirlSpeed = 0.015 * particleBlastForce;
          p.vx += -dy * swirlSpeed * (10 / (dist + 5));
          p.vy += dx * swirlSpeed * (10 / (dist + 5));

          p.alpha -= p.decay;

          // Draw the dusty particle
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 4;
          ctx.shadowColor = p.color;
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fill();
          ctx.globalAlpha = 1;

          // Recycle dead particle
          if (p.alpha <= 0 || p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
            const angleRad = Math.random() * Math.PI * 2;
            const speed = (0.5 + Math.random() * 3) * particleBlastForce * (1 + scrollImpact);
            particles[idx] = {
              x: width / 2 + (Math.random() - 0.5) * 10,
              y: height / 2 + (Math.random() - 0.5) * 10,
              vx: Math.cos(angleRad) * speed,
              vy: Math.sin(angleRad) * speed,
              size: 1 + Math.random() * 3,
              color: Math.random() > 0.5 ? '#8B5CF6' : Math.random() > 0.3 ? '#EC4899' : '#A78BFA', // pink/violet hues
              alpha: 0.8 + Math.random() * 0.2,
              decay: 0.004 + Math.random() * 0.01
            };
          }
        });

        // Add a central fading hot core
        const coreGradient = ctx.createRadialGradient(
          width / 2, height / 2, 0,
          width / 2, height / 2, 120 * (1 - scrollImpact)
        );
        coreGradient.addColorStop(0, 'rgba(139, 92, 246, 0.4)');
        coreGradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.15)');
        coreGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, 120, 0, Math.PI * 2);
        ctx.fillStyle = coreGradient;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      if (canvas) {
        (canvas as any).removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [selectedTheme, scarabythScrollPercent, chromeReflectivity, particleBlastForce]);

  // TIDY helper functions
  const addTidyCard = (e: FormEvent) => {
    e.preventDefault();
    if (!tidyNewTitle.trim()) return;

    const newCard: TaskCard = {
      id: `t-${Date.now()}`,
      title: tidyNewTitle,
      category: 'USER REQUIREMENT',
      assignee: 'Current Operator',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
      status: 'backlog',
      deadline: '72 Hours',
      color: tidyNewColor
    };

    setTidyTasks(prev => [...prev, newCard]);
    setTidyNewTitle('');
  };

  const moveTidyCard = (id: string, nextStatus: 'backlog' | 'progress' | 'resolved') => {
    setTidyTasks(prev => prev.map(c => c.id === id ? { ...c, status: nextStatus, deadline: nextStatus === 'resolved' ? 'Resolved' : c.deadline } : c));
  };

  const deleteTidyCard = (id: string) => {
    setTidyTasks(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-6">
      
      {/* Dynamic Visual Selector & Control Bar */}
      <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-widest font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
              Live Design Laboratory
            </span>
            <h2 className="text-lg font-black text-slate-800 tracking-tight mt-2 flex items-center gap-2">
              <AppWindow className="w-5 h-5 text-indigo-600" />
              Website Recreation & Micro-Themes
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Toggle between two custom-crafted SaaS and avant-garde designs. Use the mock device viewports and scroll simulation to experience the high-fidelity transforms!
            </p>
          </div>

          {/* Interactive Core Theme Switches */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-50 border rounded-2xl self-stretch md:self-auto justify-center">
            <button
              onClick={() => setSelectedTheme('tidy')}
              className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                selectedTheme === 'tidy'
                  ? 'bg-white text-indigo-600 shadow-md font-extrabold border-slate-100'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
              }`}
            >
              <Trello className="w-4 h-4" />
              TIDY SaaS
            </button>
            <button
              onClick={() => setSelectedTheme('scarabyth')}
              className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                selectedTheme === 'scarabyth'
                  ? 'bg-slate-900 text-purple-400 shadow-md font-extrabold border-slate-850'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              SCARABYTH Portfolio
            </button>
          </div>
        </div>

        {/* Viewport Resize controller & metrics */}
        <div className="flex flex-wrap items-center justify-between border-t border-slate-100 pt-4 mt-4 text-xs gap-3">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Simulator Frame:</span>
            <div className="flex items-center gap-1 bg-slate-50 border p-0.5 rounded-lg">
              <button 
                onClick={() => setDeviceFrame('desktop')}
                className={`p-1.5 rounded ${deviceFrame === 'desktop' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-400 hover:text-slate-600'}`}
                title="Desktop Layout"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setDeviceFrame('tablet')}
                className={`p-1.5 rounded ${deviceFrame === 'tablet' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-400 hover:text-slate-600'}`}
                title="Tablet Layout"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setDeviceFrame('mobile')}
                className={`p-1.5 rounded ${deviceFrame === 'mobile' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-400 hover:text-slate-600'}`}
                title="Mobile Layout"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400">
            {selectedTheme === 'tidy' ? (
              <>
                <span className="flex items-center gap-1">
                  <RotateCw className="w-3.5 h-3.5 text-indigo-500 animate-spin-slow" />
                  Scroll Matrix: {Math.round(tidyScrollPercent * 100)}%
                </span>
                <span>Active Cards: {tidyTasks.length}</span>
              </>
            ) : (
              <>
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                  Blast State: {scarabythScrollPercent > 0.25 ? 'Particle Cloud' : 'Liquid Chrome'}
                </span>
                <span>Scroll: {Math.round(scarabythScrollPercent * 100)}%</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* RENDER VIEWPORT: THEME MOCK */}
      <div className="flex justify-center w-full">
        <div 
          className={`border transition-all duration-500 overflow-hidden relative shadow-2xl rounded-3xl bg-white border-slate-200/80 ${
            deviceFrame === 'desktop' ? 'w-full max-w-5xl h-[700px]' :
            deviceFrame === 'tablet' ? 'w-[768px] h-[750px]' : 'w-[375px] h-[640px]'
          }`}
        >
          {/* Simulated Browser Bar Chrome */}
          <div className="bg-slate-900 text-slate-400 px-4 py-2.5 flex items-center justify-between border-b border-slate-800 text-xs font-mono shrink-0 select-none">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
            </div>
            <div className="bg-slate-950 px-8 py-0.5 rounded text-[10px] text-slate-400 border border-slate-800/80 tracking-wide font-mono truncate max-w-[220px] md:max-w-md">
              {selectedTheme === 'tidy' 
                ? 'https://tidy.app/command-board' 
                : 'https://scarabyth.studio/creative-manifest'}
            </div>
            <div className="text-[9px] font-bold text-indigo-400">
              {selectedTheme === 'tidy' ? 'LIGHT MODE' : 'DARK AVANT-GARDE'}
            </div>
          </div>

          {/* THEME CONTENT CONTAINER */}
          {selectedTheme === 'tidy' ? (
            
            /* =========================================
               WEBSITE 1: TIDY (PRODUCTIVITY APP DASHBOARD)
               ========================================= */
            <div 
              ref={tidyViewportRef}
              onScroll={handleTidyScroll}
              className="w-full h-[calc(100%-38px)] bg-white overflow-y-auto font-sans-clean flex flex-col relative"
            >
              
              {/* Minimalist Navigation Bar */}
              <nav className="bg-white/80 backdrop-blur-md border-b border-slate-100/60 sticky top-0 px-6 py-3.5 flex items-center justify-between z-30 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center font-extrabold text-white text-xs tracking-tight shadow-md shadow-indigo-100">
                    T
                  </div>
                  <span className="font-extrabold text-slate-900 tracking-tight text-sm font-display-tech">TIDY</span>
                </div>
                
                <div className="hidden md:flex items-center gap-6 text-xs text-slate-500 font-semibold">
                  <a href="#features" className="hover:text-indigo-600 font-bold transition-all">Overview</a>
                  <a href="#board" className="hover:text-indigo-600 transition-all flex items-center gap-1">
                    Command Board
                    <span className="text-[8px] bg-indigo-50 border border-indigo-200 text-indigo-700 px-1 py-0.25 rounded font-bold font-mono">3D</span>
                  </a>
                  <a href="#sla" className="hover:text-indigo-600 transition-all">SLA Parallel Tracks</a>
                </div>

                <button className="bg-slate-900 text-white font-extrabold text-[11px] px-3.5 py-1.5 rounded-lg shadow-md hover:bg-slate-800 transition-all hover:translate-y-[-1px]">
                  Start Free
                </button>
              </nav>

              {/* HERO SECTION WITH DYNAMIC 3D CANVAS */}
              <section className="relative py-16 px-6 text-center shrink-0 border-b border-slate-50">
                {/* Background soft grids */}
                <div className="absolute inset-0 opacity-15 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                
                <div className="relative z-10 max-w-xl mx-auto space-y-4">
                  <div className="inline-block bg-indigo-50 border border-indigo-200/50 rounded-full px-3 py-1">
                    <span className="text-[9px] uppercase font-mono tracking-widest font-bold text-indigo-700 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-indigo-600 animate-pulse" />
                      Dynamic Wave & Wireframe Sandbox
                    </span>
                  </div>

                  <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 tracking-tight font-display-tech leading-none">
                    Unify Your Workflow on a <span className="text-indigo-600">3-Axis Matrix</span>
                  </h1>
                  
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    Scroll down or move your cursor to tilt the viewport. Experience fluid structural wireframes reacting dynamically to human presence.
                  </p>

                  <div className="flex justify-center items-center gap-3 pt-2">
                    {/* Controls */}
                    <div className="flex items-center gap-2 bg-slate-50 p-2 border rounded-xl text-[10px] font-mono text-slate-500">
                      <span>Deform Speed:</span>
                      <input 
                        type="range" 
                        min="0" 
                        max="3" 
                        step="0.2"
                        value={tidyMeshSpeed}
                        onChange={(e) => setTidyMeshSpeed(parseFloat(e.target.value))}
                        className="w-14 accent-indigo-600 h-1"
                      />
                      <span className="font-bold text-slate-700">{tidyMeshSpeed}x</span>
                    </div>
                  </div>
                </div>

                {/* THE WIREFRAME CANVAS */}
                <div className="mt-8 max-w-md mx-auto h-48 md:h-56 relative bg-slate-50/50 border border-slate-100 rounded-2xl overflow-hidden group">
                  <div className="absolute top-3 left-3 bg-white/95 border text-[9px] font-mono font-bold text-slate-400 p-1 rounded z-20 shadow-xs pointer-events-none uppercase">
                    3D Abstract Wireframe Mesh
                  </div>
                  <canvas 
                    ref={tidyMeshCanvasRef} 
                    className="w-full h-full block cursor-pointer"
                    title="Hover and scroll to modulate the 3D grid"
                  />
                  <div className="absolute bottom-2 right-2 bg-slate-900/90 text-[8px] font-mono text-indigo-300 px-2 py-0.5 rounded-full pointer-events-none">
                    Scroll depth: {Math.round(tidyScrollPercent * 100)}%
                  </div>
                </div>

                {/* Scrolling Cue */}
                <div className="pt-8 flex flex-col items-center justify-center text-slate-400">
                  <span className="text-[9px] font-mono uppercase tracking-widest font-bold">Scroll Down to Tilt Board</span>
                  <div className="w-1 h-6 bg-slate-100 rounded-full mt-2 relative overflow-hidden">
                    <div 
                      className="absolute top-0 left-0 w-full bg-indigo-600 rounded-full transition-all duration-300"
                      style={{ height: '50%', transform: `translateY(${tidyScrollPercent * 12}px)` }}
                    ></div>
                  </div>
                </div>
              </section>

              {/* INTERACTIVE 3D ISOMETRIC COMMAND BOARD */}
              <section id="board" className="py-12 px-6 bg-slate-50/50 relative overflow-hidden flex-1 flex flex-col justify-center">
                
                <div className="max-w-4xl mx-auto w-full mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 z-10 relative">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block animate-pulse"></span>
                      <span className="text-[10px] font-bold font-mono tracking-widest text-indigo-600 uppercase">Interactive Command Center</span>
                    </div>
                    <h2 className="text-xl font-bold font-display-tech text-slate-950 mt-1.5">
                      SLA Task Board Overview
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Drag, delete, and add custom cards below. The viewport tilts smoothly as you scrolling depth advances.
                    </p>
                  </div>

                  {/* Manual Viewport Controls */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => setIsTidyIsometric(!isTidyIsometric)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        isTidyIsometric 
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100' 
                          : 'bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {isTidyIsometric ? 'Isometric Projection ON' : 'Isometric Projection OFF'}
                    </button>
                  </div>
                </div>

                {/* Add dynamic task in TIDY */}
                <form onSubmit={addTidyCard} className="max-w-xl mx-auto w-full bg-white p-4 border border-slate-100 rounded-2xl shadow-sm mb-8 z-20 relative text-xs space-y-3">
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-bold text-slate-800">Add Live Task Card</span>
                    <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">TIDY Sandbox Creator</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Optimize WebGL environment..."
                      value={tidyNewTitle}
                      onChange={(e) => setTidyNewTitle(e.target.value)}
                      className="col-span-2 border rounded-lg p-2 outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <div className="flex gap-1.5 items-center justify-center bg-slate-50 border p-1 rounded-lg">
                      {['#FF5A5F', '#00E5FF', '#8B5CF6', '#1E293B'].map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setTidyNewColor(c)}
                          className="w-5 h-5 rounded-full border transition-all"
                          style={{ 
                            backgroundColor: c, 
                            transform: tidyNewColor === c ? 'scale(1.2)' : 'none',
                            borderColor: tidyNewColor === c ? '#000000' : 'transparent' 
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold p-2 rounded-xl text-[11px]"
                  >
                    Deploy New Project Block to Backlog
                  </button>
                </form>

                {/* THE BOARD PERSPECTIVE TILT WRAPPER */}
                <div 
                  className="relative w-full min-h-[460px] overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 flex items-center justify-center transition-all duration-300"
                  style={{ perspective: isTidyIsometric ? '1200px' : 'none' }}
                >
                  <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#4f46e5_1px,transparent_1px)] bg-[size:16px_16px]"></div>

                  {/* 3-Axis Isometric CSS Matrix projection, dynamic on scroll */}
                  <div 
                    className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 transition-all duration-700 ease-out origin-center"
                    style={isTidyIsometric ? {
                      // Smooth tilt increases on scroll
                      transform: `rotateX(${15 + tidyScrollPercent * 18}deg) rotateZ(${-15 - tidyScrollPercent * 10}deg) scale(${0.92 + tidyScrollPercent * 0.08})`,
                      transformStyle: 'preserve-3d',
                      boxShadow: '0 30px 60px rgba(0,0,0,0.04)'
                    } : {}}
                  >
                    
                    {/* BACKLOG COLUMN TRACK */}
                    <div className="bg-slate-50/70 backdrop-blur-md border border-slate-150 p-4 rounded-2xl flex flex-col min-h-[280px]">
                      <div className="flex items-center justify-between border-b pb-2.5 mb-4">
                        <span className="text-[10px] font-bold text-slate-700 font-mono uppercase tracking-wide flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                          01. BACKLOG WORK
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 font-bold">
                          {tidyTasks.filter(t => t.status === 'backlog').length}
                        </span>
                      </div>

                      <div className="space-y-3 flex-1">
                        {tidyTasks.filter(t => t.status === 'backlog').map(card => (
                          <TidyProjectCard 
                            key={card.id} 
                            card={card} 
                            is3D={isTidyIsometric}
                            onMove={(status) => moveTidyCard(card.id, status)}
                            onDelete={() => deleteTidyCard(card.id)}
                          />
                        ))}
                      </div>
                    </div>

                    {/* PROGRESS COLUMN TRACK */}
                    <div className="bg-slate-50/70 backdrop-blur-md border border-slate-150 p-4 rounded-2xl flex flex-col min-h-[280px]">
                      <div className="flex items-center justify-between border-b pb-2.5 mb-4">
                        <span className="text-[10px] font-bold text-slate-700 font-mono uppercase tracking-wide flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                          02. IN DISPATCH
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 font-bold">
                          {tidyTasks.filter(t => t.status === 'progress').length}
                        </span>
                      </div>

                      <div className="space-y-3 flex-1">
                        {tidyTasks.filter(t => t.status === 'progress').map(card => (
                          <TidyProjectCard 
                            key={card.id} 
                            card={card} 
                            is3D={isTidyIsometric}
                            onMove={(status) => moveTidyCard(card.id, status)}
                            onDelete={() => deleteTidyCard(card.id)}
                          />
                        ))}
                      </div>
                    </div>

                    {/* RESOLVED TRACK */}
                    <div className="bg-slate-50/70 backdrop-blur-md border border-slate-150 p-4 rounded-2xl flex flex-col min-h-[280px]">
                      <div className="flex items-center justify-between border-b pb-2.5 mb-4">
                        <span className="text-[10px] font-bold text-slate-700 font-mono uppercase tracking-wide flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          03. RESOLVED SLA
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 font-bold">
                          {tidyTasks.filter(t => t.status === 'resolved').length}
                        </span>
                      </div>

                      <div className="space-y-3 flex-1">
                        {tidyTasks.filter(t => t.status === 'resolved').map(card => (
                          <TidyProjectCard 
                            key={card.id} 
                            card={card} 
                            is3D={isTidyIsometric}
                            onMove={(status) => moveTidyCard(card.id, status)}
                            onDelete={() => deleteTidyCard(card.id)}
                          />
                        ))}
                      </div>
                    </div>

                  </div>
                </div>

              </section>

              {/* FOOTER */}
              <footer className="bg-slate-50 border-t border-slate-100 py-8 px-6 text-center text-slate-400 text-[10px] font-mono uppercase tracking-widest shrink-0">
                © TIDY SYSTEM CORP — ALL METRICS SECURED
              </footer>

            </div>
          ) : (
            
            /* =========================================
               WEBSITE 2: SCARABYTH (CREATIVE PORTFOLIO)
               ========================================= */
            <div 
              ref={scarabythViewportRef}
              onScroll={handleScarabythScroll}
              className="w-full h-[calc(100%-38px)] bg-black overflow-y-auto font-mono-raw text-white flex flex-col relative"
            >
              
              {/* Minimal Fine-Line Header */}
              <header className="border-b border-white/10 sticky top-0 bg-black/80 backdrop-blur-md px-6 py-4 flex items-center justify-between z-30 shrink-0 select-none">
                <span className="text-xs font-bold tracking-widest font-serif-luxury text-white italic">Scarabyth</span>
                
                <div className="hidden md:flex gap-6 text-[9px] uppercase tracking-widest text-white/50">
                  <span className="hover:text-white cursor-pointer transition-all">Manifest</span>
                  <span className="hover:text-white cursor-pointer transition-all">Case Studies</span>
                  <span className="hover:text-white cursor-pointer transition-all">Vault</span>
                </div>

                <span className="text-[9px] uppercase bg-white/5 border border-white/20 px-2.5 py-1 text-purple-400 tracking-wider">
                  ARCHIVE v2.6
                </span>
              </header>

              {/* HERO SCREEN WITH BORN OF NATURE & LIQUID CHROME CORE */}
              <section className="relative min-h-[500px] flex flex-col justify-between p-6 shrink-0 border-b border-white/10 overflow-hidden">
                {/* Luminous Purple/Violet Ambient backing lights */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-purple-900/15 blur-3xl pointer-events-none"></div>
                
                <div className="text-[8px] uppercase text-white/40 tracking-widest flex justify-between">
                  <span>[SCARABYTH LABS — TOKYO / MILAN]</span>
                  <span>[09:42:00 UTC]</span>
                </div>

                {/* THE HERO SPLIT-TEXT "BORN OF NATURE" WITH CENTERAL SHADER MOCK */}
                <div className="relative my-auto flex flex-col items-center justify-center w-full select-none">
                  
                  {/* BORN OF NATURE split heading */}
                  <div className="w-full flex justify-between items-center z-10 pointer-events-none relative">
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold font-serif-luxury text-white tracking-wider">
                      BORN
                    </h1>
                    
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold font-serif-luxury text-white tracking-wider">
                      NATURE
                    </h1>
                  </div>

                  {/* LIQUID CHROME CORE CANVAS */}
                  <div className="absolute inset-0 flex items-center justify-center z-0">
                    <div className="w-48 h-48 md:w-64 md:h-64 relative rounded-full overflow-hidden">
                      <canvas 
                        ref={scarabythChromeCanvasRef} 
                        className="w-full h-full block cursor-pointer"
                        title="Hover to deform fluid metal core; scroll to trigger explosion"
                      />
                    </div>
                  </div>

                  {/* OVERLAY INDICATOR */}
                  <div className="absolute -bottom-8 bg-black/40 border border-white/10 px-3 py-1 rounded text-[8px] text-purple-300 font-mono tracking-widest animate-pulse">
                    {scarabythScrollPercent > 0.25 
                      ? '✦ CORE DETONATED — SCROLL UP TO RECONSTRUCT' 
                      : '✦ HOVER METAL CORE TO MORPH SHAPE'}
                  </div>
                </div>

                {/* Simulated controls overlay for SCARABYTH */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-3 border-t border-white/10 pt-4 text-[9px] uppercase tracking-widest text-white/50">
                  <div className="flex items-center gap-2">
                    <span>Fluid Chrome Reflectivity:</span>
                    <input 
                      type="range" 
                      min="0.3" 
                      max="1" 
                      step="0.05"
                      value={chromeReflectivity}
                      onChange={(e) => setChromeReflectivity(parseFloat(e.target.value))}
                      className="w-16 accent-purple-500 h-1 bg-white/20 rounded"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span>Explosion Velocity:</span>
                    <input 
                      type="range" 
                      min="0.5" 
                      max="2.5" 
                      step="0.1"
                      value={particleBlastForce}
                      onChange={(e) => setParticleBlastForce(parseFloat(e.target.value))}
                      className="w-16 accent-purple-500 h-1 bg-white/20 rounded"
                    />
                  </div>
                  <span>SCROLL DOWN TO EXPLODE MASS</span>
                </div>
              </section>

              {/* STUDIO MANIFEST SECTION - DUST PARTICLES EXPLODE IN BACKGROUND */}
              <section className="relative py-24 px-6 border-b border-white/10 shrink-0 bg-black">
                {/* Conditional background particles representation */}
                <div className="absolute inset-0 bg-gradient-to-b from-purple-950/15 via-black to-black pointer-events-none"></div>

                <div className="relative z-10 max-w-xl mx-auto text-center space-y-6">
                  <span className="text-[9px] uppercase tracking-widest text-purple-400 font-bold bg-purple-950/40 border border-purple-800/40 px-3 py-1 rounded-full">
                    Studio Manifest
                  </span>
                  
                  {/* Cormorant Garamond Serif High-Contrast Header */}
                  <h2 className="text-2xl md:text-3xl font-bold font-serif-luxury text-white italic leading-tight">
                    "Scarabyth is a creative studio at the intersection of art and technology."
                  </h2>

                  <p className="text-[10px] text-white/60 leading-relaxed max-w-md mx-auto">
                    We construct immersive WebGL interfaces, custom physics shaders, and dark brutalist brand systems for pioneers of the next digital era.
                  </p>

                  <div className="pt-4 flex justify-center gap-12 text-[10px] text-white/40 border-t border-white/5 mt-8">
                    <div>
                      <p className="text-white font-bold text-sm">+78</p>
                      <p className="uppercase tracking-widest text-[8px] mt-0.5">ARCHIVED RELEASES</p>
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm">+14</p>
                      <p className="uppercase tracking-widest text-[8px] mt-0.5">WEBGL METABALLS</p>
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm">2026</p>
                      <p className="uppercase tracking-widest text-[8px] mt-0.5">ESTABLISHED YEAR</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* OFF-GRID CASE STUDIES SECTION */}
              <section className="py-20 px-6 space-y-16 bg-black shrink-0">
                <div className="max-w-xl mx-auto text-left border-l border-white/10 pl-4">
                  <span className="text-[8px] uppercase text-purple-400">03 / INDEX RELEASES</span>
                  <h3 className="text-lg font-bold font-serif-luxury text-white mt-1">
                    Off-Grid Case Studies
                  </h3>
                  <p className="text-[10px] text-white/40 mt-1 uppercase">Stark asymmetrical layouts pairing raw frames with luxury editorial serifs.</p>
                </div>

                <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                  
                  {/* Case 1: AETHER */}
                  <div 
                    onMouseEnter={() => setScarabythHoveredCase(0)}
                    onMouseLeave={() => setScarabythHoveredCase(null)}
                    className="relative border border-white/10 p-4 rounded bg-black/40 group hover:border-purple-500/50 transition-all cursor-pointer"
                  >
                    <span className="absolute top-2 right-2 text-[8px] text-white/30 font-mono tracking-widest">
                      [+7 ARCHIVE]
                    </span>
                    <div className="h-44 bg-slate-900 rounded overflow-hidden relative">
                      <img 
                        src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80" 
                        alt="Aether WebGL" 
                        className="w-full h-full object-cover opacity-60 group-hover:opacity-90 group-hover:scale-105 transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                    </div>
                    
                    <h4 className="text-lg font-bold font-serif-luxury mt-3 text-white italic group-hover:text-purple-300 transition-all">
                      01 / AETHER DIGITAL FASHION
                    </h4>
                    <p className="text-[9px] text-white/50 uppercase mt-1 tracking-widest">Procedural dynamic yarn-shader environment mapping.</p>
                  </div>

                  {/* Case 2: CHROME VORTEX - Asymmetric shift */}
                  <div 
                    onMouseEnter={() => setScarabythHoveredCase(1)}
                    onMouseLeave={() => setScarabythHoveredCase(null)}
                    className="relative border border-white/10 p-4 rounded bg-black/40 group hover:border-purple-500/50 transition-all cursor-pointer md:mt-8"
                  >
                    <span className="absolute top-2 right-2 text-[8px] text-white/30 font-mono tracking-widest">
                      [+12 EXPERIMENTS]
                    </span>
                    <div className="h-44 bg-slate-900 rounded overflow-hidden relative">
                      <img 
                        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80" 
                        alt="Vortex WebGL" 
                        className="w-full h-full object-cover opacity-60 group-hover:opacity-90 group-hover:scale-105 transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                    </div>
                    
                    <h4 className="text-lg font-bold font-serif-luxury mt-3 text-white italic group-hover:text-purple-300 transition-all">
                      02 / CHROME VORTEX WEBGL
                    </h4>
                    <p className="text-[9px] text-white/50 uppercase mt-1 tracking-widest">Aggressive fluid mercury displacement shader.</p>
                  </div>

                </div>
              </section>

              {/* FINE LINE FOOTER */}
              <footer className="border-t border-white/10 py-8 text-center text-white/30 text-[8px] uppercase tracking-widest shrink-0 bg-black">
                [SCARABYTH CORP — ENCRYPTED ARCHIVE 2026]
              </footer>

            </div>
          )}

        </div>
      </div>

    </div>
  );
}

// TIDY helper sub-component for project task card
function TidyProjectCard({ 
  card, 
  is3D, 
  onMove, 
  onDelete 
}: { 
  card: TaskCard; 
  is3D: boolean;
  onMove: (status: 'backlog' | 'progress' | 'resolved') => void;
  onDelete: () => void;
  key?: any;
}) {
  return (
    <div 
      className="bg-white border border-slate-150 p-3.5 rounded-xl transition-all duration-300 hover:scale-[1.03] shadow-xs hover:shadow-lg relative group"
      style={{ 
        borderLeft: `3.5px solid ${card.color}`,
        transform: is3D ? 'translateZ(20px)' : 'none',
        transformStyle: 'preserve-3d'
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-[8px] font-bold font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded uppercase tracking-wider">
          {card.category}
        </span>
        <button 
          onClick={onDelete}
          className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
          title="Remove task card"
        >
          <Trash className="w-3.5 h-3.5" />
        </button>
      </div>

      <h4 className="text-xs font-bold text-slate-900 leading-snug">{card.title}</h4>

      <div className="flex items-center gap-2 mt-3.5 pt-2.5 border-t border-slate-100/80 justify-between">
        <div className="flex items-center gap-1.5">
          <img src={card.avatar} alt={card.assignee} className="w-5 h-5 rounded-full border border-slate-100" />
          <span className="text-[9px] font-semibold text-slate-500">{card.assignee.split(' ')[0]}</span>
        </div>

        <span className="text-[8px] font-mono font-bold text-slate-400">
          {card.deadline}
        </span>
      </div>

      {/* SLA Tracks movement controller */}
      <div className="flex justify-end gap-1 mt-3 border-t border-dashed border-slate-100 pt-2 opacity-80 hover:opacity-100 transition-opacity">
        {card.status !== 'backlog' && (
          <button 
            onClick={() => onMove('backlog')}
            className="text-[8px] bg-slate-50 hover:bg-slate-100 border text-slate-500 px-1.5 py-0.5 rounded font-mono font-bold"
          >
            Backlog
          </button>
        )}
        {card.status !== 'progress' && (
          <button 
            onClick={() => onMove('progress')}
            className="text-[8px] bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-mono font-bold"
          >
            Dispatch
          </button>
        )}
        {card.status !== 'resolved' && (
          <button 
            onClick={() => onMove('resolved')}
            className="text-[8px] bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-mono font-bold"
          >
            Resolve
          </button>
        )}
      </div>
    </div>
  );
}
