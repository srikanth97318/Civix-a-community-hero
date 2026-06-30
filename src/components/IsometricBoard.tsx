/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { Issue, IssueCategory, IssueSeverity, IssueStatus } from '../types';
import { 
  Plus, Calendar, User as UserIcon, ArrowRight, CheckCircle2, Clock, 
  Sparkles, Layers, Grid, ChevronRight, X, AlertCircle 
} from 'lucide-react';

interface IsometricBoardProps {
  issues: Issue[];
  onIssueCreated: (newIssue: any) => void;
  onStatusChange: (issueId: string, status: IssueStatus) => void;
}

const AVAILABLE_OWNERS = [
  { name: 'Marcus Vance', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80', dept: 'Public Works' },
  { name: 'Sarah Jenkins', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80', dept: 'Water & Power' },
  { name: 'Elena Rostova', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=100&q=80', dept: 'Sanitation' },
  { name: 'Liam Sterling', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80', dept: 'Transit Agency' }
];

export default function IsometricBoard({ issues, onIssueCreated, onStatusChange }: IsometricBoardProps) {
  const [isIsometric, setIsIsometric] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<IssueCategory>('infrastructure');
  const [newSeverity, setNewSeverity] = useState<IssueSeverity>('medium');
  const [newOwner, setNewOwner] = useState(AVAILABLE_OWNERS[0].name);
  const [newDeadline, setNewDeadline] = useState('48 Hours');

  // Group issues into tracks
  const reported = issues.filter(i => i.status === 'reported');
  const inProgress = issues.filter(i => i.status === 'in_progress');
  const resolved = issues.filter(i => i.status === 'resolved');

  // Submit hander
  const handleCreateTask = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const chosenOwner = AVAILABLE_OWNERS.find(o => o.name === newOwner) || AVAILABLE_OWNERS[0];

    const mockIssue: any = {
      id: `task_${Date.now()}`,
      title: newTitle,
      description: newDesc || 'No further contextual description provided.',
      category: newCategory,
      severity: newSeverity,
      status: 'reported',
      location: { lat: 37.7749, lng: -122.4194 },
      address: 'Simulated Central Grid HQ, San Francisco',
      imageUrl: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&w=400&q=80',
      upvotes: 1,
      votedUsers: ['user_1'],
      verifiedBy: [],
      reportedBy: 'City Dispatch Coordinator',
      reportedByUserId: 'user_1',
      reportedAt: new Date().toISOString(),
      authority: chosenOwner.dept,
      estimatedTime: newDeadline,
      urgencyScore: newSeverity === 'high' ? 85 : newSeverity === 'medium' ? 55 : 25,
      isFakeReport: false,
      isDuplicate: false,
      duplicateOf: null,
      summary: `Automated dispatcher allocated task to ${chosenOwner.name}.`,
      updates: [{
        status: 'reported',
        comment: `Task compiled. Target deadline: ${newDeadline}. Assigned to ${chosenOwner.name}.`,
        updatedAt: new Date().toISOString()
      }]
    };

    onIssueCreated(mockIssue);
    
    // reset form
    setNewTitle('');
    setNewDesc('');
    setIsAddOpen(false);
  };

  const getSeverityStyle = (severity: IssueSeverity) => {
    switch (severity) {
      case 'high': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'medium': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'low': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const getCategoryColor = (category: IssueCategory) => {
    switch (category) {
      case 'infrastructure': return 'border-l-red-500';
      case 'utilities': return 'border-l-amber-500';
      case 'sanitation': return 'border-l-emerald-500';
      case 'safety': return 'border-l-blue-500';
      case 'environmental': return 'border-l-purple-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* View Switcher and Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-indigo-600" />
            3D Isometric Project Board
          </h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            Visualize and queue community work orders on a futuristic angled workspace.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Flat 2D / 3D Toggle */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1">
            <button
              onClick={() => setIsIsometric(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                !isIsometric ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              Flat Kanban
            </button>
            <button
              onClick={() => setIsIsometric(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isIsometric ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              3D Perspective
            </button>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 shadow-md hover:shadow-indigo-100 transition-all"
          >
            <Plus className="w-4 h-4" />
            New Card
          </button>
        </div>
      </div>

      {/* Isometric Grid Container */}
      <div className="w-full overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-tr from-slate-50 to-indigo-50/10 p-6 min-h-[500px]">
        <div 
          className={`grid grid-cols-1 md:grid-cols-3 gap-6 transition-all duration-700 ease-out origin-center ${
            isIsometric 
              ? '[transform:perspective(1000px)_rotateX(20deg)_rotateY(-5deg)_rotateZ(2deg)] scale-[0.98]' 
              : ''
          }`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* TRACK 1: REPORTED */}
          <div className="bg-white/70 backdrop-blur-md rounded-2xl p-4 border border-slate-100 flex flex-col min-h-[400px] shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <span className="text-xs font-bold text-slate-700 tracking-wide uppercase font-mono flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                Reported Queue
              </span>
              <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                {reported.length}
              </span>
            </div>

            <div className="flex-1 space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {reported.map(issue => (
                <div 
                  key={issue.id} 
                  className={`bg-white rounded-xl p-3.5 border-l-4 border border-slate-100/80 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group relative cursor-pointer ${getCategoryColor(issue.category)}`}
                  style={{ transform: isIsometric ? 'translateZ(15px)' : 'none' }}
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <span className="text-[9px] uppercase tracking-wider font-mono font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                      {issue.category}
                    </span>
                    <span className={`text-[8px] font-bold uppercase px-1.5 py-0.25 rounded border ${getSeverityStyle(issue.severity)}`}>
                      {issue.severity}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{issue.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{issue.description}</p>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 mt-2.5 text-[9px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-indigo-400" />
                      SLA: {issue.estimatedTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <UserIcon className="w-3 h-3 text-indigo-400" />
                      {issue.reportedBy.split(' ')[0]}
                    </span>
                  </div>

                  {/* Dynamic Action to progress track */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); onStatusChange(issue.id, 'in_progress'); }}
                    className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 p-1 rounded"
                    title="Dispatch to Team"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {reported.length === 0 && (
                <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2" />
                  <p className="text-[10px]">Queue completely cleared</p>
                </div>
              )}
            </div>
          </div>

          {/* TRACK 2: IN PROGRESS */}
          <div className="bg-white/70 backdrop-blur-md rounded-2xl p-4 border border-slate-100 flex flex-col min-h-[400px] shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <span className="text-xs font-bold text-slate-700 tracking-wide uppercase font-mono flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                In Progress
              </span>
              <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                {inProgress.length}
              </span>
            </div>

            <div className="flex-1 space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {inProgress.map(issue => (
                <div 
                  key={issue.id} 
                  className={`bg-white rounded-xl p-3.5 border-l-4 border border-slate-100/80 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group relative cursor-pointer ${getCategoryColor(issue.category)}`}
                  style={{ transform: isIsometric ? 'translateZ(20px)' : 'none' }}
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <span className="text-[9px] uppercase tracking-wider font-mono font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                      {issue.category}
                    </span>
                    <span className={`text-[8px] font-bold uppercase px-1.5 py-0.25 rounded border ${getSeverityStyle(issue.severity)}`}>
                      {issue.severity}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{issue.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{issue.description}</p>

                  {/* Owner/Department info */}
                  <div className="flex items-center gap-2 mt-2 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                    <img 
                      src={AVAILABLE_OWNERS[0].avatar} 
                      alt="Owner" 
                      className="w-5 h-5 rounded-full border border-slate-200"
                    />
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold text-slate-700 truncate">{issue.authority}</p>
                      <p className="text-[8px] text-slate-400 uppercase font-mono">Dispatched Tech</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 mt-2.5 text-[9px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-indigo-400" />
                      Work Order Active
                    </span>
                  </div>

                  {/* Dynamic Action to progress track */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); onStatusChange(issue.id, 'resolved'); }}
                    className="absolute bottom-2.5 right-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 p-1 rounded transition-all shadow-sm"
                    title="Mark Resolved"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {inProgress.length === 0 && (
                <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                  <Clock className="w-8 h-8 text-slate-200 mb-2 animate-pulse" />
                  <p className="text-[10px]">No active work orders</p>
                </div>
              )}
            </div>
          </div>

          {/* TRACK 3: RESOLVED */}
          <div className="bg-white/70 backdrop-blur-md rounded-2xl p-4 border border-slate-100 flex flex-col min-h-[400px] shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <span className="text-xs font-bold text-slate-700 tracking-wide uppercase font-mono flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Completed Repairs
              </span>
              <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                {resolved.length}
              </span>
            </div>

            <div className="flex-1 space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {resolved.map(issue => (
                <div 
                  key={issue.id} 
                  className={`bg-slate-50/50 rounded-xl p-3.5 border-l-4 border border-slate-100 shadow-sm transition-all duration-300 group opacity-85 hover:opacity-100 cursor-pointer ${getCategoryColor(issue.category)}`}
                  style={{ transform: isIsometric ? 'translateZ(10px)' : 'none' }}
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <span className="text-[9px] uppercase tracking-wider font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                      {issue.category}
                    </span>
                    <span className="text-[8px] font-bold uppercase px-1.5 py-0.25 rounded bg-emerald-50 text-emerald-700">
                      RESOLVED
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-700 line-clamp-1 line-through">{issue.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{issue.description}</p>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 mt-2.5 text-[9px] text-emerald-600 font-mono">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      Completed Repair
                    </span>
                  </div>
                </div>
              ))}

              {resolved.length === 0 && (
                <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                  <AlertCircle className="w-8 h-8 text-slate-200 mb-2" />
                  <p className="text-[10px]">No completed cases yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Task Creation Modal Overlay */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-100 shadow-2xl relative animate-fade-in">
            <button 
              onClick={() => setIsAddOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-indigo-600 mb-4">
              <Sparkles className="w-5 h-5 animate-pulse" />
              <h3 className="font-bold text-slate-800 text-base">Schedule New Work Order Card</h3>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">
                  Work Order / Incident Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Broken Fire Hydrant, Sinkhole repair..."
                  className="w-full text-xs p-3 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">
                  Contextual Details
                </label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Summarize coordinates, team briefs, or urgent risks..."
                  className="w-full text-xs p-3 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all h-20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as IssueCategory)}
                    className="w-full text-[11px] p-2.5 border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white outline-none"
                  >
                    <option value="infrastructure">Infrastructure</option>
                    <option value="utilities">Utilities</option>
                    <option value="sanitation">Sanitation</option>
                    <option value="safety">Public Safety</option>
                    <option value="environmental">Environmental</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">
                    Priority / Severity
                  </label>
                  <select
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value as IssueSeverity)}
                    className="w-full text-[11px] p-2.5 border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white outline-none"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">
                    Assigned Owner
                  </label>
                  <select
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    className="w-full text-[11px] p-2.5 border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white outline-none"
                  >
                    {AVAILABLE_OWNERS.map(owner => (
                      <option key={owner.name} value={owner.name}>
                        {owner.name} ({owner.dept})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">
                    Target SLA / Deadline
                  </label>
                  <select
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full text-[11px] p-2.5 border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white outline-none"
                  >
                    <option value="12 Hours">12 Hours (Critical)</option>
                    <option value="24 Hours">24 Hours (Standard)</option>
                    <option value="48 Hours">48 Hours (Medium)</option>
                    <option value="5 Days">5 Days (Low)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition-all mt-2"
              >
                Assemble & Publish to Grid
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
