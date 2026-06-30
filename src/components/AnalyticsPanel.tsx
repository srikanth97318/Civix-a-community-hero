/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { CityHealthReport } from '../types';
import { 
  TrendingUp, BarChart2, MapPin, AlertTriangle, CheckCircle, 
  Clock, Shield, Activity, Sparkles, HelpCircle, ArrowUpRight 
} from 'lucide-react';

export default function AnalyticsPanel() {
  const [insights, setInsights] = useState<CityHealthReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchInsights() {
      try {
        const res = await fetch('/api/dashboard/insights');
        const data = await res.json();
        setInsights(data);
      } catch (e) {
        console.error('Error fetching analytics insights', e);
      } finally {
        setLoading(false);
      }
    }
    fetchInsights();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-white border border-slate-100 rounded-2xl h-full min-h-[400px]">
        <Activity className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
        <p className="text-xs font-mono">Compiling Municipal Analytics Engine...</p>
      </div>
    );
  }

  if (!insights) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-slate-400 bg-white border border-slate-100 rounded-2xl h-full">
        <AlertTriangle className="w-8 h-8 text-amber-500 mb-2" />
        <p className="text-xs">Failed to load analytics dashboard context.</p>
      </div>
    );
  }

  // Find max category count for scale
  const maxCategoryCount = Math.max(...insights.categoryDistribution.map(c => c.count), 1);

  return (
    <div className="space-y-6">
      {/* City Health Score Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: City Health Index */}
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-5 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[140px]">
          {/* Decorative background grid */}
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:14px_14px]"></div>
          
          <div className="flex items-center justify-between z-10">
            <h4 className="text-xs font-bold font-mono tracking-wider text-slate-300 uppercase">AI City Health Score</h4>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>

          <div className="my-2 flex items-baseline gap-2 z-10">
            <span className="text-4xl font-extrabold tracking-tight text-white">{insights.cityScore}</span>
            <span className="text-xs text-cyan-300 font-mono font-semibold">/ 100</span>
          </div>

          <p className="text-[10px] text-slate-300 z-10 leading-relaxed">
            Real-time urban durability index weighting resolved repairs, active critical hazards, and response SLAs.
          </p>
        </div>

        {/* Card 2: Resolution Rate */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between min-h-[140px]">
          <div className="flex items-center justify-between text-slate-400">
            <h4 className="text-xs font-bold font-mono tracking-wider uppercase">SLA Resolution Speed</h4>
            <Clock className="w-4 h-4 text-indigo-500" />
          </div>

          <div className="my-2 flex items-baseline gap-1">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900">86.4%</span>
            <span className="text-xs font-semibold text-emerald-600 font-mono flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" />
              +2.1%
            </span>
          </div>

          <p className="text-[10px] text-slate-500 leading-normal">
            92% of sanitation & water issues resolved within 24 hours. Road repairs averaging 3.2 days.
          </p>
        </div>

        {/* Card 3: Community Vigilance */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between min-h-[140px]">
          <div className="flex items-center justify-between text-slate-400">
            <h4 className="text-xs font-bold font-mono tracking-wider uppercase">Citizen Participation</h4>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>

          <div className="my-2 flex items-baseline gap-1">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900">1,240</span>
            <span className="text-xs font-semibold text-slate-500 font-mono">active points</span>
          </div>

          <p className="text-[10px] text-slate-500 leading-normal">
            Reports with at least 3 community verifications are validated 8.4x faster by municipal authorities.
          </p>
        </div>
      </div>

      {/* Grid: Zone Scores vs Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side: Zone Health Status */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Zone-Wise Urban Wellness</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Performance tracking across metropolitan district sectors</p>
          </div>

          <div className="space-y-3.5">
            {insights.zones.map((zone) => (
              <div key={zone.zone} className="border border-slate-100 rounded-xl p-3 bg-slate-50/40">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-bold text-slate-700">{zone.zone}</span>
                  <span className={`text-xs font-extrabold font-mono ${
                    zone.score > 80 ? 'text-emerald-600' :
                    zone.score > 60 ? 'text-amber-600' : 'text-red-600'
                  }`}>{zone.score}% Health</span>
                </div>

                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-2">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      zone.score > 80 ? 'bg-emerald-500' :
                      zone.score > 60 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${zone.score}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>Active issues: <strong>{zone.activeIssues}</strong></span>
                  <span>Resolved: <strong>{zone.resolvedIssues}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Category Breakdown with Beautiful custom SVG Bars */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Defects by Category</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Distribution of filed community logs across primary domains</p>
          </div>

          <div className="space-y-3 pt-2">
            {insights.categoryDistribution.map((cat) => {
              const percentage = Math.round((cat.count / maxCategoryCount) * 100);
              
              const getCategoryStyle = (c: string) => {
                switch(c) {
                  case 'infrastructure': return { fill: 'bg-red-500', text: 'text-red-700' };
                  case 'utilities': return { fill: 'bg-amber-500', text: 'text-amber-700' };
                  case 'sanitation': return { fill: 'bg-emerald-500', text: 'text-emerald-700' };
                  case 'safety': return { fill: 'bg-blue-500', text: 'text-blue-700' };
                  case 'environmental': return { fill: 'bg-purple-500', text: 'text-purple-700' };
                  default: return { fill: 'bg-slate-500', text: 'text-slate-700' };
                }
              };
              const style = getCategoryStyle(cat.category);

              return (
                <div key={cat.category} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="capitalize font-medium text-slate-600">{cat.category}</span>
                    <span className="font-mono font-bold text-slate-800">{cat.count} files</span>
                  </div>
                  <div className="w-full h-3 bg-slate-50 border border-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${style.fill}`}
                      style={{ width: `${percentage || 5}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>SLA Standard Target: 95%</span>
            <span className="flex items-center gap-1 text-emerald-600 font-semibold">
              On Schedule <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>

      {/* SLA Trend Analysis (Custom SVG Smooth Line Chart) */}
      <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
        <div>
          <h3 className="font-bold text-slate-800 text-sm">Monthly Civic Repair Trends</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">Comparative log volume of Reported vs Resolved issues</p>
        </div>

        {/* Custom SVG Line Chart */}
        <div className="relative w-full h-44">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 600 150">
            {/* Grids and Axes */}
            <line x1="40" y1="20" x2="560" y2="20" stroke="#f1f5f9" strokeWidth="1" />
            <line x1="40" y1="60" x2="560" y2="60" stroke="#f1f5f9" strokeWidth="1" />
            <line x1="40" y1="100" x2="560" y2="100" stroke="#f1f5f9" strokeWidth="1" />
            <line x1="40" y1="130" x2="560" y2="130" stroke="#e2e8f0" strokeWidth="1" />

            {/* Simulated Data Points mapping to pixel space */}
            {/* Reported curve points: Jan(15), Feb(18), Mar(22), Apr(29), May(35), Jun(45) */}
            {/* Resolved curve points: Jan(12), Feb(15), Mar(19), Apr(21), May(28), Jun(38) */}
            {/* X slots: 40, 144, 248, 352, 456, 560 */}
            {/* Y formula: 130 - (value * 2.2) */}
            
            {/* Fill gradient area for Reported */}
            <path
              d="M 40 130 L 40 97 L 144 90.4 L 248 81.6 L 352 66.2 L 456 53 L 560 31 L 560 130 Z"
              fill="rgba(99, 102, 241, 0.04)"
            />

            {/* Line for Reported (Indigo) */}
            <path
              d="M 40 97 L 144 90.4 L 248 81.6 L 352 66.2 L 456 53 L 560 31"
              fill="none"
              stroke="#6366f1"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Line for Resolved (Emerald) */}
            <path
              d="M 40 103.6 L 144 97 L 248 88.2 L 352 83.8 L 456 68.4 L 560 46.4"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeDasharray="4 2"
              strokeLinecap="round"
            />

            {/* Draw dots and tooltips */}
            {[
              { x: 40, yr: 97, ys: 103.6, m: 'Jan' },
              { x: 144, yr: 90.4, ys: 97, m: 'Feb' },
              { x: 248, yr: 81.6, ys: 88.2, m: 'Mar' },
              { x: 352, yr: 66.2, ys: 83.8, m: 'Apr' },
              { x: 456, yr: 53, ys: 68.4, m: 'May' },
              { x: 560, yr: 31, ys: 46.4, m: 'Jun' }
            ].map((pt, idx) => (
              <g key={idx}>
                {/* Dots */}
                <circle cx={pt.x} cy={pt.yr} r="4" fill="#6366f1" />
                <circle cx={pt.x} cy={pt.ys} r="4" fill="#10b981" />
                {/* Labels */}
                <text x={pt.x} y="146" textAnchor="middle" fontSize="10" fill="#94a3b8" fontFamily="monospace">
                  {pt.m}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono justify-center border-t border-slate-100 pt-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-indigo-600 block"></span>
            <span className="text-slate-600">Reported Issues</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-500 block"></span>
            <span className="text-slate-600">Resolved Work Orders</span>
          </div>
        </div>
      </div>

      {/* AI Hotspots and Predictive analytics */}
      <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
        <div>
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            AI Predictive Hotspot Outlook
          </h3>
          <p className="text-[10px] text-slate-500 mt-0.5">AI analysis of dense spatial clustering and repeat hazard occurrences</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.hotspots.map((hotspot) => (
            <div 
              key={hotspot.name} 
              className={`border p-4 rounded-xl flex items-start gap-3 transition-all ${
                hotspot.riskLevel === 'critical' ? 'bg-rose-50/20 border-rose-100/60' :
                hotspot.riskLevel === 'moderate' ? 'bg-amber-50/20 border-amber-100/60' :
                'bg-slate-50/40 border-slate-100'
              }`}
            >
              <div className={`p-2 rounded-lg mt-0.5 ${
                hotspot.riskLevel === 'critical' ? 'bg-rose-50 text-rose-600' :
                hotspot.riskLevel === 'moderate' ? 'bg-amber-50 text-amber-600' :
                'bg-slate-100 text-slate-600'
              }`}>
                <AlertTriangle className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-bold text-slate-800 truncate">{hotspot.name}</h4>
                  <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded font-mono ${
                    hotspot.riskLevel === 'critical' ? 'bg-rose-100 text-rose-700' :
                    hotspot.riskLevel === 'moderate' ? 'bg-amber-100 text-amber-700' :
                    'bg-slate-200 text-slate-700'
                  }`}>
                    {hotspot.riskLevel}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Dense active logs: <strong>{hotspot.issueCount} cases</strong> recorded within 100 meters. High risk of pipeline rupture escalation.
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
