
import React, { useState } from 'react';

interface SOSButtonProps {
  isActive: boolean;
  onClick: (force?: boolean) => void;
}

const SOSButton: React.FC<SOSButtonProps> = ({ isActive, onClick }) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleMainClick = () => {
    if (isActive) {
      // Direct deactivation if already active
      onClick();
    } else {
      // Show confirmation for activation
      setShowConfirm(true);
    }
  };

  const confirmSOS = () => {
    setShowConfirm(false);
    onClick(true); // Force activate
  };

  return (
    <>
      <button
        onClick={handleMainClick}
        className={`relative w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center transition-all duration-300 transform active:scale-90 shadow-xl z-50 ${
          isActive 
            ? 'bg-red-600 text-white sos-pulse' 
            : 'bg-white dark:bg-slate-900 text-red-600 border-4 border-red-500 hover:bg-red-50 dark:hover:bg-red-900/10'
        }`}
      >
        <div className="flex flex-col items-center">
          <i className={`fas ${isActive ? 'fa-phone-alt' : 'fa-exclamation-triangle'} text-2xl md:text-3xl mb-1`}></i>
          <span className="text-[10px] md:text-xs font-black uppercase tracking-widest">
            {isActive ? 'STOP' : 'SOS'}
          </span>
        </div>
        
        {isActive && (
          <div className="absolute -top-12 bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-bold shadow-lg whitespace-nowrap animate-bounce">
            HELP DISPATCHED
          </div>
        )}
      </button>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setShowConfirm(false)}></div>
          
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative border-2 border-red-500 dark:border-red-900/50 flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-full flex items-center justify-center mb-6">
              <i className="fas fa-shield-alt text-2xl animate-pulse"></i>
            </div>
            
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Emergency SOS?</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-bold leading-relaxed mb-8">
              This will notify your trusted network and authorities with your exact location.
            </p>
            
            <div className="w-full space-y-3">
              <button 
                onClick={confirmSOS}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-red-200 dark:shadow-red-900/20 active:scale-95 transition-all text-lg uppercase tracking-wider"
              >
                Confirm SOS
              </button>
              
              <button 
                onClick={() => setShowConfirm(false)}
                className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-black py-4 rounded-2xl active:scale-95 transition-all text-sm uppercase tracking-widest"
              >
                Cancel Trigger
              </button>
            </div>
            
            <p className="mt-6 text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">
              Secured by GuardianSafe AI
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default SOSButton;
