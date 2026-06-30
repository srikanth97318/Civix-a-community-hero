/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { Issue, Comment, User } from './types';
import CivicMap, { getCategoryBadge, getCategoryColor } from './components/CivicMap';
import NewReportForm from './components/NewReportForm';
import AnalyticsPanel from './components/AnalyticsPanel';
import GamificationPanel from './components/GamificationPanel';
import ChatbotPanel from './components/ChatbotPanel';
import WorkspacePanel from './components/WorkspacePanel';
import ShowcasePanel from './components/ShowcasePanel';
import { 
  Map, FileText, BarChart2, Award, Bot, User as UserIcon, 
  MapPin, Clock, ThumbsUp, CheckSquare, MessageSquare, Plus, 
  AlertTriangle, Shield, Check, Loader2, RefreshCw, Send, ArrowUpRight,
  Trello, Sparkles
} from 'lucide-react';

const CURRENT_USER_ID = 'user_1';

export default function App() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [activeTab, setActiveTab] = useState<'map' | 'report' | 'analytics' | 'gamification' | 'chat' | 'workspace' | 'showcase'>('showcase');
  const [reportedLocation, setReportedLocation] = useState({ lat: 37.7749, lng: -122.4194 });
  const [reportedAddress, setReportedAddress] = useState('Market St & 8th St, San Francisco, CA');
  const [isLoadingIssues, setIsLoadingIssues] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  // Fetch initial issues and leaderboard data
  const fetchData = async () => {
    setIsLoadingIssues(true);
    try {
      const issuesRes = await fetch('/api/issues');
      const issuesData = await issuesRes.json();
      setIssues(issuesData);

      const lbRes = await fetch('/api/users/leaderboard');
      const lbData = await lbRes.json();
      setLeaderboard(lbData);

      const user = lbData.find((u: User) => u.id === CURRENT_USER_ID);
      if (user) setCurrentUser(user);
    } catch (e) {
      console.error('Error fetching data from server', e);
    } finally {
      setIsLoadingIssues(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch comments when an issue is selected
  useEffect(() => {
    if (selectedIssue) {
      fetchComments(selectedIssue.id);
    }
  }, [selectedIssue]);

  const fetchComments = async (id: string) => {
    try {
      const res = await fetch(`/api/issues/${id}/comments`);
      const data = await res.json();
      setComments(data);
    } catch (e) {
      console.error(e);
    }
  };

  // Monitor online events to trigger offline sync!
  useEffect(() => {
    const handleOnlineSync = async () => {
      const offlineReports = JSON.parse(localStorage.getItem('offline_reports') || '[]');
      if (offlineReports.length === 0) return;

      setIsSyncing(true);
      setSyncMessage(`Back online! Synchronizing ${offlineReports.length} cached civic reports...`);

      let synchronizedCount = 0;
      for (const report of offlineReports) {
        try {
          const res = await fetch('/api/issues', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(report)
          });
          if (res.ok) synchronizedCount++;
        } catch (e) {
          console.error('Failed syncing offline report', e);
        }
      }

      localStorage.removeItem('offline_reports');
      setIsSyncing(false);
      setSyncMessage('');
      
      // Update data immediately
      fetchData();
      
      alert(`🎉 Successfully synchronized ${synchronizedCount} reports with the City Council! Earned +${synchronizedCount * 50} XP!`);
    };

    window.addEventListener('online', handleOnlineSync);
    // Try syncing immediately on mount if already online
    if (navigator.onLine) {
      handleOnlineSync();
    }
    return () => window.removeEventListener('online', handleOnlineSync);
  }, []);

  // Handle upvote
  const handleVote = async (issueId: string) => {
    try {
      const res = await fetch(`/api/issues/${issueId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: CURRENT_USER_ID, voteType: 'up' })
      });
      const updated = await res.json();
      if (res.ok) {
        // Update issue in lists
        setIssues(prev => prev.map(i => i.id === issueId ? updated : i));
        if (selectedIssue?.id === issueId) {
          setSelectedIssue(updated);
        }
        // Refresh leaderboard to see new points
        const lbRes = await fetch('/api/users/leaderboard');
        const lbData = await lbRes.json();
        setLeaderboard(lbData);
        const user = lbData.find((u: User) => u.id === CURRENT_USER_ID);
        if (user) setCurrentUser(user);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle verification
  const handleVerify = async (issueId: string) => {
    try {
      const res = await fetch(`/api/issues/${issueId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: CURRENT_USER_ID })
      });
      const updated = await res.json();
      if (res.ok) {
        setIssues(prev => prev.map(i => i.id === issueId ? updated : i));
        if (selectedIssue?.id === issueId) {
          setSelectedIssue(updated);
        }
        // Refresh leaderboard
        const lbRes = await fetch('/api/users/leaderboard');
        const lbData = await lbRes.json();
        setLeaderboard(lbData);
        const user = lbData.find((u: User) => u.id === CURRENT_USER_ID);
        if (user) setCurrentUser(user);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle simulated status shift (for authority sandbox demonstration)
  const handleSimulateStatusShift = async (issueId: string, status: 'reported' | 'in_progress' | 'resolved') => {
    const commentsMap = {
      reported: 'Issue reset to reported queue.',
      in_progress: 'Municipal dispatch dispatched crew. Work order active.',
      resolved: 'City sanitation/road work completed. Repair verified.'
    };

    try {
      const res = await fetch(`/api/issues/${issueId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, comment: commentsMap[status] })
      });
      const updated = await res.json();
      if (res.ok) {
        setIssues(prev => prev.map(i => i.id === issueId ? updated : i));
        if (selectedIssue?.id === issueId) {
          setSelectedIssue(updated);
        }
        // Refresh leaderboard
        const lbRes = await fetch('/api/users/leaderboard');
        const lbData = await lbRes.json();
        setLeaderboard(lbData);
        const user = lbData.find((u: User) => u.id === CURRENT_USER_ID);
        if (user) setCurrentUser(user);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Add Comment
  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !selectedIssue || !currentUser) return;

    try {
      const res = await fetch(`/api/issues/${selectedIssue.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: newCommentText,
          userId: currentUser.id,
          userName: currentUser.name,
          userAvatar: currentUser.avatar
        })
      });
      const comment = await res.json();
      if (res.ok) {
        setComments(prev => [...prev, comment]);
        setNewCommentText('');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Trigger from CivicMap when a location is picked
  const handleLocationSelect = (loc: { lat: number; lng: number }, address: string) => {
    setReportedLocation(loc);
    setReportedAddress(address);
    // Switch to report tab
    setActiveTab('report');
  };

  // Trigger from report completion
  const handleNewIssueCreated = (newIssue: any) => {
    setIssues(prev => [newIssue, ...prev]);
    setSelectedIssue(newIssue);
    setActiveTab('map');
    
    // Refresh user points
    fetchData();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased">
      
      {/* Sync Status Banner */}
      {isSyncing && (
        <div className="bg-indigo-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 font-mono animate-pulse shrink-0">
          <Loader2 className="w-4 h-4 animate-spin text-white" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Main Layout Header */}
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 shadow-sm z-10">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md shadow-indigo-100 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-1.5">
              Civix
              <span className="text-[10px] font-bold uppercase font-mono bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded-full scale-90">
                City Core v1.0
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">Hyperlocal Issue Resolution & Predictive Analytics Engine</p>
          </div>
        </div>

        {/* User profile Summary */}
        {currentUser && (
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 p-2 rounded-xl">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-9 h-9 rounded-full border border-slate-200 shadow-sm"
            />
            <div className="text-left">
              <p className="text-xs font-bold text-slate-800">{currentUser.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] font-bold font-mono bg-indigo-600 text-white px-1.5 py-0.25 rounded">
                  {currentUser.points} XP
                </span>
                <span className="text-[10px] text-slate-400 font-medium truncate max-w-[120px]">
                  {currentUser.badges[0]}
                </span>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Primary Dashboard Content Panel (Split Columns or Tabs) */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        
        {/* Left Narrow Rail: Navigation */}
        <nav className="w-full lg:w-64 bg-white border-r border-slate-100 p-4 lg:py-6 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible shrink-0">
          <button
            onClick={() => setActiveTab('showcase')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'showcase' 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 font-bold'
            }`}
          >
            <Sparkles className="w-4 h-4 flex-shrink-0 text-amber-500" />
            <span className="whitespace-nowrap font-black">Design Showcase</span>
          </button>

          <button
            onClick={() => setActiveTab('workspace')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'workspace' 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 font-bold'
            }`}
          >
            <Trello className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap font-bold">3D Boards & Waves</span>
          </button>

          <button
            onClick={() => setActiveTab('map')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'map' 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Map className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap">Interactive Map</span>
          </button>

          <button
            onClick={() => setActiveTab('report')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'report' 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap">AI Filing Center</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'analytics' 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <BarChart2 className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap">City Health & Trends</span>
          </button>

          <button
            onClick={() => setActiveTab('gamification')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'gamification' 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Award className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap">Citizen Vigilance</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'chat' 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Bot className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap">AI Chat Guide</span>
          </button>

          <div className="hidden lg:flex flex-col gap-2.5 mt-auto p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
            <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">Simulated Controls</h5>
            <p className="text-[10px] text-slate-500 leading-normal">Double-click or drag coordinates on map to select custom locations.</p>
            <button 
              onClick={fetchData}
              className="flex items-center gap-1 text-[10px] text-indigo-600 font-semibold mt-1"
            >
              <RefreshCw className="w-3 h-3 animate-spin" />
              Sync DB Records
            </button>
          </div>
        </nav>

        {/* Right Area: Dynamic content box */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 min-w-0">
          
          {activeTab === 'map' && (
            <div className="h-full flex flex-col lg:flex-row gap-6 min-h-[500px]">
              
              {/* Left Segment: Map Frame */}
              <div className="flex-1 flex flex-col gap-4">
                <div className="flex-1 bg-white border border-slate-100 rounded-2xl overflow-hidden min-h-[350px]">
                  <CivicMap
                    issues={issues}
                    selectedIssue={selectedIssue}
                    onSelectIssue={setSelectedIssue}
                    onLocationSelect={handleLocationSelect}
                  />
                </div>
              </div>

              {/* Right Segment: Scrollable Side lists & details panel */}
              <div className="w-full lg:w-[380px] shrink-0 flex flex-col gap-4 max-h-full overflow-y-auto pr-1">
                {selectedIssue ? (
                  // Detailed Issue Card
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4 animate-fade-in">
                    {/* Header back button */}
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <button 
                        onClick={() => setSelectedIssue(null)}
                        className="text-xs text-indigo-600 font-semibold hover:underline"
                      >
                        ← Back to all reports
                      </button>
                      <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border ${getCategoryBadge(selectedIssue.category)}`}>
                        {selectedIssue.category}
                      </span>
                    </div>

                    {/* Image / Banner */}
                    <div className="h-40 w-full overflow-hidden rounded-xl relative bg-slate-100 border border-slate-100">
                      <img src={selectedIssue.imageUrl} alt={selectedIssue.title} className="w-full h-full object-cover" />
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        <span className={`text-[9px] font-bold uppercase font-mono text-white px-2 py-0.5 rounded shadow-sm ${
                          selectedIssue.severity === 'high' ? 'bg-red-600' :
                          selectedIssue.severity === 'medium' ? 'bg-amber-500' : 'bg-green-600'
                        }`}>
                          {selectedIssue.severity} severity
                        </span>
                      </div>

                      {/* Status indicator pill */}
                      <span className="absolute bottom-2.5 right-2.5 text-[9px] font-bold uppercase font-mono px-2 py-0.5 rounded-full shadow-sm bg-slate-900/90 text-white">
                        {selectedIssue.status.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Metadata */}
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">{selectedIssue.title}</h3>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono mt-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate">{selectedIssue.address}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-3 rounded-xl border border-slate-100/40">
                      {selectedIssue.description}
                    </p>

                    {/* AI Predictions drawer */}
                    <div className="bg-indigo-50/20 border border-indigo-100/50 p-3.5 rounded-xl space-y-2">
                      <h4 className="text-[10px] font-bold uppercase text-indigo-800 tracking-wider font-mono flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                        AI Agent Extraction Results
                      </h4>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 font-mono">
                        <div>
                          <span className="text-[9px] text-slate-400 font-bold block uppercase">Dispatched Agency</span>
                          <span className="text-slate-800 font-semibold">{selectedIssue.authority}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 font-bold block uppercase">Estimated SLA</span>
                          <span className="text-slate-800 font-semibold">{selectedIssue.estimatedTime}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 font-bold block uppercase">Urgency Score</span>
                          <span className="text-slate-800 font-semibold">{selectedIssue.urgencyScore}/100</span>
                        </div>
                      </div>
                    </div>

                    {/* Interaction Buttons (Vote, Verify) */}
                    <div className="flex gap-2.5 border-t border-b border-slate-100 py-3.5">
                      <button
                        onClick={() => handleVote(selectedIssue.id)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all border ${
                          selectedIssue.votedUsers.includes(CURRENT_USER_ID)
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                            : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>Upvote ({selectedIssue.upvotes})</span>
                      </button>

                      <button
                        onClick={() => handleVerify(selectedIssue.id)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all border ${
                          selectedIssue.verifiedBy.includes(CURRENT_USER_ID)
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                        <CheckSquare className="w-3.5 h-3.5" />
                        <span>Verify ({selectedIssue.verifiedBy.length})</span>
                      </button>
                    </div>

                    {/* Administrative Status Sandbox Simulator */}
                    <div className="bg-slate-900 text-white p-4 rounded-xl space-y-2.5">
                      <h5 className="text-[10px] font-bold font-mono text-cyan-400 uppercase tracking-wider">
                        🔧 Authority Admin Simulator
                      </h5>
                      <p className="text-[9px] text-slate-400 leading-normal">
                        Simulate municipal technician workflows to test points, notifications, and updates:
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => handleSimulateStatusShift(selectedIssue.id, 'reported')}
                          className={`text-[9px] font-bold py-1.5 rounded uppercase font-mono ${
                            selectedIssue.status === 'reported' ? 'bg-indigo-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          Reported
                        </button>
                        <button
                          onClick={() => handleSimulateStatusShift(selectedIssue.id, 'in_progress')}
                          className={`text-[9px] font-bold py-1.5 rounded uppercase font-mono ${
                            selectedIssue.status === 'in_progress' ? 'bg-amber-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          In Progress
                        </button>
                        <button
                          onClick={() => handleSimulateStatusShift(selectedIssue.id, 'resolved')}
                          className={`text-[9px] font-bold py-1.5 rounded uppercase font-mono ${
                            selectedIssue.status === 'resolved' ? 'bg-emerald-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          Resolved
                        </button>
                      </div>
                    </div>

                    {/* Historical Updates Log */}
                    <div className="space-y-2 pt-1">
                      <h4 className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Historical Progress Log</h4>
                      <div className="space-y-2">
                        {selectedIssue.updates.map((up, i) => (
                          <div key={i} className="flex gap-2.5 text-xs pl-1 relative">
                            {/* Vertical line indicator */}
                            {i < selectedIssue.updates.length - 1 && (
                              <span className="absolute left-2.5 top-4 bottom-[-16px] w-0.5 bg-slate-100"></span>
                            )}
                            <span className={`w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm mt-0.5 flex-shrink-0 ${
                              up.status === 'resolved' ? 'bg-emerald-500' :
                              up.status === 'in_progress' ? 'bg-amber-500' : 'bg-indigo-500'
                            }`}></span>
                            <div>
                              <p className="font-bold text-slate-700 capitalize text-[11px]">{up.status.replace('_', ' ')}</p>
                              <p className="text-slate-500 text-[10px] leading-normal">{up.comment}</p>
                              <span className="text-[9px] text-slate-400 font-mono block mt-0.5">
                                {new Date(up.updatedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Comments segment */}
                    <div className="space-y-3.5 border-t border-slate-100 pt-4">
                      <h4 className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Community discussion</h4>
                      
                      {/* Comments feed */}
                      <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
                        {comments.map((comment) => (
                          <div key={comment.id} className="flex gap-2.5 text-xs">
                            <img src={comment.userAvatar} alt={comment.userName} className="w-6 h-6 rounded-full border" />
                            <div className="bg-slate-50 p-2 rounded-xl flex-1 border border-slate-100/55 leading-relaxed">
                              <p className="font-bold text-slate-800 text-[10px]">{comment.userName}</p>
                              <p className="text-slate-600 mt-0.5">{comment.text}</p>
                            </div>
                          </div>
                        ))}

                        {comments.length === 0 && (
                          <p className="text-[10px] text-slate-400 text-center py-2 italic">No comments posted yet.</p>
                        )}
                      </div>

                      {/* Comment Input */}
                      <form onSubmit={handleAddComment} className="flex gap-2 pt-1.5">
                        <input
                          type="text"
                          value={newCommentText}
                          onChange={(e) => setNewCommentText(e.target.value)}
                          placeholder="Post a neighborhood update..."
                          className="flex-1 text-[11px] px-3 py-1.5 border border-slate-200 rounded-lg outline-none bg-slate-50/50 focus:bg-white focus:border-indigo-500"
                        />
                        <button
                          type="submit"
                          disabled={!newCommentText.trim()}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 rounded-lg text-[10px] font-bold"
                        >
                          Send
                        </button>
                      </form>
                    </div>

                  </div>
                ) : (
                  // General List of Issues
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-sm">Active Local Reports</h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">{issues.filter(i => i.status !== 'resolved').length} open safety defects</p>
                      </div>

                      <button
                        onClick={() => setActiveTab('report')}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Log
                      </button>
                    </div>

                    {/* Feed of active issues */}
                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                      {issues.map((issue) => (
                        <button
                          key={issue.id}
                          onClick={() => setSelectedIssue(issue)}
                          className="w-full text-left border border-slate-100 bg-slate-50/30 hover:bg-white hover:border-indigo-200 p-3 rounded-xl hover:shadow-sm transition-all flex gap-3 group"
                        >
                          {/* Image thumbnail */}
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-200 flex-shrink-0 relative">
                            <img src={issue.imageUrl} alt={issue.title} className="w-full h-full object-cover" />
                            {issue.isOfflineReport && (
                              <span className="absolute inset-0 bg-indigo-900/40 flex items-center justify-center font-mono text-[8px] font-bold text-white">
                                OFFLINE
                              </span>
                            )}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                            <div>
                              <div className="flex justify-between items-center gap-1.5 mb-1">
                                <span className={`text-[8px] font-bold uppercase tracking-wider font-mono px-1.5 py-0.25 rounded border ${getCategoryBadge(issue.category)}`}>
                                  {issue.category}
                                </span>
                                <span className="text-[9px] text-slate-400 font-mono">
                                  👍 {issue.upvotes}
                                </span>
                              </div>
                              <h4 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-all line-clamp-1">
                                {issue.title}
                              </h4>
                            </div>

                            <p className="text-[10px] text-slate-400 font-mono truncate">
                              {issue.address}
                            </p>
                          </div>
                        </button>
                      ))}

                      {issues.length === 0 && (
                        <div className="text-center py-16 text-slate-400">
                          <AlertTriangle className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                          <p className="text-xs">No active complaints logged.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {activeTab === 'report' && (
            currentUser && (
              <div className="max-w-2xl mx-auto h-full">
                <NewReportForm
                  location={reportedLocation}
                  address={reportedAddress}
                  onIssueCreated={handleNewIssueCreated}
                  currentUser={currentUser}
                />
              </div>
            )
          )}

          {activeTab === 'analytics' && (
            <div className="max-w-4xl mx-auto">
              <AnalyticsPanel />
            </div>
          )}

          {activeTab === 'gamification' && (
            currentUser && (
              <div className="max-w-4xl mx-auto">
                <GamificationPanel 
                  currentUser={currentUser}
                  leaderboard={leaderboard}
                />
              </div>
            )
          )}

          {activeTab === 'workspace' && (
            <div className="max-w-5xl mx-auto">
              <WorkspacePanel />
            </div>
          )}

          {activeTab === 'showcase' && (
            <div className="max-w-5xl mx-auto">
              <ShowcasePanel />
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="max-w-xl mx-auto">
              <ChatbotPanel />
            </div>
          )}

        </main>
      </div>

    </div>
  );
}
