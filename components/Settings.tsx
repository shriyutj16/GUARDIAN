
import React from 'react';

interface SettingsProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  safetyStreak: number;
}

const Settings: React.FC<SettingsProps> = ({ theme, toggleTheme, safetyStreak }) => {
  const user = {
    name: "Jane Doe",
    email: "jane.doe@example.com",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
    joinDate: "Member since June 2024"
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end mb-2">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white transition-colors duration-300 tracking-tight">Profile & Security</h2>
        <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Account ID: #88219</span>
      </div>

      {/* User Profile Card */}
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform duration-700">
          <i className="fas fa-user-shield text-9xl"></i>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
          <div className="relative">
            <img 
              src={user.avatar} 
              className="w-24 h-24 rounded-2xl object-cover border-4 border-white/20 shadow-2xl"
              alt="Profile" 
            />
            <div className="absolute -bottom-2 -right-2 bg-green-500 w-8 h-8 rounded-full border-4 border-indigo-700 flex items-center justify-center">
              <i className="fas fa-check text-[10px]"></i>
            </div>
          </div>
          
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-black tracking-tight mb-1">{user.name}</h3>
            <p className="text-indigo-100/80 text-sm font-medium mb-3">{user.email}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              <span className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-white/10">
                Verified
              </span>
              <span className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-white/10">
                Premium Safe
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/10">
          <div className="text-center">
            <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-1">Safety Streak</p>
            <p className="text-xl font-black">{safetyStreak}</p>
          </div>
          <div className="text-center border-x border-white/10 px-4">
            <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-1">Trust Score</p>
            <p className="text-xl font-black">9.8</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-1">Alerts sent</p>
            <p className="text-xl font-black">02</p>
          </div>
        </div>
      </div>
      
      {/* Settings Sections */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 divide-y divide-gray-50 dark:divide-slate-800 transition-colors duration-300 overflow-hidden">
        {/* Dark Mode Setting */}
        <div className="p-5 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center transition-colors duration-300">
              <i className={`fas ${theme === 'dark' ? 'fa-moon' : 'fa-sun'} text-xl`}></i>
            </div>
            <div>
              <h3 className="font-black text-gray-800 dark:text-slate-100 transition-colors duration-300">Dark Interface</h3>
              <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest">System Appearance</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={theme === 'dark'} onChange={toggleTheme} className="sr-only peer" />
            <div className="w-12 h-7 bg-gray-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-checked:after:border-slate-800 after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 dark:peer-checked:bg-indigo-500"></div>
          </label>
        </div>

        <div className="p-5 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center transition-colors duration-300">
              <i className="fas fa-microphone text-xl"></i>
            </div>
            <div>
              <h3 className="font-black text-gray-800 dark:text-slate-100 transition-colors duration-300">Voice Trigger</h3>
              <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest">"Help Guardian" Command</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" defaultChecked className="sr-only peer" />
            <div className="w-12 h-7 bg-gray-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 dark:peer-checked:bg-indigo-500"></div>
          </label>
        </div>

        <div className="p-5 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center transition-colors duration-300">
              <i className="fas fa-location-arrow text-xl"></i>
            </div>
            <div>
              <h3 className="font-black text-gray-800 dark:text-slate-100 transition-colors duration-300">Active Sentinel</h3>
              <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest">Real-time Location Share</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" defaultChecked className="sr-only peer" />
            <div className="w-12 h-7 bg-gray-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 dark:peer-checked:bg-indigo-500"></div>
          </label>
        </div>

        <div className="p-5 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-pink-50 dark:bg-pink-900/20 text-pink-600 dark:text-pink-400 rounded-2xl flex items-center justify-center transition-colors duration-300">
              <i className="fas fa-volume-up text-xl"></i>
            </div>
            <div>
              <h3 className="font-black text-gray-800 dark:text-slate-100 transition-colors duration-300">Intruder Alarm</h3>
              <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest">Loud Emergency Siren</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" />
            <div className="w-12 h-7 bg-gray-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 dark:peer-checked:bg-indigo-500"></div>
          </label>
        </div>
      </div>

      {/* Account & Support Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 p-5 transition-colors duration-300">
        <h3 className="font-black text-[10px] text-gray-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4 ml-1">Support & Privacy</h3>
        <div className="space-y-2">
          {[
            { label: 'Security Protocols', icon: 'fa-shield-check' },
            { label: 'Network Permission', icon: 'fa-network-wired' },
            { label: 'Help & FAQ', icon: 'fa-question-circle' },
            { label: 'Data Privacy Policy', icon: 'fa-file-shield' },
            { label: 'Deactivate Account', icon: 'fa-user-slash', color: 'text-red-500' }
          ].map(item => (
            <button key={item.label} className={`w-full text-left py-4 px-4 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-2xl text-sm flex justify-between items-center transition-all group ${item.color || 'text-gray-700 dark:text-slate-200'}`}>
              <div className="flex items-center gap-3">
                <i className={`fas ${item.icon} w-5 text-indigo-500 dark:text-indigo-400 group-hover:scale-110 transition-transform`}></i>
                <span className="font-bold">{item.label}</span>
              </div>
              <i className="fas fa-chevron-right text-[10px] text-gray-300 group-hover:translate-x-1 transition-transform"></i>
            </button>
          ))}
        </div>
      </div>

      <div className="text-center space-y-2 pb-8">
        <p className="text-[10px] text-gray-400 dark:text-slate-600 font-black uppercase tracking-[0.3em]">
          GuardianSafe AI Core v2.4.0
        </p>
        <p className="text-[9px] text-gray-300 dark:text-slate-700 font-bold italic">
          Last security patch: Today 04:20 AM
        </p>
      </div>
    </div>
  );
};

export default Settings;
