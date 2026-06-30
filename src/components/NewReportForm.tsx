/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, ChangeEvent, DragEvent } from 'react';
import { LocationCoordinates, IssueCategory, IssueSeverity } from '../types';
import { 
  Upload, Camera, Mic, Square, Trash2, ShieldAlert, Sparkles, AlertCircle, 
  Check, Play, HelpCircle, Loader2, CheckCircle, RefreshCw, Layers 
} from 'lucide-react';

interface NewReportFormProps {
  location: LocationCoordinates;
  address: string;
  onIssueCreated: (newIssue: any) => void;
  currentUser: any;
}

// Visual preset profiles for rapid testing
const PRESETS = [
  {
    name: 'Asphalt Pothole',
    category: 'infrastructure',
    image: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=400&q=80',
    description: 'Extremely deep pothole filling up with water. Forces motorcyclists to swerve into oncoming traffic.'
  },
  {
    name: 'Water Main Leak',
    category: 'utilities',
    image: 'https://images.unsplash.com/photo-1542013936693-8848e574047a?auto=format&fit=crop&w=400&q=80',
    description: 'High-pressure clean water spraying from underneath the concrete sidewalk pavement, starting to pool in front of retail shops.'
  },
  {
    name: 'Blown Streetlight',
    category: 'utilities',
    image: 'https://images.unsplash.com/photo-1509395062183-67c5ad6faff9?auto=format&fit=crop&w=400&q=80',
    description: 'The light is completely dark. This Haight-Ashbury block is extremely dark and feels unsafe.'
  },
  {
    name: 'Trash Overflow',
    category: 'sanitation',
    image: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=400&q=80',
    description: 'Commercial dumpsters are completely filled and commercial packaging garbage has spilled onto the main sidewalk pathway.'
  }
];

const VOICE_TEMPLATES = [
  "I am walking on Taylor Street and a massive water pipe is leaking. Water is bursting onto the pavement and bakery entryways.",
  "There is a deep road failure and pothole here near 8th Street intersection. Cars are swerving rapidly. It is highly dangerous.",
  "The LED streetlight over the bus stop is completely out. It is pitch black and people are feeling very unsafe waiting here.",
  "Commercial recycle bins are overstuffed on Valencia street. Plastic and cardboard waste is covering the entire sidewalk ramp."
];

