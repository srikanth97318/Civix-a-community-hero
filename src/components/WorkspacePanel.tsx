/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, MouseEvent, FormEvent } from 'react';
import { 
  Sparkles, Calendar, User, Plus, Layers, Grid, Trello, Clock, 
  RotateCw, Play, Pause, ChevronRight, Sliders, CheckCircle, Flame 
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  deadline: string;
  ownerName: string;
  ownerAvatar: string;
  color: string; // Tailwind bg-class e.g., 'indigo', 'rose', 'emerald', 'amber', 'cyan'
  status: 'todo' | 'progress' | 'done';
}

const INITIAL_TASKS: Task[] = [
  {
    id: 't_1',
    title: 'Pothole patch on Market St',
    deadline: '2026-07-02',
    ownerName: 'Tech Crew Alpha',
    ownerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    color: 'border-l-rose-500 hover:shadow-rose-100/40 bg-rose-50/10',
    status: 'progress'
  },
  {
    id: 't_2',
    title: 'Water main pressure test',
    deadline: '2026-07-01',
    ownerName: 'SFPUC Hydrologists',
    ownerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    color: 'border-l-blue-500 hover:shadow-blue-100/40 bg-blue-50/10',
    status: 'todo'
  },
  {
    id: 't_3',
    title: 'Replace Cole St Luminaire',
    deadline: '2026-06-30',
    ownerName: 'Elena Rostova',
    ownerAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80',
    color: 'border-l-amber-500 hover:shadow-amber-100/40 bg-amber-50/10',
    status: 'done'
  },
  {
    id: 't_4',
    title: 'Valencia waste sweep order',
    deadline: '2026-07-03',
    ownerName: 'Recology Team B',
    ownerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    color: 'border-l-emerald-500 hover:shadow-emerald-100/40 bg-emerald-50/10',
    status: 'todo'
  }
];

