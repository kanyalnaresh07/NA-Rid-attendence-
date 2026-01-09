
import React from 'react';
import { TrendingUp, Clock, AlertCircle, Zap, Activity } from 'lucide-react';

interface GlobalMetricsProps {
  totalPresent: number;
  totalAbsent: number;
  totalOT: string;
  efficiency: number;
}

const GlobalMetrics: React.FC<GlobalMetricsProps> = ({ totalPresent, totalAbsent, totalOT, efficiency }) => {
  const metrics = [
    { label: 'Live Presence', val: totalPresent, sub: 'Personnel', icon: Zap, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Critical Gaps', val: totalAbsent, sub: 'Needs Action', icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
    { label: 'Accrued OT', val: `${totalOT}h`, sub: 'Active Shift', icon: Clock, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Efficiency', val: `${efficiency}%`, sub: 'Current Performance', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 animate-fade-in-down">
      {metrics.map((m, i) => (
        <div key={i} className="bg-white/90 backdrop-blur-xl p-4 sm:p-5 rounded-2xl border border-white shadow-md hover:shadow-lg transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-slate-50 rounded-bl-[2rem] -mr-4 -mt-4 transition-colors group-hover:bg-slate-100/50"></div>
          <div className="relative z-10 flex flex-col gap-2">
            <div className={`w-8 h-8 ${m.bg} ${m.color} rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}>
              <m.icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{m.label}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tighter leading-none">{m.val}</h3>
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tight">{m.sub}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Fixed: Added missing default export
export default GlobalMetrics;
