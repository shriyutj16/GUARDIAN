
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import SafetyChat from './components/SafetyChat';
import Contacts from './components/Contacts';
import Settings from './components/Settings';
import RecordingVault from './components/RecordingVault';
import SOSButton from './components/SOSButton';
import Header from './components/Header';
import { EmergencyContact, AppNotification } from './types';

const App: React.FC = () => {
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('guardian_theme');
    if (saved) return saved as 'light' | 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [contacts, setContacts] = useState<EmergencyContact[]>(() => {
    const saved = localStorage.getItem('guardian_contacts');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Emergency Services', phone: '911', relation: 'Official' }
    ];
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('guardian_notifications');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((n: any) => ({ ...n, timestamp: new Date(n.timestamp) }));
    }
    return [
      {
        id: 'welcome',
        title: 'Guardian Armed',
        message: 'Your AI safety companion is active and monitoring your surroundings.',
        type: 'info',
        timestamp: new Date(),
        isRead: false
      }
    ];
  });

  const [safetyStreak, setSafetyStreak] = useState<number>(() => {
    const saved = localStorage.getItem('guardian_streak');
    return saved ? parseInt(saved, 10) : 0;
  });

  useEffect(() => {
    localStorage.setItem('guardian_contacts', JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    localStorage.setItem('guardian_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('guardian_theme', theme);
  }, [theme]);

  const addNotification = useCallback((title: string, message: string, type: AppNotification['type']) => {
    const newNotif: AppNotification = {
      id: Date.now().toString(),
      title,
      message,
      type,
      timestamp: new Date(),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 20));
  }, []);

  const toggleSOS = useCallback((force: boolean = false) => {
    const newState = !isSOSActive;
    setIsSOSActive(newState);
    
    if (newState) {
      addNotification('SOS Triggered', 'Emergency protocols activated. Contacts notified.', 'danger');
      if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
    } else {
      addNotification('SOS Deactivated', 'Emergency mode has been turned off.', 'info');
    }
  }, [isSOSActive, addNotification]);

  const handleCheckIn = useCallback(() => {
    const today = new Date().toDateString();
    const lastCheckIn = localStorage.getItem('guardian_last_checkin');
    
    if (lastCheckIn === today) return;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    let newStreak = 1;
    if (lastCheckIn === yesterday.toDateString()) {
      newStreak = safetyStreak + 1;
    }

    setSafetyStreak(newStreak);
    localStorage.setItem('guardian_streak', newStreak.toString());
    localStorage.setItem('guardian_last_checkin', today);
    
    addNotification('Check-in Successful', `Your safety streak is now ${newStreak} days!`, 'success');
    
    if ("vibrate" in navigator) navigator.vibrate(100);
  }, [safetyStreak, addNotification]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.lang = 'en-US';
      recognition.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
        
        if (transcript.includes('help guardian') || transcript.includes('activate sos')) {
          toggleSOS(true);
        }

        if (transcript.includes('guardian fake my call')) {
          addNotification('Voice Trigger', 'Initiating fake call procedure...', 'info');
          window.dispatchEvent(new CustomEvent('guardian-trigger-fake-call'));
        }
      };
      
      const startListening = () => {
        try { recognition.start(); } catch(e) {}
      };

      startListening();
      recognition.onend = startListening;
      
      return () => {
        recognition.onend = null;
        recognition.stop();
      };
    }
  }, [toggleSOS, addNotification]);

  return (
    <HashRouter>
      <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300 pb-20 pt-16">
        <Header 
          theme={theme} 
          toggleTheme={toggleTheme} 
          safetyStreak={safetyStreak} 
          notifications={notifications} 
          markAllAsRead={markAllAsRead}
          clearNotifications={clearNotifications}
        />
        
        <main className="flex-grow container mx-auto px-4 py-6 max-w-4xl">
          <Routes>
            <Route path="/" element={<Dashboard isSOSActive={isSOSActive} safetyStreak={safetyStreak} onCheckIn={handleCheckIn} />} />
            <Route path="/chat" element={<SafetyChat />} />
            <Route path="/vault" element={<RecordingVault />} />
            <Route path="/contacts" element={<Contacts contacts={contacts} setContacts={setContacts} />} />
            <Route path="/settings" element={<Settings theme={theme} toggleTheme={toggleTheme} safetyStreak={safetyStreak} />} />
          </Routes>
        </main>

        <div className="fixed bottom-24 right-6 z-50 md:bottom-10">
          <SOSButton isActive={isSOSActive} onClick={toggleSOS} />
        </div>

        <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 py-3 px-4 md:px-6 flex justify-between items-center z-40 md:hidden shadow-lg transition-colors duration-300">
          <NavLink to="/" className={({ isActive }) => `flex flex-col items-center transition-colors ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-slate-500'}`}>
            <i className="fas fa-home text-lg"></i>
            <span className="text-[9px] mt-1 font-bold">Home</span>
          </NavLink>
          <NavLink to="/chat" className={({ isActive }) => `flex flex-col items-center transition-colors ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-slate-500'}`}>
            <i className="fas fa-shield-alt text-lg"></i>
            <span className="text-[9px] mt-1 font-bold">AI Guide</span>
          </NavLink>
          <NavLink to="/vault" className={({ isActive }) => `flex flex-col items-center transition-colors ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-slate-500'}`}>
            <i className="fas fa-vault text-lg"></i>
            <span className="text-[9px] mt-1 font-bold">Vault</span>
          </NavLink>
          <NavLink to="/contacts" className={({ isActive }) => `flex flex-col items-center transition-colors ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-slate-500'}`}>
            <i className="fas fa-users text-lg"></i>
            <span className="text-[9px] mt-1 font-bold">People</span>
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => `flex flex-col items-center transition-colors ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-slate-500'}`}>
            <i className="fas fa-user-circle text-lg"></i>
            <span className="text-[9px] mt-1 font-bold">Profile</span>
          </NavLink>
        </nav>
      </div>
    </HashRouter>
  );
};

export default App;
