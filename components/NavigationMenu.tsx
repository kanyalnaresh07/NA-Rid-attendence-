
import React from 'react';
import { Home, Settings, Info, LogOut, Users, ShieldCheck, ClipboardCheck, User, Zap, Radio, X, CalendarCheck, SearchCode, MessageSquareQuote, CalendarDays, BellRing } from 'lucide-react';
import { RoleType } from '../types';

interface NavigationMenuProps {
  onNavigate: (view: string) => void;
  currentView: string;
  onLogout: () => void;
  role: RoleType;
  username: string;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const NavigationMenu: React.FC<NavigationMenuProps> = ({ onNavigate, currentView, onLogout, role, username, isOpen, setIsOpen }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Admin Center', icon: Home, category: 'Main' },
    { id: 'manpower_dashboard', label: 'Live Presence', icon: Zap, isLive: true, category: 'Main' },
    { id: 'announcements', label: 'Announcements', icon: BellRing, category: 'Main' },
    { id: 'attendance_check', label: 'Attendance Check', icon: SearchCode, category: 'Duty' },
    { id: 'scanner_view', label: 'Scanner Active', icon: Radio, isLive: true, category: 'Duty' },
    { id: 'daily_attendance', label: 'Arrival Feed', icon: CalendarCheck, isLive: true, category: 'Duty' },
    { id: 'leave_management', label: 'Leave Control', icon: CalendarDays, category: 'Duty' },
    { id: 'personal_dashboard', label: 'My Terminal', icon: User, category: 'Main' },
    { id: 'manpower', label: 'Manpower Database', icon: Users, category: 'Admin' },
    { id: 'attendance', label: 'Master Reports', icon: ClipboardCheck, category: 'Admin' },
    { id: 'settings', label: 'Configuration', icon: Settings, category: 'System' },
    { id: 'about', label: 'System Core', icon: Info, category: 'System' },
    { id: 'contact', label: 'Support / Helpline', icon: MessageSquareQuote, category: 'System' },
  ];

  const visibleItems = menuItems.filter(item => {
    if (role === 'User') return ['scanner_view', 'leave_management', 'announcements', 'contact', 'attendance_check'].includes(item.id);
    if (role === 'Guest') return ['announcements', 'contact', 'attendance_check'].includes(item.id);
    return item.id !== 'personal_dashboard';
  });

  const categories = ['Main', 'Duty', 'Admin', 'System'];

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[55] lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`fixed top-0 left-0 h-full w-72 bg-white border-r border-slate-200 z-[60] flex flex-col shadow-2xl transition-all duration-500 cubic-bezier(0.16, 1, 0.3, 1) ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-xl group-hover:bg-blue-600 transition-all duration-300">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-sm font-black text-slate-900 tracking-tighter leading-tight">
                  NA-RID(ATDC) <br />
                  <span className="text-blue-600 text-[10px]">Attendance Terminal</span>
                </h1>
                <span className="text-[7px] font-black text-slate-400 uppercase tracking-[0.3em] block mt-1">ATDC System</span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-slate-900">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-lg mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-lg">
                {username.slice(0, 1).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-black text-white truncate">{username}</p>
                <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">{role} ACCESS</p>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-6 overflow-y-auto pb-8">
          {categories.map((category) => {
            const items = visibleItems.filter(i => i.category === category);
            if (items.length === 0) return null;
            return (
              <div key={category}>
                <p className="px-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2">{category}</p>
                <div className="space-y-1">
                  {items.map((item) => {
                    const isActive = currentView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => onNavigate(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                          isActive ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        <span className={`text-xs font-bold uppercase tracking-wide ${isActive ? 'font-black' : ''}`}>{item.label}</span>
                        {'isLive' in item && item.isLive && (
                          <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse ml-auto"></span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="p-6 bg-slate-50 border-t border-slate-100">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-4 rounded-xl bg-white text-rose-600 hover:bg-rose-600 hover:text-white transition-all font-black text-[10px] uppercase tracking-widest shadow-sm border border-slate-200"
          >
            <LogOut className="w-5 h-5" />
            <span>End Session</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default NavigationMenu;
