/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Award, Trophy, Medal, CheckCircle, Zap, Shield, Sparkles } from 'lucide-react';
import { User } from '../types';

interface GamificationPanelProps {
  currentUser: User;
  leaderboard: User[];
}

export default function GamificationPanel({ currentUser, leaderboard }: GamificationPanelProps) {
  // Badge dictionary with visual styling descriptions
  const getBadgeDetails = (badgeName: string) => {
    switch (badgeName) {
      case 'Pothole Patrol':
        return {
          icon: <Shield className="w-5 h-5 text-amber-600" />,
          color: 'bg-amber-50 border-amber-200 text-amber-800',
          desc: 'Filed 5+ infrastructure reports'
        };
      case 'Vigilant Citizen':
        return {
          icon: <CheckCircle className="w-5 h-5 text-emerald-600" />,
          color: 'bg-emerald-50 border-emerald-200 text-emerald-800',
          desc: 'Verified 10+ community issues'
        };
      case 'Green Guardian':
        return {
          icon: <Sparkles className="w-5 h-5 text-indigo-600" />,
          color: 'bg-indigo-50 border-indigo-200 text-indigo-800',
          desc: 'Reported 15+ environmental problems'
        };
      case 'Lightbringer':
        return {
          icon: <Zap className="w-5 h-5 text-blue-600" />,
          color: 'bg-blue-50 border-blue-200 text-blue-800',
          desc: 'Resolved utility reports'
        };
      case 'Super Validator':
        return {
          icon: <Award className="w-5 h-5 text-rose-600" />,
          color: 'bg-rose-50 border-rose-200 text-rose-800',
          desc: 'Verified 30+ neighborhood items'
        };
      default:
        return {
          icon: <Trophy className="w-5 h-5 text-slate-600" />,
          color: 'bg-slate-50 border-slate-200 text-slate-800',
          desc: 'Active civic participant'
        };
    }
  };

  // Find user rank
  const userRank = leaderboard.findIndex(u => u.id === currentUser.id) + 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Column 1: Current User XP & Profile Achievements */}
      <div className="lg:col-span-1 bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex flex-col justify-between space-y-6">
        <div className="text-center space-y-3">
          <div className="relative inline-block">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-20 h-20 rounded-full border-4 border-indigo-50 shadow-md mx-auto"
            />
            <span className="absolute -bottom-1 -right-1 bg-indigo-600 text-white font-mono text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow">
              {userRank}
            </span>
          </div>

          <div>
            <h3 className="font-bold text-slate-800 text-base">{currentUser.name}</h3>
            <p className="text-xs text-indigo-600 font-semibold font-mono mt-0.5">Civic Level {Math.floor(currentUser.points / 150) + 1}</p>
          </div>
        </div>

        {/* XP Status Ring */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono text-slate-500">
            <span>Points Progress</span>
            <span>{currentUser.points} XP / {(Math.floor(currentUser.points / 150) + 1) * 150}</span>
          </div>
          <div className="w-full h-3 bg-slate-100 border border-slate-200/50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-500"
              style={{ width: `${(currentUser.points % 150) / 1.5}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-400 leading-normal text-center pt-1">
            Complete reports (+50 XP), upvote reports (+5 XP), or verify issues (+15 XP) to level up.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3.5 border-t border-slate-100 pt-5">
          <div className="bg-slate-50/60 p-3 rounded-xl border border-slate-100 text-center">
            <span className="text-xl font-black text-slate-800 tracking-tight">{currentUser.reportsCount}</span>
            <p className="text-[9px] font-bold text-slate-400 font-mono uppercase tracking-wider mt-0.5">Logged Reports</p>
          </div>

          <div className="bg-slate-50/60 p-3 rounded-xl border border-slate-100 text-center">
            <span className="text-xl font-black text-slate-800 tracking-tight">{currentUser.verificationsCount}</span>
            <p className="text-[9px] font-bold text-slate-400 font-mono uppercase tracking-wider mt-0.5">Verifications</p>
          </div>
        </div>
      </div>

      {/* Column 2: User Badges Showroom */}
      <div className="lg:col-span-1 bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
        <div>
          <h3 className="font-bold text-slate-800 text-sm">Your Achievement Showcase</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">Earn badges by being an active, helpful community citizen</p>
        </div>

        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
          {currentUser.badges.map((badgeName) => {
            const details = getBadgeDetails(badgeName);
            return (
              <div 
                key={badgeName} 
                className={`flex items-start gap-3 border p-3 rounded-xl transition-all hover:translate-x-1 duration-200 ${details.color}`}
              >
                <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-sm">
                  {details.icon}
                </div>
                <div>
                  <h4 className="text-xs font-bold">{badgeName}</h4>
                  <p className="text-[10px] opacity-80 mt-0.5">{details.desc}</p>
                </div>
              </div>
            );
          })}

          {currentUser.badges.length === 0 && (
            <div className="text-center py-12 text-slate-400 text-xs">
              <Trophy className="w-8 h-8 text-slate-200 mx-auto mb-2" />
              <span>No badges earned yet. Complete civic tasks to start!</span>
            </div>
          )}
        </div>
      </div>

      {/* Column 3: Leaderboard */}
      <div className="lg:col-span-1 bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
        <div>
          <h3 className="font-bold text-slate-800 text-sm">Local Neighborhood Standings</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">Top-performing citizens in San Francisco sector B</p>
        </div>

        <div className="space-y-2.5">
          {leaderboard.map((user, idx) => {
            const rank = idx + 1;
            const isSelf = user.id === currentUser.id;

            return (
              <div 
                key={user.id} 
                className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all ${
                  isSelf 
                    ? 'bg-indigo-50/40 border-indigo-100/60 ring-2 ring-indigo-500/10' 
                    : 'bg-white border-slate-100/80 hover:bg-slate-50/40'
                }`}
              >
                {/* Position Marker */}
                <span className="w-5 text-center text-xs font-mono font-bold text-slate-400">
                  {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank}
                </span>

                {/* Avatar */}
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  className="w-8 h-8 rounded-full border border-slate-100 shadow-sm"
                />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800 truncate flex items-center gap-1.5">
                    {user.name}
                    {isSelf && (
                      <span className="text-[9px] uppercase font-mono bg-indigo-600 text-white px-1 py-0.25 rounded font-semibold scale-90">
                        YOU
                      </span>
                    )}
                  </h4>
                  <p className="text-[9px] text-slate-400 font-mono">
                    {user.reportsCount} logs • {user.verificationsCount} verified
                  </p>
                </div>

                {/* Points */}
                <div className="text-right">
                  <span className="text-xs font-black text-slate-800 tracking-tight font-mono">{user.points}</span>
                  <p className="text-[8px] font-bold text-slate-400 font-mono uppercase">XP</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