export default function NewReportForm({ location, address, onIssueCreated, currentUser }: NewReportFormProps) {
  const [image, setImage] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<any>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [customCategory, setCustomCategory] = useState<IssueCategory>('infrastructure');
  const [customSeverity, setCustomSeverity] = useState<IssueSeverity>('low');
  
  const [activeTab, setActiveTab] = useState<'upload' | 'preset' | 'voice'>('upload');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [networkOffline, setNetworkOffline] = useState(!navigator.onLine);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Monitor network online/offline state
  useEffect(() => {
    const handleOnline = () => setNetworkOffline(false);
    const handleOffline = () => setNetworkOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Web Speech API Initialization
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';
      
      rec.onstart = () => {
        setIsRecording(true);
        setVoiceFeedback('Listening... Speak clearly now.');
      };

      rec.onresult = (event: any) => {
        const transcriptText = event.results[0][0].transcript;
        setVoiceTranscript(transcriptText);
        setText(transcriptText);
        setVoiceFeedback('Speech parsed successfully!');
      };

      rec.onerror = (e: any) => {
        console.error('Speech recognition error', e);
        setVoiceFeedback('Speech API timed out. Try a mock template.');
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Toggle real Speech Recognition
  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      setVoiceTranscript('');
      setVoiceFeedback('Activating Microphone...');
      try {
        recognitionRef.current?.start();
      } catch (e) {
        // Fallback for browsers that block microphone inside iframe
        simulateVoiceDictation();
      }
    }
  };

  // Simulated Dictation Fallback for iframe restrictions
  const simulateVoiceDictation = () => {
    setIsRecording(true);
    setVoiceFeedback('Connecting voice module...');
    
    // Pick a random template and dictate it character by character
    const textToDictate = VOICE_TEMPLATES[Math.floor(Math.random() * VOICE_TEMPLATES.length)];
    let idx = 0;
    setVoiceTranscript('');
    
    const interval = setInterval(() => {
      setVoiceTranscript((prev) => prev + textToDictate.charAt(idx));
      idx++;
      if (idx >= textToDictate.length) {
        clearInterval(interval);
        setIsRecording(false);
        setVoiceFeedback('Mock Voice recognized successfully!');
        setText(textToDictate);
      }
    }, 40);
  };

  // Convert File to Base64 helper
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  // Handle image upload input
  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const base64 = await fileToBase64(e.target.files[0]);
      setImage(base64);
    }
  };

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const base64 = await fileToBase64(e.dataTransfer.files[0]);
      setImage(base64);
    }
  };

  // Trigger Preset
  const handleApplyPreset = (p: typeof PRESETS[0]) => {
    setImage(p.image);
    setText(p.description);
    // Auto shift tab
    setActiveTab('upload');
  };

  // Call Server-side Gemini AI Analyst
  const handleAnalyzeWithAI = async () => {
    if (!image && !text.trim()) return;

    setIsAnalyzing(true);
    setAiReport(null);

    try {
      const res = await fetch('/api/issues/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: image,
          text: text,
          location,
          address
        })
      });

      const data = await res.json();
      
      if (res.ok) {
        setAiReport(data);
        // Pre-populate edits
        setCustomTitle(data.title);
        setCustomDescription(data.description);
        setCustomCategory(data.category);
        setCustomSeverity(data.severity);
      } else {
        alert(data.error || 'AI Analysis failed. Please report manually.');
      }
    } catch (e) {
      console.error(e);
      alert('Network error connecting to AI Analyst.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Save issue to persistent database (Offline-aware!)
  const handleFormSubmit = async () => {
    const titleToSave = customTitle || aiReport?.title || "Civic Complaint";
    const descToSave = customDescription || aiReport?.description || text;
    const catToSave = customCategory || aiReport?.category || 'infrastructure';
    const sevToSave = customSeverity || aiReport?.severity || 'low';

    const issuePayload = {
      title: titleToSave,
      description: descToSave,
      category: catToSave,
      severity: sevToSave,
      location,
      address,
      imageUrl: image || 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&w=800&q=80',
      reportedBy: currentUser.name,
      reportedByUserId: currentUser.id,
      authority: aiReport?.authority || 'Local Municipal Council',
      estimatedTime: aiReport?.estimatedTime || '3 Days',
      urgencyScore: aiReport?.urgencyScore || 50,
      isFakeReport: aiReport?.isFakeReport || false,
      isDuplicate: aiReport?.isDuplicate || false,
      duplicateOf: aiReport?.duplicateOf || null,
      summary: aiReport?.summary || `${titleToSave} submitted successfully. Dispatching to local council.`,
    };

    setIsSubmitting(true);

    if (networkOffline) {
      // Offline Sync Logic
      const offlineReports = JSON.parse(localStorage.getItem('offline_reports') || '[]');
      const offlineId = `offline_${Date.now()}`;
      offlineReports.push({ ...issuePayload, id: offlineId, isOfflineReport: true, reportedAt: new Date().toISOString() });
      localStorage.setItem('offline_reports', JSON.stringify(offlineReports));
      
      // Notify parent of successful offline queue
      onIssueCreated({
        ...issuePayload,
        id: offlineId,
        isOfflineReport: true,
        reportedAt: new Date().toISOString(),
        upvotes: 1,
        votedUsers: [currentUser.id],
        verifiedBy: [],
        updates: [{ status: 'reported', comment: 'Cached locally. Waiting for internet connection to synchronize with City Council...', updatedAt: new Date().toISOString() }]
      });

      setIsSubmitting(false);
      resetForm();
      return;
    }

    try {
      const res = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(issuePayload)
      });

      const data = await res.json();
      if (res.ok) {
        onIssueCreated(data);
        resetForm();
      } else {
        alert(data.error || 'Failed to submit report');
      }
    } catch (e) {
      console.error(e);
      alert('Network error submitting issue.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setImage(null);
    setText('');
    setAiReport(null);
    setVoiceTranscript('');
    setCustomTitle('');
    setCustomDescription('');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-indigo-50/40 to-slate-50/40 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800 text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            AI Report Hub
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Identify, analyze, and dispatch issues using Vertex AI</p>
        </div>

        {networkOffline && (
          <span className="flex items-center gap-1 bg-red-50 border border-red-100 text-red-700 text-[10px] font-semibold px-2 py-0.5 rounded-full font-mono">
            <AlertCircle className="w-3 h-3 text-red-500 animate-pulse" />
            OFFLINE MODE ACTIVE
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* Step 1: Location Check */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 p-3 rounded-xl text-xs">
          <Layers className="w-4 h-4 text-indigo-600 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-slate-700">GPS Geo-Location Active</p>
            <p className="text-slate-500 truncate mt-0.5">{address}</p>
          </div>
        </div>

        {/* Option Tabs */}
        {!aiReport && (
          <div className="flex border-b border-slate-100">
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'upload' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Camera & Upload
            </button>
            <button
              onClick={() => setActiveTab('preset')}
              className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'preset' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Demo Visual Presets
            </button>
            <button
              onClick={() => setActiveTab('voice')}
              className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'voice' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Voice Report
            </button>
          </div>
        )}

        {/* Tab 1: Image Upload / Drag-and-drop */}
        {!aiReport && activeTab === 'upload' && (
          <div className="space-y-3">
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all ${
                dragActive ? 'border-indigo-500 bg-indigo-50/20' : 'border-slate-200 hover:border-indigo-400 bg-slate-50/50 hover:bg-slate-50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              {image ? (
                <div className="relative w-full max-h-40 overflow-hidden rounded-lg flex items-center justify-center">
                  <img src={image} alt="Report capture" className="object-cover max-h-40 w-full" />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setImage(null);
                    }}
                    className="absolute top-2 right-2 bg-slate-950/80 text-white p-1.5 rounded-full hover:bg-slate-950 transition-all shadow"
                    title="Remove Image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="text-center space-y-2">
                  <div className="inline-flex bg-white shadow-sm border border-slate-100 p-2.5 rounded-full text-indigo-600">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Drag & Drop Image of Problem</p>
                    <p className="text-[10px] text-slate-400 mt-1">Supports PNG, JPG, JPEG (Max 10MB)</p>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-mono">
                Optional Description Context:
              </label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What did you observe? e.g. Water flooding, hazard for cyclists, streetlight flickering..."
                className="w-full text-xs p-3 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all resize-none h-20"
              />
            </div>
          </div>
        )}

        {/* Tab 2: Demo Presets */}
        {!aiReport && activeTab === 'preset' && (
          <div className="space-y-3">
            <p className="text-[11px] text-slate-500 leading-relaxed">
              No photo nearby? Click any preset problem profile to simulate uploading a real-world community hazard image instantly.
            </p>
            
            <div className="grid grid-cols-2 gap-2.5">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => handleApplyPreset(p)}
                  className="flex flex-col text-left border border-slate-200/60 hover:border-indigo-500 rounded-xl overflow-hidden group hover:shadow-sm bg-white transition-all"
                >
                  <div className="h-20 w-full overflow-hidden relative">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                    <span className="absolute top-1.5 right-1.5 text-[9px] uppercase font-mono font-semibold bg-slate-900/85 text-white px-1.5 py-0.5 rounded">
                      {p.category}
                    </span>
                  </div>
                  <div className="p-2">
                    <h4 className="text-[11px] font-bold text-slate-800 line-clamp-1">{p.name}</h4>
                    <p className="text-[9px] text-slate-400 line-clamp-2 mt-0.5 leading-normal">{p.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Voice Reporting */}
        {!aiReport && activeTab === 'voice' && (
          <div className="space-y-4 py-2 flex flex-col items-center text-center">
            <p className="text-xs text-slate-500 max-w-sm">
              Use your voice to dictate the problem. The system will leverage AI to synthesize category and coordinates.
            </p>

            {/* Simulated/Real Recording Button */}
            <div className="relative flex flex-col items-center justify-center my-2">
              <button
                onClick={toggleRecording}
                className={`p-6 rounded-full relative z-10 shadow-lg transition-all duration-300 ${
                  isRecording 
                    ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse scale-110' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {isRecording ? <Square className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              </button>

              {/* Decorative Pulsing rings */}
              {isRecording && (
                <>
                  <span className="absolute inset-0 rounded-full bg-red-400/30 animate-ping -z-10 scale-125"></span>
                  <span className="absolute inset-0 rounded-full bg-red-300/20 animate-ping -z-10 scale-150"></span>
                </>
              )}
            </div>

            <span className="text-[11px] font-semibold text-slate-700 animate-pulse font-mono min-h-[16px]">
              {voiceFeedback || 'Ready to Record'}
            </span>

            {/* Voice Waveform animation */}
            {isRecording && (
              <div className="flex items-center gap-1.5 h-6">
                {[1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((val, idx) => (
                  <span 
                    key={idx} 
                    className="w-1 bg-red-400 rounded-full animate-bounce" 
                    style={{ 
                      height: `${val * 3}px`,
                      animationDelay: `${idx * 0.05}s`
                    }}
                  ></span>
                ))}
              </div>
            )}

            {voiceTranscript && (
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 max-w-sm">
                <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider font-mono text-left mb-1">TRANSCRIPT:</p>
                <p className="text-xs text-slate-600 text-left italic leading-relaxed">"{voiceTranscript}"</p>
              </div>
            )}

            <div className="w-full text-left bg-indigo-50/30 border border-indigo-100/50 p-3 rounded-xl mt-2">
              <h4 className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider mb-1 font-mono">Dictation templates:</h4>
              <p className="text-[10px] text-slate-500 leading-normal mb-2">Click below to auto-simulate dictation if microphone permissions are restricted:</p>
              <div className="flex flex-wrap gap-1.5">
                {VOICE_TEMPLATES.map((tpl, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setVoiceTranscript(tpl);
                      setText(tpl);
                      setVoiceFeedback('Template selected!');
                    }}
                    className="text-[9px] font-medium bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-1 rounded-md transition-all truncate max-w-[170px]"
                    title={tpl}
                  >
                    Template {i + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* AI Analysis Result Screen */}
        {aiReport && (
          <div className="space-y-4 animate-fade-in">
            {/* Status alerts */}
            {aiReport.isFakeReport && (
              <div className="flex gap-2.5 bg-red-50 border border-red-200 text-red-800 p-3 rounded-xl text-xs">
                <ShieldAlert className="w-5 h-5 text-red-600 flex-shrink-0" />
                <div>
                  <p className="font-bold">Fake Report / Abusive Content Warning</p>
                  <p className="text-[11px] text-red-600 leading-normal mt-0.5">
                    Our AI has flags indicating this might be fake/spam. Please verify title and description before official dispatch.
                  </p>
                </div>
              </div>
            )}

            {aiReport.isDuplicate && (
              <div className="flex gap-2.5 bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-xl text-xs">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <div>
                  <p className="font-bold">Potential Duplicate Detected</p>
                  <p className="text-[11px] text-amber-600 leading-normal mt-0.5">
                    An active issue with matching coordinates and details already exists. Submitting will merge your report with active work order <strong>#{aiReport.duplicateOf}</strong>.
                  </p>
                </div>
              </div>
            )}

            {/* AI Extracted Fields Grid */}
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-3.5">
              <div className="flex items-center gap-2.5 text-indigo-700 text-xs font-bold border-b border-slate-200 pb-2">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>AI Agent Predictions</span>
              </div>

              {/* Title & Description Edit fields */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Suggested Title</label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full text-xs font-semibold p-2 border border-slate-200 rounded-lg bg-white outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Description</label>
                  <textarea
                    value={customDescription}
                    onChange={(e) => setCustomDescription(e.target.value)}
                    className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-white outline-none focus:ring-1 focus:ring-indigo-500 h-16 resize-none"
                  />
                </div>
              </div>

              {/* Badges / Metrics Row */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-[9px] font-bold text-slate-400 font-mono uppercase">Category</p>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as IssueCategory)}
                    className="w-full text-[11px] p-1.5 border border-slate-200 rounded bg-white mt-1 capitalize font-medium text-slate-700"
                  >
                    <option value="infrastructure">Infrastructure</option>
                    <option value="utilities">Utilities</option>
                    <option value="sanitation">Sanitation</option>
                    <option value="safety">Public Safety</option>
                    <option value="environmental">Environmental</option>
                  </select>
                </div>

                <div>
                  <p className="text-[9px] font-bold text-slate-400 font-mono uppercase">Severity</p>
                  <select
                    value={customSeverity}
                    onChange={(e) => setCustomSeverity(e.target.value as IssueSeverity)}
                    className="w-full text-[11px] p-1.5 border border-slate-200 rounded bg-white mt-1 capitalize font-medium text-slate-700"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              {/* Municipal Agency & SLA */}
              <div className="grid grid-cols-2 gap-3 pt-2 text-[11px]">
                <div>
                  <p className="text-[9px] font-bold text-slate-400 font-mono uppercase">Dispatched Agency</p>
                  <p className="text-slate-700 font-semibold truncate mt-0.5">{aiReport.authority}</p>
                </div>

                <div>
                  <p className="text-[9px] font-bold text-slate-400 font-mono uppercase">Estimated SLA</p>
                  <p className="text-slate-700 font-semibold mt-0.5">{aiReport.estimatedTime}</p>
                </div>

                <div>
                  <p className="text-[9px] font-bold text-slate-400 font-mono uppercase">Urgency Score</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          aiReport.urgencyScore > 80 ? 'bg-red-500' :
                          aiReport.urgencyScore > 50 ? 'bg-amber-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${aiReport.urgencyScore}%` }}
                      ></div>
                    </div>
                    <span className="font-mono font-bold text-[10px] text-slate-600">{aiReport.urgencyScore}/100</span>
                  </div>
                </div>
              </div>

              {/* Formal Complaint Summary Preview */}
              <div className="border-t border-slate-200 pt-3">
                <p className="text-[9px] font-bold text-slate-400 font-mono uppercase mb-1.5">Official Dispatch Statement</p>
                <div className="bg-slate-950 text-slate-200 p-3 rounded-lg text-[10px] font-mono whitespace-pre-line leading-relaxed max-h-32 overflow-y-auto border border-slate-800">
                  {aiReport.summary}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Submit Controls Footer */}
      <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
        {aiReport ? (
          <>
            <button
              onClick={() => setAiReport(null)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl hover:bg-white text-slate-600 hover:text-slate-800 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Re-analyze
            </button>

            <button
              onClick={handleFormSubmit}
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white py-2.5 rounded-xl font-semibold text-xs transition-all shadow-md hover:shadow-indigo-100"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Dispatching...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Confirm & Submit (+50 XP)
                </>
              )}
            </button>
          </>
        ) : (
          <button
            onClick={handleAnalyzeWithAI}
            disabled={(!image && !text.trim()) || isAnalyzing}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white py-2.5 rounded-xl font-semibold text-xs transition-all shadow hover:shadow-indigo-50"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                AI Agent Analyzing & Scanning Duplicates...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Analyze with Civix AI (+50 XP)
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
