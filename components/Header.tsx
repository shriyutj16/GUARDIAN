
import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { AppNotification } from '../types';

interface HeaderProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  safetyStreak: number;
  notifications: AppNotification[];
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  theme, 
  toggleTheme, 
  safetyStreak, 
  notifications, 
  markAllAsRead,
  clearNotifications 
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const user = {
    name: "Jane Doe",
    email: "jane.doe@example.com",
    status: "Verified",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150"
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = () => {
    if (confirm("Are you sure you want to sign out? Your location sharing will be disabled.")) {
      setIsMenuOpen(false);
      alert("Simulated: User signed out safely.");
    }
  };

  const getNotifIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'success': return <i className="fas fa-check-circle text-emerald-500"></i>;
      case 'warning': return <i className="fas fa-exclamation-circle text-orange-500"></i>;
      case 'danger': return <i className="fas fa-radiation text-red-500"></i>;
      default: return <i className="fas fa-info-circle text-indigo-500"></i>;
    }
  };

  return (
    <header className="bg-white/90 dark:bg-slate-900/90 border-b border-gray-100 dark:border-slate-800 fixed top-0 left-0 right-0 z-[60] shadow-sm backdrop-blur-md transition-colors duration-300">
      <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 md:gap-3 group transition-transform active:scale-95">
          <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-600 rounded-lg md:rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 group-hover:bg-indigo-700 transition-colors">
            <i className="fas fa-shield-heart text-lg md:text-xl"></i>
          </div>
          <span className="text-base md:text-xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent tracking-tight">
            GuardianSafe<span className="hidden xs:inline"> AI</span>
          </span>
        </Link>
        
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {[
            { path: '/', label: 'Dashboard' },
            { path: '/chat', label: 'Safety Companion' },
            { path: '/vault', label: 'Vault' },
            { path: '/contacts', label: 'Network' }
          ].map(link => (
            <NavLink 
              key={link.path}
              to={link.path} 
              className={({ isActive }) => `text-[10px] font-black uppercase tracking-widest transition-all ${isActive ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 pb-1' : 'text-gray-400 dark:text-slate-500 hover:text-indigo-500 dark:hover:text-indigo-300'}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-4 relative">
          <div className="hidden lg:flex items-center gap-2 bg-orange-50 dark:bg-orange-950/30 px-3 py-1.5 rounded-full border border-orange-100 dark:border-orange-900/30">
            <i className="fas fa-fire text-orange-500 text-sm"></i>
            <span className="text-sm font-black text-orange-600 dark:text-orange-400">{safetyStreak}</span>
          </div>

          <button 
            onClick={toggleTheme}
            className="w-9 h-9 md:w-10 md:h-10 text-gray-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            <i className={`fas ${theme === 'light' ? 'fa-moon' : 'fa-sun'} text-base md:text-lg`}></i>
          </button>

          {/* Notification Button & Dropdown */}
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => { setIsNotifOpen(!isNotifOpen); if(!isNotifOpen) markAllAsRead(); }}
              className={`w-9 h-9 md:w-10 md:h-10 text-gray-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all relative flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 ${isNotifOpen ? 'bg-indigo-50 dark:bg-slate-800 text-indigo-600' : ''}`}
            >
              <i className="fas fa-bell text-base md:text-lg"></i>
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute top-14 right-0 w-[280px] md:w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="p-4 border-b border-gray-50 dark:border-slate-700 flex justify-between items-center">
                  <h3 className="font-black text-[10px] md:text-xs uppercase tracking-widest text-gray-800 dark:text-white">Alert Center</h3>
                  <button 
                    onClick={clearNotifications}
                    className="text-[10px] font-black text-indigo-500 hover:text-indigo-600 uppercase"
                  >
                    Clear All
                  </button>
                </div>
                <div className="max-h-[350px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-10 text-center">
                      <i className="fas fa-bell-slash text-gray-200 dark:text-slate-700 text-3xl mb-3"></i>
                      <p className="text-xs font-bold text-gray-400 dark:text-slate-500 italic">No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className={`p-4 border-b border-gray-50 dark:border-slate-700/50 flex gap-3 hover:bg-gray-50 dark:hover:bg-slate-900/50 transition-colors ${!n.isRead ? 'bg-indigo-50/30 dark:bg-indigo-900/5' : ''}`}>
                        <div className="mt-1 flex-shrink-0">{getNotifIcon(n.type)}</div>
                        <div className="flex-grow">
                          <p className="text-xs font-black text-gray-900 dark:text-white leading-tight mb-0.5">{n.title}</p>
                          <p className="text-[11px] text-gray-500 dark:text-slate-400 font-medium leading-relaxed">{n.message}</p>
                          <p className="text-[9px] text-gray-400 dark:text-slate-600 mt-2 font-black uppercase">{n.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-3 bg-gray-50 dark:bg-slate-900 text-center">
                  <button className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest hover:text-indigo-500 transition">View History</button>
                </div>
              </div>
            )}
          </div>
          
          <div className="h-8 w-[1px] bg-gray-100 dark:bg-slate-800 mx-1 hidden xs:block"></div>

          {/* Profile Avatar & Menu */}
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center gap-3 group focus:outline-none"
            >
              <div className="text-right hidden lg:block">
                <p className="text-sm font-bold text-gray-800 dark:text-slate-200 leading-none group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">{user.name}</p>
                <p className="text-[10px] font-bold text-green-500 uppercase tracking-tighter mt-1">{user.status}</p>
              </div>
              <div className={`relative p-0.5 rounded-full border-2 transition-all ${isMenuOpen ? 'border-indigo-600' : 'border-transparent group-hover:border-indigo-100 dark:group-hover:border-indigo-900/30'}`}>
                <img src={user.avatar} className="w-8 h-8 md:w-9 md:h-9 rounded-full object-cover shadow-sm" alt="Profile" />
              </div>
            </button>

            {isMenuOpen && (
              <div className="absolute top-14 right-0 w-64 md:w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="p-5 bg-indigo-50/50 dark:bg-slate-900/50 border-b border-gray-50 dark:border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <img src={user.avatar} className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-white dark:border-slate-700 shadow-sm" alt="" />
                    <div>
                      <h4 className="font-black text-sm md:text-base text-gray-800 dark:text-white tracking-tight">{user.name}</h4>
                      <p className="text-[10px] md:text-xs text-gray-500 dark:text-slate-400 truncate w-32 md:w-auto">{user.email}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white dark:bg-slate-800 p-2 rounded-xl text-center shadow-sm border border-indigo-50 dark:border-slate-700">
                      <p className="text-[8px] md:text-[10px] font-black text-orange-400 uppercase">Streak</p>
                      <p className="text-xs md:text-sm font-black text-orange-600 dark:text-orange-400">{safetyStreak}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-2 rounded-xl text-center shadow-sm border border-indigo-50 dark:border-slate-700">
                      <p className="text-[8px] md:text-[10px] font-black text-purple-400 uppercase">Trust</p>
                      <p className="text-xs md:text-sm font-black text-purple-600 dark:text-purple-400">High</p>
                    </div>
                  </div>
                </div>

                <div className="p-2">
                  {[
                    { icon: 'fa-user-edit', label: 'Edit Profile', onClick: () => { navigate('/settings'); setIsMenuOpen(false); } },
                    { icon: 'fa-shield-alt', label: 'Privacy Vault' },
                    { icon: 'fa-history', label: 'Safety Logs' }
                  ].map(item => (
                    <button 
                      key={item.label}
                      onClick={item.onClick || (() => setIsMenuOpen(false))}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl transition"
                    >
                      <i className={`fas ${item.icon} w-5`}></i> {item.label}
                    </button>
                  ))}
                  
                  <div className="h-[1px] bg-gray-50 dark:bg-slate-700 my-2 mx-4"></div>
                  
                  <button 
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition"
                  >
                    <i className="fas fa-sign-out-alt w-5"></i> Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
