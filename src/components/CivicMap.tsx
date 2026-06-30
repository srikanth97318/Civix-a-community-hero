/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useAdvancedMarkerRef } from '@vis.gl/react-google-maps';
import { Issue, LocationCoordinates } from '../types';
import { AlertCircle, MapPin, CheckCircle, Info, Flame, AlertTriangle, ShieldAlert } from 'lucide-react';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  'AIzaSyAii-Guf7oHWXeBo5yagk3Ix8s6ySLG3Gw';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY !== 'MY_GOOGLE_MAPS_KEY' && API_KEY.trim() !== '';

interface CivicMapProps {
  issues: Issue[];
  selectedIssue: Issue | null;
  onSelectIssue: (issue: Issue | null) => void;
  onLocationSelect: (loc: LocationCoordinates, address: string) => void;
}

// Category styling helpers
export const getCategoryColor = (category: string) => {
  switch (category) {
    case 'infrastructure': return '#ef4444'; // red
    case 'utilities': return '#f59e0b'; // amber
    case 'sanitation': return '#10b981'; // emerald
    case 'safety': return '#3b82f6'; // blue
    case 'environmental': return '#8b5cf6'; // purple
    default: return '#6b7280';
  }
};

export const getCategoryBadge = (category: string) => {
  switch (category) {
    case 'infrastructure': return 'bg-red-50 text-red-700 border-red-200';
    case 'utilities': return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'sanitation': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'safety': return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'environmental': return 'bg-purple-50 text-purple-700 border-purple-200';
    default: return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

export default function CivicMap({ issues, selectedIssue, onSelectIssue, onLocationSelect }: CivicMapProps) {
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null);
  
  // Align active marker with parent selectedIssue selection
  useEffect(() => {
    if (selectedIssue) {
      setActiveMarkerId(selectedIssue.id);
    }
  }, [selectedIssue]);

  // Handle map click for reporting coordinates
  const handleMapClick = (e: any) => {
    if (e.detail?.latLng) {
      const lat = e.detail.latLng.lat;
      const lng = e.detail.latLng.lng;
      const fakeAddress = `${Math.round(lat * 1000) / 1000}°N, ${Math.round(Math.abs(lng) * 1000) / 1000}°W (Coordinates on Map)`;
      onLocationSelect({ lat, lng }, fakeAddress);
    }
  };

  if (!hasValidKey) {
    return (
      <div className="flex flex-col lg:flex-row h-full rounded-2xl overflow-hidden border border-slate-100 bg-white shadow-sm">
        {/* Left Side: Mock Interactive Vector Map */}
        <div className="flex-1 relative bg-slate-900 flex flex-col justify-between p-4 overflow-hidden min-h-[400px]">
          {/* Subtle Grid Styling mimicking a dark high-tech terminal map */}
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          
          {/* Mock Water Body */}
          <div className="absolute -top-10 -left-10 w-48 h-48 rounded-full bg-cyan-950/40 blur-2xl"></div>
          <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-cyan-950/20 blur-3xl"></div>

          <div className="z-10 bg-slate-900/95 backdrop-blur-sm p-3 rounded-xl border border-slate-800 shadow-lg max-w-sm">
            <h4 className="text-xs font-semibold tracking-wider text-slate-400 uppercase font-mono">Civix Mock Sandbox GPS</h4>
            <p className="text-xs text-slate-300 mt-1">
              Click anywhere on this vector radar map to select coordinates for a new civic report.
            </p>
          </div>

          {/* Interactive Mock Area Map with visual hotspots */}
          <div className="relative flex-1 flex items-center justify-center py-10" id="mock-radar-map">
            {/* Radar Circle */}
            <div className="w-80 h-80 rounded-full border border-cyan-500/20 flex items-center justify-center animate-pulse">
              <div className="w-56 h-56 rounded-full border border-cyan-500/10 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full border border-cyan-500/5"></div>
              </div>
            </div>

            {/* Simulated Street Lines */}
            <div className="absolute w-[90%] h-[1px] bg-slate-800/60 top-1/2 left-5 -translate-y-1/2"></div>
            <div className="absolute w-[1px] h-[90%] bg-slate-800/60 left-1/2 top-5 -translate-x-1/2"></div>
            <div className="absolute w-[1px] h-[90%] bg-slate-800/40 left-[20%] top-5"></div>
            <div className="absolute w-[1px] h-[90%] bg-slate-800/40 left-[80%] top-5"></div>
            <div className="absolute w-[90%] h-[1px] bg-slate-800/40 top-[30%] left-5"></div>
            <div className="absolute w-[90%] h-[1px] bg-slate-800/40 top-[70%] left-5"></div>

            {/* Interactive Markers for issues */}
            {issues.map((issue) => {
              // Convert actual lat/lng into percentage-based positions on our simulated grid
              // Base center: lat 37.77, lng -122.42
              const dLat = issue.location.lat - 37.77;
              const dLng = issue.location.lng - (-122.42);
              
              // Scale to fit on screen (-50% to +50%)
              const leftPercent = 50 + (dLng * 2500);
              const topPercent = 50 - (dLat * 2500);

              const left = Math.max(10, Math.min(90, leftPercent));
              const top = Math.max(10, Math.min(90, topPercent));

              const isSelected = selectedIssue?.id === issue.id;

              return (
                <button
                  key={issue.id}
                  onClick={() => onSelectIssue(issue)}
                  className={`absolute p-2 rounded-full -translate-x-1/2 -translate-y-1/2 transition-all duration-300 z-20 ${
                    isSelected ? 'scale-125 z-30 ring-4 ring-cyan-400/30' : 'hover:scale-110'
                  }`}
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                    backgroundColor: `${getCategoryColor(issue.category)}e6`
                  }}
                  title={issue.title}
                >
                  <MapPin className="w-4 h-4 text-white" />
                  
                  {/* Status Ring */}
                  {issue.status === 'resolved' && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border border-slate-900"></span>
                  )}
                  {issue.status === 'in_progress' && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full border border-slate-900"></span>
                  )}
                </button>
              );
            })}

            {/* User Location Selection Marker */}
            <div className="absolute left-[65%] top-[45%] pointer-events-none animate-bounce">
              <div className="bg-cyan-500 text-white p-1 rounded-full shadow-lg border-2 border-white">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-slate-950 text-[10px] text-cyan-400 font-mono px-1.5 py-0.5 rounded whitespace-nowrap">
                TAP ANYWHERE TO PIN
              </div>
            </div>

            {/* Canvas Click Area to let user simulate picking coordinates */}
            <div 
              className="absolute inset-0 cursor-crosshair"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                // Map click position back to simulated SF-like coordinates
                const pX = (x / rect.width) * 100;
                const pY = (y / rect.height) * 100;
                
                const lat = 37.77 + ((50 - pY) / 2500);
                const lng = -122.42 + ((pX - 50) / 2500);
                
                onLocationSelect({ lat, lng }, `Point near Block ${Math.round(pX)}, ${Math.round(pY)} (Civic Sandbox)`);
              }}
            ></div>
          </div>

          <div className="z-10 flex items-center justify-between text-[11px] text-slate-400 font-mono bg-slate-950/60 p-2 rounded-lg border border-slate-800">
            <span>Center: 37.7749° N, 122.4194° W</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              GPS Simulator Active
            </span>
          </div>
        </div>

        {/* Right Side: Setup Instructions */}
        <div className="w-full lg:w-[380px] p-6 flex flex-col justify-center bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-100">
          <div className="flex items-center gap-2 text-indigo-600 mb-3">
            <ShieldAlert className="w-6 h-6" />
            <h3 className="font-semibold text-slate-800 text-lg">Google Maps API Integration</h3>
          </div>
          
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            Civix has a built-in vector GPS simulator enabled! To experience standard interactive satellite mapping and road-clustering:
          </p>

          <div className="bg-white rounded-xl p-4 border border-slate-200/60 shadow-sm mb-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 font-mono">Setup Steps:</h4>
            <ol className="list-decimal list-inside text-[11px] text-slate-600 space-y-2">
              <li>
                <a 
                  href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-indigo-600 font-semibold underline hover:text-indigo-700"
                >
                  Get an official Maps API Key
                </a>
              </li>
              <li>
                Open <span className="font-semibold text-slate-800">Settings</span> (⚙️ gear icon, top-right)
              </li>
              <li>
                Select <span className="font-semibold text-slate-800">Secrets</span>
              </li>
              <li>
                Name: <code className="bg-slate-100 text-pink-600 px-1 rounded font-semibold">GOOGLE_MAPS_PLATFORM_KEY</code>
              </li>
              <li>
                Value: <span className="text-slate-500">Paste your API key</span> and hit Enter.
              </li>
            </ol>
          </div>

          <p className="text-[10px] text-slate-500 text-center leading-normal">
            The platform will automatically rebuild and deploy the map instantly with zero client-side reloads.
          </p>
        </div>
      </div>
    );
  }

  // Render real-world Advanced Google Maps
  return (
    <APIProvider apiKey={API_KEY} version="weekly">
      <div className="relative w-full h-full rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
        <Map
          defaultCenter={{ lat: 37.7749, lng: -122.4194 }}
          defaultZoom={13}
          mapId="DEMO_MAP_ID"
          onClick={handleMapClick}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {issues.map((issue) => (
            <MarkerWithInfoWindow
              key={issue.id}
              issue={issue}
              isOpen={activeMarkerId === issue.id}
              onClose={() => {
                setActiveMarkerId(null);
                onSelectIssue(null);
              }}
              onOpen={() => {
                setActiveMarkerId(issue.id);
                onSelectIssue(issue);
              }}
            />
          ))}
        </Map>
        
        {/* Floating Category Legend */}
        <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur shadow-md rounded-xl p-3 border border-slate-100 max-w-[180px] z-10">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">Legend</h4>
          <div className="grid gap-1.5 text-xs text-slate-700">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('infrastructure') }}></span>
              <span>Roads / Paving</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('utilities') }}></span>
              <span>Utilities / Pipes</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('sanitation') }}></span>
              <span>Sanitation / Waste</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('safety') }}></span>
              <span>Public Safety</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('environmental') }}></span>
              <span>Eco / Parks</span>
            </div>
          </div>
        </div>
      </div>
    </APIProvider>
  );
}

