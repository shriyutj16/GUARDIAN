
import React, { useState, useEffect, useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { analyzeRouteSafety } from '../services/geminiService';
import { saveRecording } from '../services/vaultService';

interface DashboardProps {
  isSOSActive: boolean;
  safetyStreak: number;
  onCheckIn: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ isSOSActive, safetyStreak, onCheckIn }) => {
  const [location, setLocation] = useState<string>("Detecting...");
  const [activeMode, setActiveMode] = useState<'NONE' | 'FAKE_CALL' | 'EYES_ON' | 'RECORDING' | 'ROUTE_PLAN'>('NONE');
  const [isCallAnswered, setIsCallAnswered] = useState(false);
  const [callTimer, setCallTimer] = useState(0);
  const [routeInput, setRouteInput] = useState({ start: 'Current Location', end: '' });
  const [routeAnalysis, setRouteAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showCheckInSuccess, setShowCheckInSuccess] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingStartTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
      });
    }
  }, []);

  useEffect(() => {
    const handleVoiceFakeCall = () => {
      setActiveMode('FAKE_CALL');
    };
    window.addEventListener('guardian-trigger-fake-call', handleVoiceFakeCall);
    return () => window.removeEventListener('guardian-trigger-fake-call', handleVoiceFakeCall);
  }, []);

  useEffect(() => {
    if (isCallAnswered) {
      timerIntervalRef.current = window.setInterval(() => {
        setCallTimer(prev => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      setCallTimer(0);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isCallAnswered]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const endCall = () => {
    setIsCallAnswered(false);
    setActiveMode('NONE');
  };

  const answerCall = () => {
    setIsCallAnswered(true);
  };

  const handleManualCheckIn = () => {
    onCheckIn();
    setShowCheckInSuccess(true);
    setTimeout(() => setShowCheckInSuccess(false), 3000);
  };

  useEffect(() => {
    const startMedia = async () => {
      try {
        if (activeMode === 'EYES_ON' && videoRef.current) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
        } else if (activeMode === 'RECORDING') {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          streamRef.current = stream;
          chunksRef.current = [];
          const recorder = new MediaRecorder(stream);
          mediaRecorderRef.current = recorder;
          recordingStartTimeRef.current = Date.now();
          
          recorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunksRef.current.push(e.data);
          };

          recorder.onstop = async () => {
            if (chunksRef.current.length === 0) return;
            const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
            const duration = Math.round((Date.now() - recordingStartTimeRef.current) / 1000);
            
            if (duration >= 1) {
              await saveRecording({
                id: Date.now().toString(),
                timestamp: new Date(),
                duration: duration,
                blob: blob
              });
              console.log("Secret recording saved to vault.");
            }
          };

          recorder.start();
          console.log("Audio recording started...");
        }
      } catch (err) {
        console.error("Media access error:", err);
        setActiveMode('NONE');
      }
    };

    startMedia();

    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [activeMode]);

  const handleRouteSearch = async () => {
    if (!routeInput.end) return;
    setIsAnalyzing(true);
    const result = await analyzeRouteSafety(routeInput.start, routeInput.end);
    setRouteAnalysis(result);
    setIsAnalyzing(false);
  };

  const chartData = [
    { time: '18:00', safety: 9, activity: 40, note: "Well lit, high traffic" },
    { time: '19:00', safety: 8.5, activity: 55, note: "Evening rush" },
    { time: '20:00', safety: 7, activity: 30, note: "Shops closing" },
    { time: '21:00', safety: 6.5, activity: 15, note: "Dimmer lighting" },
    { time: '22:00', safety: 6, activity: 10, note: "Quiet streets" },
    { time: '23:00', safety: 5.5, activity: 5, note: "Low visibility" },
    { time: '00:00', safety: 4.5, activity: 2, note: "Midnight - Caution" },
    { time: '01:00', safety: 5, activity: 3, note: "Patrol nearby" },
    { time: '02:00', safety: 5.5, activity: 4, note: "Stable" },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 border-b border-slate-800 pb-1">{label} Monitor</p>
          <div className="space-y-1.5">
            <div className="flex justify-between gap-8 items-center">
              <span className="text-xs font-bold text-indigo-400">Safety Score:</span>
              <span className="text-sm font-black text-white">{payload[0].value}/10</span>
            </div>
            <div className="flex justify-between gap-8 items-center">
              <span className="text-xs font-bold text-emerald-400">Area Activity:</span>
              <span className="text-sm font-black text-white">{payload[1].value}%</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-2 italic">"{payload[0].payload.note}"</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const hasCheckedInToday = localStorage.getItem('guardian_last_checkin') === new Date().toDateString();

  return (
    <div className="space-y-6 pt-4 md:pt-0 relative">
      {/* Fake Call Overlay */}
      {activeMode === 'FAKE_CALL' && (
        <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col text-white animate-in fade-in duration-500 overflow-hidden select-none">
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/40 via-slate-950 to-black opacity-90"></div>
          <div className="relative z-20 flex justify-between items-center px-8 pt-6 opacity-40">
            <span className="text-[10px] font-black tracking-widest">GUARD.NETWORK</span>
            <div className="flex gap-2 text-[8px]">
              <i className="fas fa-signal"></i>
              <i className="fas fa-wifi"></i>
              <i className="fas fa-battery-full"></i>
            </div>
          </div>
          <div className="relative z-10 flex flex-col items-center w-full mt-12 transition-all duration-700 shrink-0">
             <div className="text-[9px] font-black text-indigo-400/80 mb-6 flex items-center gap-2 uppercase tracking-[0.4em]">
                <i className="fas fa-shield-halved animate-pulse"></i> Encrypted
             </div>
             <div className="w-20 h-20 rounded-full mb-6 relative">
                <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-5"></div>
                <div className="w-full h-full bg-slate-800/80 backdrop-blur-3xl rounded-full border border-slate-700/50 shadow-2xl flex items-center justify-center text-3xl overflow-hidden relative">
                   <i className="fas fa-user text-slate-600"></i>
                </div>
             </div>
             <h2 className="text-4xl font-bold tracking-tight text-white mb-2">Mom</h2>
             <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">Mobile +1 (555) 012-3456</p>
             {isCallAnswered ? (
               <div className="mt-6 px-5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/10 backdrop-blur-md animate-in zoom-in-95 duration-500">
                 <p className="text-lg font-mono font-medium tracking-tight text-indigo-300">
                   {formatTime(callTimer)}
                 </p>
               </div>
             ) : (
               <p className="mt-6 text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">Incoming Call...</p>
             )}
          </div>
          <div className="flex-grow"></div>
          <div className="relative z-10 w-full max-sm mx-auto flex flex-col items-center px-6 pb-20 animate-in slide-in-from-bottom-8 duration-700 shrink-0">
            {isCallAnswered ? (
              <>
                <div className="grid grid-cols-3 gap-y-10 gap-x-6 w-full mb-16">
                  {[
                    { icon: 'fa-microphone-slash', label: 'Mute' },
                    { icon: 'fa-th', label: 'Keypad' },
                    { icon: 'fa-volume-high', label: 'Speaker' },
                    { icon: 'fa-plus', label: 'Add Call' },
                    { icon: 'fa-video', label: 'FaceTime' },
                    { icon: 'fa-user-circle', label: 'Contacts' }
                  ].map(tool => (
                    <div key={tool.label} className="flex flex-col items-center gap-2 group cursor-pointer transition-all active:opacity-40">
                      <div className="w-14 h-14 rounded-full bg-white/5 border border-white/5 flex items-center justify-center transition-all group-active:bg-white/10">
                        <i className={`fas ${tool.icon} text-lg`}></i>
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{tool.label}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col items-center gap-4 w-full">
                  <button onClick={endCall} className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center text-2xl shadow-[0_0_40px_rgba(220,38,38,0.3)] active:scale-90 transition-all hover:bg-red-700 border-4 border-white/5">
                    <i className="fas fa-phone-slash"></i>
                  </button>
                  <span className="text-[9px] font-black uppercase tracking-[0.4em] text-red-500/80">End Call</span>
                </div>
              </>
            ) : (
              <div className="flex justify-around w-full max-w-[280px] mb-8">
                <div className="flex flex-col items-center gap-4">
                  <button onClick={endCall} className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center text-2xl shadow-[0_0_30px_rgba(220,38,38,0.2)] active:scale-90 transition-all hover:bg-red-700 border-4 border-white/5">
                    <i className="fas fa-phone-slash text-white"></i>
                  </button>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Decline</span>
                </div>
                <div className="flex flex-col items-center gap-4">
                  <button onClick={answerCall} className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-2xl shadow-[0_0_30px_rgba(34,197,94,0.3)] animate-bounce active:scale-90 transition-all hover:bg-green-400 border-4 border-white/5">
                    <i className="fas fa-phone"></i>
                  </button>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Accept</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Eyes On Floating Preview */}
      {activeMode === 'EYES_ON' && (
        <div className="fixed top-20 right-4 w-32 h-48 bg-black rounded-2xl border-2 border-indigo-500 overflow-hidden z-50 shadow-2xl">
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          <button onClick={() => setActiveMode('NONE')} className="absolute top-1 right-1 bg-red-500/80 text-white w-6 h-6 rounded-full text-[10px]">
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}

      {/* Streak Check-In Card */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 shadow-xl relative overflow-hidden text-white group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
          <i className="fas fa-fire text-8xl"></i>
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-3xl shadow-lg border border-white/20">
              <i className="fas fa-fire text-orange-400"></i>
            </div>
            <div>
              <h3 className="text-xl font-black tracking-tight leading-none mb-1">Safety Streak</h3>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-orange-400">{safetyStreak}</span>
                <span className="text-xs font-bold text-indigo-100 uppercase tracking-widest">Consecutive Days</span>
              </div>
            </div>
          </div>
          <button 
            onClick={handleManualCheckIn}
            disabled={hasCheckedInToday}
            className={`px-8 py-3 rounded-xl font-black text-sm uppercase tracking-widest transition-all active:scale-95 shadow-lg flex items-center gap-2 ${
              hasCheckedInToday 
                ? 'bg-green-500/30 text-green-200 border border-green-400/30 cursor-default' 
                : 'bg-white text-indigo-700 hover:bg-indigo-50'
            }`}
          >
            {hasCheckedInToday ? (
              <><i className="fas fa-check-circle"></i> Daily Safe Check-In Done</>
            ) : (
              'Check In Safe Now'
            )}
          </button>
        </div>
        {showCheckInSuccess && (
          <div className="absolute inset-0 bg-green-500 flex items-center justify-center animate-in fade-in zoom-in duration-300 z-20">
            <div className="text-center">
              <i className="fas fa-heart text-4xl mb-2 animate-bounce"></i>
              <p className="font-black text-xl uppercase tracking-tighter">Stay Safe, Jane!</p>
            </div>
          </div>
        )}
      </div>

      {/* Main Status - Security Command Center */}
      <div className={`rounded-3xl p-6 shadow-2xl border transition-all duration-500 relative overflow-hidden ${
        isSOSActive 
          ? 'bg-red-500/10 border-red-500 shadow-red-500/20' 
          : 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800'
      }`}>
        {!isSOSActive && (
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
        )}
        <div className="flex justify-between items-start relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
               <div className="relative">
                 <div className={`w-3 h-3 rounded-full ${isSOSActive ? 'bg-red-500 animate-ping' : 'bg-green-500'}`}></div>
                 {!isSOSActive && <div className="absolute inset-0 w-3 h-3 rounded-full bg-green-500/50 animate-ping"></div>}
               </div>
               <h2 className="text-gray-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">
                 {isSOSActive ? 'Emergency Active' : 'Guardian Armed'}
               </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-3xl font-black tracking-tighter ${isSOSActive ? 'text-red-600 dark:text-red-500' : 'text-gray-900 dark:text-white'}`}>
                {isSOSActive ? 'SOS ALERT' : 'Status: Secured'}
              </span>
              {isSOSActive && (
                <span className="bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded-md animate-pulse">CRITICAL</span>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className={`w-1 h-3 rounded-full ${i <= 3 ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-800'}`}></div>
                ))}
              </div>
              <span className="text-[10px] text-gray-400 dark:text-slate-500 font-black uppercase tracking-widest">Signal</span>
            </div>
            <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">98% Precise</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6 py-4 border-y border-gray-50 dark:border-slate-800/50">
           <div className="flex flex-col">
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">GPS Fix</span>
              <div className="flex items-center gap-1.5">
                <i className="fas fa-satellite text-emerald-500 text-[10px]"></i>
                <span className="text-[10px] font-bold dark:text-slate-200">Locked</span>
              </div>
           </div>
           <div className="flex flex-col">
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Risk Index</span>
              <div className="flex items-center gap-1.5">
                <i className="fas fa-shield-virus text-indigo-500 text-[10px]"></i>
                <span className="text-[10px] font-bold dark:text-slate-200">2.1 (Low)</span>
              </div>
           </div>
           <div className="flex flex-col">
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Encrypted</span>
              <div className="flex items-center gap-1.5">
                <i className="fas fa-lock text-indigo-500 text-[10px]"></i>
                <span className="text-[10px] font-bold dark:text-slate-200">AES-256</span>
              </div>
           </div>
        </div>
        <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-inner">
              <i className="fas fa-map-marker-alt"></i>
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Current Coordinates</p>
              <p className="text-xs font-mono font-bold text-gray-700 dark:text-slate-300 tracking-tight">{location}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-indigo-200 dark:shadow-none">
                Share Map
             </button>
             <button className="w-10 h-10 border border-gray-100 dark:border-slate-800 text-gray-400 dark:text-slate-500 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                <i className="fas fa-redo-alt text-xs"></i>
             </button>
          </div>
        </div>
      </div>

      {/* Action Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { mode: 'FAKE_CALL', icon: 'fa-phone', label: 'Fake Call', color: 'blue' },
          { mode: 'RECORDING', icon: 'fa-microphone', label: 'Secret Record', color: 'orange' },
          { mode: 'ROUTE_PLAN', icon: 'fa-route', label: 'Safe Route', color: 'green' },
          { mode: 'EYES_ON', icon: 'fa-video', label: 'Eyes On', color: 'pink' }
        ].map(action => (
          <button 
            key={action.mode}
            onClick={() => setActiveMode(prev => prev === action.mode ? 'NONE' : action.mode as any)}
            className={`p-5 rounded-2xl border transition-all text-left group transition-colors duration-300 ${
              activeMode === action.mode 
                ? `border-${action.color}-500 bg-${action.color}-50 dark:bg-${action.color}-900/20 ring-2 ring-${action.color}-100 dark:ring-${action.color}-900/30` 
                : 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800 shadow-sm hover:border-gray-200 dark:hover:border-slate-700'
            }`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-${action.color}-600 dark:text-${action.color}-400 mb-3 group-hover:scale-110 transition-transform ${activeMode === action.mode ? `bg-${action.color}-100 dark:bg-${action.color}-900/40` : `bg-${action.color}-50 dark:bg-slate-800`}`}>
              <i className={`fas ${action.icon} text-xl`}></i>
            </div>
            <p className="font-bold text-sm text-gray-800 dark:text-slate-100 transition-colors duration-300">{action.label}</p>
            <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-1 uppercase font-bold">{activeMode === action.mode ? 'ACTIVE' : 'READY'}</p>
          </button>
        ))}
      </div>

      {/* Route Planning Section */}
      {activeMode === 'ROUTE_PLAN' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-emerald-100 dark:border-emerald-900/20 animate-in slide-in-from-bottom-6 duration-500 transition-all">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200 dark:shadow-none">
              <i className="fas fa-route"></i>
            </div>
            <div>
              <h3 className="font-black text-gray-900 dark:text-white uppercase tracking-tighter text-sm leading-none mb-1">Pathfinder AI</h3>
              <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest">Active Route Risk Assessment</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="relative group">
              <i className="fas fa-location-dot absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-600 z-10"></i>
              <input disabled className="w-full bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 pl-11 pr-4 py-4 rounded-2xl text-sm text-gray-500 dark:text-slate-400 font-bold transition-all cursor-not-allowed opacity-80" value={routeInput.start} />
            </div>
            <div className="relative group">
              <i className="fas fa-map-pin absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 z-10"></i>
              <input className="w-full bg-white dark:bg-slate-800 border-2 border-gray-100 dark:border-slate-700 pl-11 pr-4 py-4 rounded-2xl text-sm text-gray-900 dark:text-white font-black placeholder-gray-400 dark:placeholder-slate-500 outline-none focus:border-emerald-500 dark:focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 dark:focus:ring-emerald-900/10 transition-all shadow-sm group-hover:border-gray-200 dark:group-hover:border-slate-600" placeholder="Where are you heading?" value={routeInput.end} onChange={e => setRouteInput({...routeInput, end: e.target.value})} />
            </div>
            <button onClick={handleRouteSearch} disabled={isAnalyzing || !routeInput.end} className="w-full bg-emerald-600 dark:bg-emerald-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-200 dark:shadow-none hover:bg-emerald-700 dark:hover:bg-emerald-600 disabled:opacity-50 transition-all active:scale-[0.98] flex items-center justify-center gap-3 relative overflow-hidden group">
              {isAnalyzing && <div className="absolute inset-0 bg-emerald-500/20 animate-pulse"></div>}
              <i className={`fas ${isAnalyzing ? 'fa-circle-notch fa-spin' : 'fa-shield-halved'} text-lg`}></i>
              <span className="uppercase tracking-widest text-xs">{isAnalyzing ? 'Scanning Neighborhood...' : 'Calculate Safe Score'}</span>
            </button>
          </div>
          {routeAnalysis && (
            <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="bg-gray-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-gray-100 dark:border-slate-700">
                <div className="flex justify-between items-end mb-3">
                  <div>
                    <span className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-[0.2em] block mb-1">Safety Probability</span>
                    <div className={`text-4xl font-black ${routeAnalysis.safetyScore > 7 ? 'text-emerald-500' : 'text-orange-500'}`}>{routeAnalysis.safetyScore * 10}%</div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${routeAnalysis.safetyScore > 7 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400'}`}>{routeAnalysis.safetyScore > 7 ? 'Low Risk' : 'Elevated Risk'}</div>
                </div>
                <div className="h-3 w-full bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                   <div className={`h-full transition-all duration-1000 ease-out ${routeAnalysis.safetyScore > 7 ? 'bg-emerald-500' : 'bg-orange-500'}`} style={{ width: `${routeAnalysis.safetyScore * 10}%` }}></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <i className="fas fa-brain text-emerald-500 text-xs"></i>
                  <span className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest">AI Strategic Summary</span>
                </div>
                <div className="p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100/50 dark:border-emerald-800/20 rounded-2xl">
                  <p className="text-sm text-gray-800 dark:text-slate-200 font-medium leading-relaxed italic">"{routeAnalysis.recommendations}"</p>
                </div>
              </div>
              <div>
                <span className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest block mb-4">Path Side Havens</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {routeAnalysis.safeZones?.map((z: string, i: number) => (
                    <div key={i} className="flex items-center gap-3 bg-white dark:bg-slate-800 p-3 rounded-xl border border-gray-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors shadow-sm">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-xs">
                        <i className={`fas ${z.toLowerCase().includes('police') ? 'fa-shield' : z.toLowerCase().includes('hospital') || z.toLowerCase().includes('medical') ? 'fa-plus' : 'fa-store'}`}></i>
                      </div>
                      <span className="text-xs font-bold text-gray-700 dark:text-slate-200">{z}</span>
                    </div>
                  ))}
                </div>
              </div>
              {routeAnalysis.warningSigns && (
                <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 p-4 rounded-2xl flex gap-3">
                  <i className="fas fa-triangle-exclamation text-red-500 mt-1"></i>
                  <div>
                    <span className="text-[10px] font-black text-red-600 dark:text-red-400 uppercase tracking-widest">Risk Note</span>
                    <p className="text-xs text-red-700 dark:text-red-300 font-bold leading-tight mt-1">{routeAnalysis.warningSigns}</p>
                  </div>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button className="flex-grow bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl shadow-lg transition-all active:scale-[0.98] uppercase tracking-widest text-[10px] flex items-center justify-center gap-2">
                  <i className="fas fa-location-arrow"></i>
                  Start Guided Walk
                </button>
                <button className="w-14 h-14 bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-slate-700 rounded-2xl flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                  <i className="fas fa-share-nodes"></i>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* History Chart */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-slate-800 transition-all duration-300 overflow-hidden relative">
        <div className="flex justify-between items-center mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
              <h3 className="font-black text-gray-900 dark:text-white uppercase tracking-tighter text-sm flex items-center gap-2">Area Activity Monitor</h3>
            </div>
            <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-[0.2em]">Real-time Satellite Feed Active</p>
          </div>
          <div className="text-right">
            <div className="bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-lg border border-indigo-100 dark:border-indigo-800">
               <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase">Live Index</span>
               <p className="text-sm font-black text-indigo-700 dark:text-indigo-300 leading-none">6.4/10</p>
            </div>
          </div>
        </div>
        <div className="h-48 w-full -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSafety" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: '#94a3b8' }} interval={1} />
              <YAxis hide domain={[0, 10]} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="activity" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorActivity)" />
              <Area type="monotone" dataKey="safety" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSafety)" activeDot={{ r: 6, strokeWidth: 0, fill: '#6366f1', className: 'animate-pulse' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 pt-4 border-t border-gray-50 dark:border-slate-800">
           <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
              <span className="text-[10px] font-black text-gray-500 dark:text-slate-400 uppercase tracking-widest">Safety Score</span>
           </div>
           <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span className="text-[10px] font-black text-gray-500 dark:text-slate-400 uppercase tracking-widest">Pedestrian density</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
