
import React, { useMemo } from 'react';
import { DepartmentStats } from '../types';
import DepartmentCard from './DepartmentCard';
import CreativeClock from './CreativeClock';
import GlobalMetrics from './GlobalMetrics';
import { LayoutDashboard, ShieldCheck, Sparkles, Activity } from 'lucide-react';

interface AdminDashboardProps {
  username: string;
  data: DepartmentStats[];
  onDepartmentClick: (deptName: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ username, data, onDepartmentClick }) => {
  const summary = useMemo(() => {
    const present = data.reduce((acc, curr) => acc + curr.totalPresent, 0);
    const absent = data.reduce((acc, curr) => acc + curr.totalAbsent, 0);
    const manpower = data.reduce((acc, curr) => acc + curr.totalManpower, 0);
    const rate = manpower > 0 ? (present / manpower) * 100 : 0;
    
    return {
      present,
      absent,
      rate: Math.round(rate)
    };
  }, [data]);

  return (
    <div className="min-h-screen w-full p-4 md:p-6 overflow-y-auto pb-24">
      <div className="max-w-7xl mx-auto space-y-5">
        
        {/* Superior Header */}
        <div className="bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row justify-between items-center gap-5 relative overflow-hidden border border-white/10">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-transparent opacity-50"></div>
          
          <div className="flex items-center gap-5 relative z-10 w-full lg:w-auto">
            <div className="p-3.5 bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-500/30">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-3 h-3 text-blue-400" />
                <span className="text-[9px] font-black text-blue-400 uppercase tracking-[0.3em]">kanyal V.0.1</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tighter leading-none">Admin Center</h1>
              <p className="text-slate-400 text-xs font-medium mt-1.5 flex items-center gap-2">
                User: <span className="text-white font-black">{username}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </p>
            </div>
          </div>
          
          <div className="relative z-10">
            <CreativeClock />
          </div>
        </div>

        {/* Predictive Metrics */}
        <GlobalMetrics 
          totalPresent={summary.present}
          totalAbsent={summary.absent}
          totalOT="12.5"
          efficiency={summary.rate}
        />

        {/* Section Title */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-500" />
            <h2 className="text-lg font-black text-slate-800 tracking-tight uppercase">Operational Units</h2>
          </div>
          <div className="h-[1px] flex-1 bg-slate-100 mx-5"></div>
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{data.length} Units Online</span>
        </div>

        {/* Department Grid - Compact Gaps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {data.map((dept, idx) => (
            <DepartmentCard 
              key={dept.id} 
              data={dept} 
              index={idx}
              onClick={() => onDepartmentClick(dept.name)}
            />
          ))}
        </div>

        <div className="pt-6 flex justify-center">
           <div className="inline-flex items-center gap-3 text-slate-300 font-black text-[9px] uppercase tracking-[0.5em] border-t border-slate-100 pt-6 w-full justify-center">
              System Integrity Secure — Protocol Verified
           </div>
        </div>
      </div>
    </div>
  );
};

// Fixed: Added missing default export
export default AdminDashboard;
