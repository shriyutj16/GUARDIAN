
import React, { useState, useEffect, useRef } from 'react';
import { getAllRecordings, deleteRecording } from '../services/vaultService';
import { AudioRecording } from '../types';

const RecordingVault: React.FC = () => {
  const [recordings, setRecordings] = useState<AudioRecording[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlMap = useRef<Map<string, string>>(new Map());

  const loadRecordings = async () => {
    setIsLoading(true);
    try {
      const data = await getAllRecordings();
      
      // Revoke old URLs to prevent memory leaks
      urlMap.current.forEach(url => URL.revokeObjectURL(url));
      urlMap.current.clear();

      // Create new fresh URLs
      const recordingsWithUrls = data.map(rec => {
        const url = URL.createObjectURL(rec.blob);
        urlMap.current.set(rec.id, url);
        return { ...rec, url };
      });

      setRecordings(recordingsWithUrls);
    } catch (err) {
      console.error("Vault Load Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRecordings();
    return () => {
      urlMap.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation(); // Stop parent play event

    if (!window.confirm("Delete this security recording forever?")) return;

    try {
      if (playingId === id) {
        audioRef.current?.pause();
        setPlayingId(null);
      }
      
      await deleteRecording(id);
      // Wait for DB to be 100% clear before reloading
      await loadRecordings();
    } catch (err) {
      console.error("Vault Delete Error:", err);
      alert("Could not delete from device storage.");
    }
  };

  const handleDownload = (e: React.MouseEvent, recording: AudioRecording) => {
    e.preventDefault();
    e.stopPropagation(); // Stop parent play event
    
    try {
      // Create a temporary link for MP3 export
      const link = document.createElement('a');
      link.href = recording.url;
      const dateStr = recording.timestamp.toISOString().split('T')[0];
      const timeStr = recording.timestamp.toTimeString().split(' ')[0].replace(/:/g, '-');
      
      link.download = `Guardian_Evidence_${dateStr}_${timeStr}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Vault Download Error:", err);
    }
  };

  const togglePlay = (recording: AudioRecording) => {
    if (!audioRef.current) return;

    if (playingId === recording.id) {
      audioRef.current.pause();
      setPlayingId(null);
    } else {
      audioRef.current.src = recording.url;
      audioRef.current.play().catch(console.error);
      setPlayingId(recording.id);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-pulse">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Opening Secure Vault...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      <div className="flex justify-between items-end mb-2">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Security Vault</h2>
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1 flex items-center gap-2">
            <i className="fas fa-shield-halved text-indigo-500"></i>
            Encrypted Device Evidence
          </p>
        </div>
        <div className="text-right">
          <div className="bg-indigo-50 dark:bg-slate-800 px-3 py-1 rounded-lg border border-indigo-100 dark:border-slate-700">
             <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase">{recordings.length} Records</span>
          </div>
        </div>
      </div>

      <audio ref={audioRef} onEnded={() => setPlayingId(null)} className="hidden" />

      {recordings.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border-2 border-dashed border-gray-100 dark:border-slate-800 p-16 text-center">
          <div className="w-16 h-16 bg-gray-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6 text-gray-300 dark:text-slate-700">
            <i className="fas fa-box-archive text-2xl"></i>
          </div>
          <h3 className="text-lg font-black text-gray-800 dark:text-slate-200 mb-2">Vault Empty</h3>
          <p className="text-xs text-gray-500 dark:text-slate-500 max-w-xs mx-auto leading-relaxed font-bold uppercase tracking-tighter">
            Recordings from your "Secret Record" sessions will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recordings.map((rec) => (
            <div 
              key={rec.id} 
              onClick={() => togglePlay(rec)}
              className={`group bg-white dark:bg-slate-900 p-5 rounded-3xl border transition-all duration-300 flex flex-col gap-4 cursor-pointer relative ${
                playingId === rec.id 
                  ? 'border-indigo-500 shadow-indigo-100 dark:shadow-none ring-2 ring-indigo-500/20' 
                  : 'border-gray-100 dark:border-slate-800 hover:shadow-lg'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg ${
                    playingId === rec.id ? 'bg-indigo-600 text-white animate-pulse' : 'bg-gray-100 dark:bg-slate-800 text-gray-400'
                  }`}>
                    <i className={`fas ${playingId === rec.id ? 'fa-volume-high' : 'fa-microphone-lines'}`}></i>
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-tight">
                      {rec.timestamp.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest">
                      {rec.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                
                {/* Fixed Control Buttons */}
                <div className="flex gap-2 relative z-20">
                   <button 
                    onClick={(e) => handleDownload(e, rec)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-all active:scale-90"
                    title="Download MP3"
                   >
                     <i className="fas fa-download text-sm"></i>
                   </button>
                   <button 
                    onClick={(e) => handleDelete(e, rec.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-800 transition-all active:scale-90"
                    title="Delete Permanently"
                   >
                     <i className="fas fa-trash-alt text-sm"></i>
                   </button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  playingId === rec.id ? 'bg-indigo-100 text-indigo-600' : 'bg-indigo-600 text-white'
                }`}>
                  <i className={`fas ${playingId === rec.id ? 'fa-pause' : 'fa-play'} text-[8px]`}></i>
                </div>
                <div className="flex-grow">
                   <div className="flex justify-between mb-1">
                      <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">PCM Evidence</span>
                      <span className="text-[9px] font-black text-gray-400">{formatDuration(rec.duration)}</span>
                   </div>
                   <div className="h-1 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 transition-all duration-300"
                        style={{ width: playingId === rec.id ? '100%' : '0%' }}
                      ></div>
                   </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-slate-900 text-white p-6 rounded-[2rem] border border-slate-800">
         <div className="flex gap-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0">
               <i className="fas fa-info-circle"></i>
            </div>
            <div>
               <h4 className="font-black text-xs uppercase tracking-widest mb-1">Local Storage Notice</h4>
               <p className="text-[11px] text-slate-400 leading-relaxed font-bold uppercase tracking-tighter">
                 Recordings are stored in your browser's local memory (IndexedDB). They are not uploaded to our servers. To keep them permanently, download them as MP3 files to your phone's storage.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default RecordingVault;
