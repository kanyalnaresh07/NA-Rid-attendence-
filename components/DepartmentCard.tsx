
import React from 'react';
import { DepartmentStats } from '../types';
import { Users, UserCheck, UserX, Activity, TrendingDown, ArrowUpRight } from 'lucide-react';

interface DepartmentCardProps {
  data: DepartmentStats;
  onClick?: () => void;
  index?: number;
}

const DepartmentCard: React.FC<DepartmentCardProps> = ({ data, onClick, index = 0 }) => {
  const staggerClass = `stagger-${(index % 5) + 1}`;
  
  return (
    <div 
      onClick={onClick}
      className={`group glass-card rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl animate-fade-in-up ${staggerClass} ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className={`${data.color} p-4 text-white flex justify-between items-start relative overflow-hidden h-24`}>
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
        
        <div className="relative z-10">
          <h3 className="text-xl font-black tracking-tight leading-none mb-1">{data.name}</h3>
          <p className="text-white/80 text-[8px] font-black uppercase tracking-widest">Division Unit</p>
        </div>
        
        <div className="relative z-10 p-1.5 bg-white/20 rounded-lg backdrop-blur-md">
          <Activity className="w-4 h-4 text-white" />
        </div>
      </div>
      
      <div className="p-4 space-y-4">
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100">
            <div className="flex items-center text-slate-400 text-[8px] font-black uppercase tracking-widest mb-1">
              <Users className="w-2.5 h-2.5 mr-1 text-indigo-500" /> Total
            </div>
            <div className="text-lg font-black text-slate-800 tracking-tighter">{data.totalManpower}</div>
          </div>
          
          <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100">
             <div className="flex items-center text-slate-400 text-[8px] font-black uppercase tracking-widest mb-1">
              <UserCheck className="w-2.5 h-2.5 mr-1 text-emerald-500" /> Live
            </div>
            <div className="text-lg font-black text-emerald-600 tracking-tighter">{data.totalPresent}</div>
          </div>
        </div>

        {/* Attendance Rate Visual - Compact */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center px-0.5">
            <span className="text-[9px] font-black text-slate-700">Attendance</span>
            <span className="text-[11px] font-black text-blue-600">{data.attendanceRate}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500 rounded-full transition-all duration-700" 
              style={{ width: `${data.attendanceRate}%` }}
            ></div>
          </div>
        </div>

        {/* Bottom Details - Smaller */}
        <div className="pt-3 border-t border-slate-50 grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-rose-50 flex items-center justify-center">
              <UserX className="w-3 h-3 text-rose-500" />
            </div>
            <div>
              <div className="text-[8px] font-black text-slate-400 uppercase">Gap</div>
              <div className="text-[10px] font-black text-rose-600">{data.totalAbsent}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-amber-50 flex items-center justify-center">
              <TrendingDown className="w-3 h-3 text-amber-500" />
            </div>
            <div>
              <div className="text-[8px] font-black text-slate-400 uppercase">Attr.</div>
              <div className="text-[10px] font-black text-amber-600">{data.attritionRate}%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Fixed: Added missing default export
export default DepartmentCard;