// Marker + Info Window subcomponent
function MarkerWithInfoWindow({
  issue,
  isOpen,
  onOpen,
  onClose
}: {
  key?: string;
  issue: Issue;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={issue.location}
        onClick={onOpen}
      >
        <Pin
          background={getCategoryColor(issue.category)}
          glyphColor="#fff"
          scale={isOpen ? 1.2 : 1.0}
        />
      </AdvancedMarker>

      {isOpen && (
        <InfoWindow
          anchor={marker}
          onCloseClick={onClose}
          className="max-w-[280px]"
        >
          <div className="p-1">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className={`text-[10px] uppercase font-mono tracking-wider font-semibold px-2 py-0.5 rounded-full border ${getCategoryBadge(issue.category)}`}>
                {issue.category}
              </span>
              <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                issue.status === 'resolved' ? 'bg-emerald-50 text-emerald-700' :
                issue.status === 'in_progress' ? 'bg-amber-50 text-amber-700' :
                'bg-slate-100 text-slate-700'
              }`}>
                {issue.status.replace('_', ' ')}
              </span>
            </div>
            
            <h4 className="font-semibold text-slate-950 text-sm mb-1 line-clamp-1">{issue.title}</h4>
            <p className="text-slate-600 text-xs line-clamp-2 mb-2">{issue.description}</p>
            
            <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono border-t border-slate-100 pt-1.5">
              <MapPin className="w-3 h-3 flex-shrink-0 text-slate-400" />
              <span className="truncate">{issue.address}</span>
            </div>
            
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mt-1.5">
              <span>Severity: <strong className="text-slate-700 font-bold capitalize">{issue.severity}</strong></span>
              <span>👍 {issue.upvotes} upvotes</span>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}