export default function WorkspacePanel() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  
  // Custom Task creator state
  const [showCreator, setShowCreator] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');
  const [newTaskOwner, setNewTaskOwner] = useState('Sarah Jenkins');
  const [newTaskColor, setNewTaskColor] = useState('indigo');

  // Wave controls for the 3D Abstract Wave Interface
  const [waveOffset, setWaveOffset] = useState(0);
  const [waveSpeed, setWaveSpeed] = useState(1);
  const [isWaveMoving, setIsWaveMoving] = useState(true);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // 3D Isometric View perspective controls
  const [is3DMode, setIs3DMode] = useState(true);
  const [rotationX, setRotationX] = useState(16);
  const [rotationY, setRotationY] = useState(-18);
  const [zoomLevel, setZoomLevel] = useState(1.0);

  // Animate Wave frame loops
  useEffect(() => {
    if (!isWaveMoving) return;
    let animId: number;
    const update = () => {
      setWaveOffset((prev) => (prev + waveSpeed * 0.05) % (Math.PI * 4));
      animId = requestAnimationFrame(update);
    };
    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, [isWaveMoving, waveSpeed]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const colorsMap: Record<string, string> = {
      rose: 'border-l-rose-500 hover:shadow-rose-100/40 bg-rose-50/10',
      blue: 'border-l-blue-500 hover:shadow-blue-100/40 bg-blue-50/10',
      amber: 'border-l-amber-500 hover:shadow-amber-100/40 bg-amber-50/10',
      emerald: 'border-l-emerald-500 hover:shadow-emerald-100/40 bg-emerald-50/10',
      indigo: 'border-l-indigo-500 hover:shadow-indigo-100/40 bg-indigo-50/10'
    };

    const newTask: Task = {
      id: `task_${Date.now()}`,
      title: newTaskTitle,
      deadline: newTaskDeadline || '2026-07-10',
      ownerName: newTaskOwner,
      ownerAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      color: colorsMap[newTaskColor] || colorsMap.indigo,
      status: 'todo'
    };

    setTasks((prev) => [...prev, newTask]);
    setNewTaskTitle('');
    setShowCreator(false);
  };

  const moveTaskStatus = (id: string, nextStatus: 'todo' | 'progress' | 'done') => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: nextStatus } : t));
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* 1. Header Overview & Features Section */}
      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm relative overflow-hidden">
        {/* Colorful dynamic backdrop glow */}
        <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-indigo-100/40 blur-3xl"></div>
        <div className="absolute -bottom-16 -left-16 w-80 h-80 rounded-full bg-pink-100/20 blur-3xl"></div>

        <div className="relative z-10 space-y-4">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full font-mono">
              Website Overview & Features
            </span>
            <h2 className="text-xl font-extrabold text-slate-800 tracking-tight mt-2.5">
              Hyperlocal Collaboration Command & 3D Boards
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Experience modern tactical urbanism. Coordinate civic repair task forces, visualize hot tracks in isometric perspective, and explore responsive interactive design layers.
            </p>
          </div>

          {/* Core Feature Matrix summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100/80 hover:bg-white transition-all">
              <span className="text-indigo-600 bg-indigo-50 p-1.5 rounded-lg inline-block">
                <Trello className="w-4 h-4" />
              </span>
              <h4 className="text-xs font-bold text-slate-800 mt-2.5">Task Management</h4>
              <p className="text-[10px] text-slate-500 leading-normal mt-1">
                Visual card boards tracking deadlines, assignees, and state updates.
              </p>
            </div>

            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100/80 hover:bg-white transition-all">
              <span className="text-pink-600 bg-pink-50 p-1.5 rounded-lg inline-block">
                <Sparkles className="w-4 h-4 animate-spin-slow" />
              </span>
              <h4 className="text-xs font-bold text-slate-800 mt-2.5">Dynamic Wave</h4>
              <p className="text-[10px] text-slate-500 leading-normal mt-1">
                Colorful, responsive 3D vector waves reacting to user mouse exploration.
              </p>
            </div>

            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100/80 hover:bg-white transition-all">
              <span className="text-amber-600 bg-amber-50 p-1.5 rounded-lg inline-block">
                <Layers className="w-4 h-4" />
              </span>
              <h4 className="text-xs font-bold text-slate-800 mt-2.5">Isometric Layouts</h4>
              <p className="text-[10px] text-slate-500 leading-normal mt-1">
                Tactile angled kanban boards delivering depth to standard dashboard views.
              </p>
            </div>

            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100/80 hover:bg-white transition-all">
              <span className="text-emerald-600 bg-emerald-50 p-1.5 rounded-lg inline-block">
                <Grid className="w-4 h-4" />
              </span>
              <h4 className="text-xs font-bold text-slate-800 mt-2.5">Task Boards</h4>
              <p className="text-[10px] text-slate-500 leading-normal mt-1">
                Vibrant accent colors, soft shadows, and clean modern styling guidelines.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Dynamic Wave Interface Section */}
      <div 
        onMouseMove={handleMouseMove}
        className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 overflow-hidden relative"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-500 animate-pulse" />
              Dynamic 3D Abstract Wave Interface
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Move your cursor across this canvas or change settings to modulate wave metrics</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Wave Modulation Controls */}
            <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-lg border text-xs font-mono">
              <Sliders className="w-3.5 h-3.5 text-slate-400" />
              <label className="text-[10px] font-bold text-slate-500">Speed:</label>
              <input 
                type="range" 
                min="0.2" 
                max="3" 
                step="0.1"
                value={waveSpeed}
                onChange={(e) => setWaveSpeed(parseFloat(e.target.value))}
                className="w-16 accent-indigo-600 h-1 rounded"
              />
              <span className="text-[9px] text-slate-400 font-bold">{waveSpeed}x</span>
            </div>

            <button
              onClick={() => setIsWaveMoving(!isWaveMoving)}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              {isWaveMoving ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="font-mono text-[9px] font-bold">{isWaveMoving ? 'Pause' : 'Start'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Canvas/SVG container rendering vector 3D wave structures */}
        <div className="w-full h-48 bg-slate-950 rounded-xl relative overflow-hidden flex items-center justify-center">
          
          {/* Wave Grid Vectors */}
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#ec4899" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.8" />
              </linearGradient>

              <linearGradient id="waveGrad2" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.5" />
              </linearGradient>

              <linearGradient id="waveGrad3" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#eab308" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.4" />
              </linearGradient>
            </defs>

            {/* Back ambient wave */}
            <path 
              d={`
                M 0 96 
                C 150 ${96 + Math.sin(waveOffset * 0.8 + mousePos.x * 2) * 45}, 
                  300 ${96 + Math.cos(waveOffset * 1.1 + mousePos.y * 3) * 55}, 
                  450 ${96 + Math.sin(waveOffset * 0.9 - mousePos.x * 1.5) * 40} 
                C 600 ${96 + Math.cos(waveOffset * 1.3 + mousePos.y * 2.5) * 60}, 
                  750 ${96 + Math.sin(waveOffset * 0.7 + mousePos.x * 3) * 35}, 
                  900 96 
                L 900 192 L 0 192 Z
              `} 
              fill="url(#waveGrad3)"
              className="transition-all duration-300"
            />

            {/* Middle wave */}
            <path 
              d={`
                M 0 96 
                C 120 ${96 + Math.cos(waveOffset + mousePos.y * 4) * 35}, 
                  280 ${96 + Math.sin(waveOffset * 1.2 - mousePos.x * 2) * 50}, 
                  440 ${96 + Math.cos(waveOffset * 0.8 + mousePos.y * 1.5) * 30} 
                C 600 ${96 + Math.sin(waveOffset * 1.4 + mousePos.x * 3) * 45}, 
                  760 ${96 + Math.cos(waveOffset * 0.9 - mousePos.y * 2) * 35}, 
                  900 96 
                L 900 192 L 0 192 Z
              `} 
              fill="url(#waveGrad2)"
              className="transition-all duration-300"
            />

            {/* Foreground colorful primary wave */}
            <path 
              d={`
                M 0 96 
                C 100 ${96 + Math.sin(waveOffset * 1.5 - mousePos.x * 3) * 25}, 
                  260 ${96 + Math.cos(waveOffset * 0.9 + mousePos.y * 2) * 40}, 
                  420 ${96 + Math.sin(waveOffset * 1.3 - mousePos.x * 1.8) * 20} 
                C 580 ${96 + Math.cos(waveOffset * 1.1 + mousePos.y * 3) * 35}, 
                  740 ${96 + Math.sin(waveOffset * 1.6 + mousePos.x * 2.5) * 30}, 
                  900 96 
                L 900 192 L 0 192 Z
              `} 
              fill="url(#waveGrad1)"
              className="transition-all duration-300"
            />

            {/* Isometric abstract grid particles */}
            {Array.from({ length: 14 }).map((_, i) => {
              const xPos = 40 + i * 65;
              const yBase = 96 + Math.sin(waveOffset * 1.2 + i * 0.5) * 30;
              return (
                <g key={i} className="opacity-40">
                  <circle cx={xPos} cy={yBase} r="3" fill="#ffffff" />
                  <line x1={xPos} y1={yBase} x2={xPos} y2="192" stroke="#ffffff" strokeWidth="0.5" strokeDasharray="2 3" />
                </g>
              );
            })}
          </svg>

          {/* Interactive cursor tracking info overlays */}
          <div className="absolute right-4 top-4 bg-slate-900/85 backdrop-blur border border-slate-800 text-[10px] font-mono text-cyan-400 p-2 rounded-lg pointer-events-none">
            <p>Freq: {Math.round((waveSpeed * 1.5) * 10) / 10} Hz</p>
            <p>Offset X: {Math.round(mousePos.x * 100)}%</p>
            <p>Offset Y: {Math.round(mousePos.y * 100)}%</p>
          </div>

          <div className="absolute bottom-4 left-4 z-10">
            <span className="text-[11px] font-semibold text-white/90 bg-white/10 px-2 py-0.5 rounded-md backdrop-blur">
              Hover to Modulate Wave Curves
            </span>
          </div>
        </div>
      </div>

      {/* 3. 3D Isometric Boards & Task management Section */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              3D Isometric Boards & Cards
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Toggle 3D visual angle view on and off to optimize perspective layouts</p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Perspective Tweakers */}
            {is3DMode && (
              <div className="flex items-center gap-2 bg-white border p-1.5 rounded-lg text-[10px] font-mono text-slate-500">
                <span>Yaw Y:</span>
                <input 
                  type="range" 
                  min="-35" 
                  max="0" 
                  value={rotationY}
                  onChange={(e) => setRotationY(parseInt(e.target.value))}
                  className="w-14 accent-indigo-600 h-1"
                />
                <span>Pitch X:</span>
                <input 
                  type="range" 
                  min="5" 
                  max="35" 
                  value={rotationX}
                  onChange={(e) => setRotationX(parseInt(e.target.value))}
                  className="w-14 accent-indigo-600 h-1"
                />
              </div>
            )}

            <button
              onClick={() => setIs3DMode(!is3DMode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                is3DMode 
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                  : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
              }`}
            >
              <RotateCw className={`w-3.5 h-3.5 ${is3DMode ? 'animate-spin-slow' : ''}`} />
              <span>{is3DMode ? '3D Angle On' : 'Standard View'}</span>
            </button>

            <button
              onClick={() => setShowCreator(!showCreator)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Card</span>
            </button>
          </div>
        </div>

        {/* Task Creator form panel overlay */}
        {showCreator && (
          <form 
            onSubmit={handleAddTask}
            className="bg-slate-50 border border-slate-200 p-4 rounded-xl max-w-xl animate-fade-in space-y-3"
          >
            <div className="flex items-center justify-between border-b pb-2">
              <span className="text-xs font-bold text-slate-800">Add Collaborative Task Card</span>
              <button 
                type="button" 
                onClick={() => setShowCreator(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 font-mono uppercase mb-1">Task Title</label>
                <input
                  type="text"
                  placeholder="e.g. Conduct sewage inspection..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full border p-2 bg-white rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 font-mono uppercase mb-1">Task Owner Group</label>
                <select
                  value={newTaskOwner}
                  onChange={(e) => setNewTaskOwner(e.target.value)}
                  className="w-full border p-2 bg-white rounded-lg outline-none"
                >
                  <option value="Sarah Jenkins">Sarah Jenkins (Tech Lead)</option>
                  <option value="Municipal Transit Board">Municipal Transit Board</option>
                  <option value="SFPUC Hydrologists">SFPUC Hydrologists</option>
                  <option value="Recology Sweep Crew">Recology Sweep Crew</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 font-mono uppercase mb-1">Deadline Date</label>
                <input
                  type="date"
                  value={newTaskDeadline}
                  onChange={(e) => setNewTaskDeadline(e.target.value)}
                  className="w-full border p-2 bg-white rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 font-mono uppercase mb-1">Theme Accent Color</label>
                <div className="flex gap-2 pt-1">
                  {['rose', 'blue', 'amber', 'emerald', 'indigo'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewTaskColor(c)}
                      className={`w-6 h-6 rounded-full border-2 transition-all ${
                        c === 'rose' ? 'bg-rose-500' :
                        c === 'blue' ? 'bg-blue-500' :
                        c === 'amber' ? 'bg-amber-500' :
                        c === 'emerald' ? 'bg-emerald-500' : 'bg-indigo-500'
                      } ${newTaskColor === c ? 'ring-2 ring-slate-800 border-white scale-110' : 'border-transparent'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-lg text-xs shadow"
            >
              Add Card to Track
            </button>
          </form>
        )}

        {/* 3D Isometric View Wrapper Canvas */}
        <div 
          className="relative bg-slate-50 border border-slate-100 rounded-2xl p-6 min-h-[480px] overflow-hidden flex items-center justify-center transition-all"
          style={{ perspective: is3DMode ? '1000px' : 'none' }}
        >
          {/* Subtle Grid dots mimicking planning table */}
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#808080_1px,transparent_1px)] bg-[size:16px_16px]"></div>

          {/* Isometric Transform Container */}
          <div 
            className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 transition-all duration-500 ease-out origin-center"
            style={is3DMode ? {
              transform: `rotateX(${rotationX}deg) rotateY(${rotationY}deg) scale(${zoomLevel})`,
              transformStyle: 'preserve-3d',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.06)'
            } : {}}
          >
            
            {/* Column Track 1: To Do */}
            <div 
              className="bg-white/80 backdrop-blur border border-slate-200/80 p-4 rounded-2xl shadow-sm space-y-4 relative"
              style={is3DMode ? { transform: 'translateZ(10px)', transformStyle: 'preserve-3d' } : {}}
            >
              <div className="flex items-center justify-between border-b pb-2.5">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                  To Do Track
                </span>
                <span className="text-[10px] font-bold text-slate-400 font-mono">
                  {tasks.filter(t => t.status === 'todo').length}
                </span>
              </div>

              <div className="space-y-3 min-h-[220px]">
                {tasks.filter(t => t.status === 'todo').map((task) => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    is3D={is3DMode}
                    onMove={(status) => moveTaskStatus(task.id, status)} 
                    onDelete={() => removeTask(task.id)}
                  />
                ))}

                {tasks.filter(t => t.status === 'todo').length === 0 && (
                  <p className="text-[10px] text-slate-400 text-center py-12 italic">Track fully cleared.</p>
                )}
              </div>
            </div>

            {/* Column Track 2: In Progress */}
            <div 
              className="bg-white/80 backdrop-blur border border-slate-200/80 p-4 rounded-2xl shadow-sm space-y-4 relative"
              style={is3DMode ? { transform: 'translateZ(20px)', transformStyle: 'preserve-3d' } : {}}
            >
              <div className="flex items-center justify-between border-b pb-2.5">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
                  Active Dispatch
                </span>
                <span className="text-[10px] font-bold text-slate-400 font-mono">
                  {tasks.filter(t => t.status === 'progress').length}
                </span>
              </div>

              <div className="space-y-3 min-h-[220px]">
                {tasks.filter(t => t.status === 'progress').map((task) => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    is3D={is3DMode}
                    onMove={(status) => moveTaskStatus(task.id, status)} 
                    onDelete={() => removeTask(task.id)}
                  />
                ))}

                {tasks.filter(t => t.status === 'progress').length === 0 && (
                  <p className="text-[10px] text-slate-400 text-center py-12 italic">No items currently active.</p>
                )}
              </div>
            </div>

            {/* Column Track 3: Done */}
            <div 
              className="bg-white/80 backdrop-blur border border-slate-200/80 p-4 rounded-2xl shadow-sm space-y-4 relative"
              style={is3DMode ? { transform: 'translateZ(30px)', transformStyle: 'preserve-3d' } : {}}
            >
              <div className="flex items-center justify-between border-b pb-2.5">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  SLA Resolved
                </span>
                <span className="text-[10px] font-bold text-slate-400 font-mono">
                  {tasks.filter(t => t.status === 'done').length}
                </span>
              </div>

              <div className="space-y-3 min-h-[220px]">
                {tasks.filter(t => t.status === 'done').map((task) => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    is3D={is3DMode}
                    onMove={(status) => moveTaskStatus(task.id, status)} 
                    onDelete={() => removeTask(task.id)}
                  />
                ))}

                {tasks.filter(t => t.status === 'done').length === 0 && (
                  <p className="text-[10px] text-slate-400 text-center py-12 italic">No resolutions logged.</p>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}

// Single interactive Task card with tactile 3D hover effects
function TaskCard({ 
  task, 
  is3D, 
  onMove, 
  onDelete 
}: { 
  task: Task; 
  is3D: boolean;
  onMove: (status: 'todo' | 'progress' | 'done') => void; 
  onDelete: () => void;
  key?: any;
}) {
  return (
    <div 
      className={`border border-slate-100 bg-white p-3.5 rounded-xl border-l-4 transition-all duration-300 hover:scale-[1.03] shadow-sm hover:shadow-md ${task.color}`}
      style={is3D ? { transform: 'translateZ(15px)', transformStyle: 'preserve-3d' } : {}}
    >
      <h4 className="text-xs font-extrabold text-slate-800 line-clamp-2 leading-relaxed">{task.title}</h4>

      <div className="flex items-center gap-2 mt-3.5 border-t pt-2.5 text-[10px] text-slate-400">
        <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        <span className="font-mono">{task.deadline}</span>
      </div>

      <div className="flex items-center justify-between gap-2 mt-2 border-b pb-2.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <img src={task.ownerAvatar} alt={task.ownerName} className="w-5 h-5 rounded-full border shadow-sm flex-shrink-0" />
          <span className="text-[10px] font-semibold text-slate-600 truncate">{task.ownerName}</span>
        </div>
      </div>

      {/* Task state flow buttons */}
      <div className="flex items-center justify-between gap-1 mt-2.5">
        <button 
          onClick={onDelete}
          className="text-[9px] font-bold text-rose-500 hover:underline px-1 py-0.5 rounded"
        >
          Remove
        </button>

        <div className="flex gap-1">
          {task.status !== 'todo' && (
            <button
              onClick={() => onMove('todo')}
              className="text-[9px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono"
            >
              Todo
            </button>
          )}

          {task.status !== 'progress' && (
            <button
              onClick={() => onMove('progress')}
              className="text-[9px] font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-mono"
            >
              Active
            </button>
          )}

          {task.status !== 'done' && (
            <button
              onClick={() => onMove('done')}
              className="text-[9px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-mono"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
