
import React, { useMemo, useState } from 'react';
import { Employee, AttendanceRecord, DepartmentStats } from '../types';
import { Users, UserCheck, UserX, Zap, Building2, MapPin, Activity, Clock, ArrowRight, X, User, Sun, Moon, Layers, TrendingDown, Timer } from 'lucide-react';
import CreativeClock from './CreativeClock';

interface ManpowerDashboardProps {
  employees: Employee[];
  records: AttendanceRecord[];
  departments: DepartmentStats[];
  lines: DepartmentStats[];
}

const ManpowerDashboard: React.FC<ManpowerDashboardProps> = ({ employees, records, departments, lines }) => {
  const [viewLine, setViewLine] = useState<string | null>(null);
  const [activeShiftFilter, setActiveShiftFilter] = useState<'All' | 'A' | 'B'>('All');
  
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  const nowMinutes = today.getHours() * 60 + today.getMinutes();

  const stats = useMemo(() => {
    const todayRecords = records.filter(r => {
      const isToday = r.date === todayStr;
      const isLateShiftB = r.shift === 'B' && r.date === yesterdayStr && nowMinutes < 600;
      
      if (activeShiftFilter === 'All') return isToday || isLateShiftB;
      if (activeShiftFilter === 'A') return isToday && r.shift === 'A';
      if (activeShiftFilter === 'B') {
        return nowMinutes < 600 ? isLateShiftB : (isToday && r.shift === 'B');
      }
      return false;
    });

    const activeEmployees = employees.filter(e => e.employmentStatus === 'Active');
    const resignedEmployees = employees.filter(e => e.employmentStatus === 'Resigned');
    const totalDatabase = employees.length;

    const totalManpower = activeEmployees.length;
    const presentCount = todayRecords.filter(r => r.status === 'Present').length;
    const absentCount = totalManpower - presentCount;
    const attendanceRate = totalManpower > 0 ? (presentCount / totalManpower) * 100 : 0;
    
    const globalAttrition = totalDatabase > 0 ? (resignedEmployees.length / totalDatabase) * 100 : 0;

    const deptStats = departments.map(dept => {
      const employeesInDept = activeEmployees.filter(e => e.department === dept.name);
      const presentInDept = todayRecords.filter(r => 
        employeesInDept.some(e => e.empId === r.empId) && r.status === 'Present'
      ).length;
      return {
        ...dept,
        currentPresent: presentInDept,
        totalInDept: employeesInDept.length,
        rate: employeesInDept.length > 0 ? (presentInDept / employeesInDept.length) * 100 : 0
      };
    });

    const lineStats = lines.map(line => {
      const employeesInLine = activeEmployees.filter(e => e.line === line.name);
      const presentInLine = todayRecords.filter(r => 
        employeesInLine.some(e => e.empId === r.empId) && r.status === 'Present'
      ).length;
      return {
        ...line,
        currentPresent: presentInLine,
        totalInLine: employeesInLine.length,
        rate: employeesInLine.length > 0 ? (presentInLine / employeesInLine.length) * 100 : 0
      };
    });

    return {
      total: totalManpower,
      present: presentCount,
      absent: absentCount,
      rate: attendanceRate.toFixed(1),
      attrition: globalAttrition.toFixed(1),
      depts: deptStats,
      lines: lineStats
    };
  }, [employees, records, todayStr, yesterdayStr, nowMinutes, departments, lines, activeShiftFilter]);

  const linePresenceDetails = useMemo(() => {
    if (!viewLine) return [];
    
    return records.filter(r => {
      if (r.line !== viewLine || r.status !== 'Present') return false;
      const isToday = r.date === todayStr;
      const isLateShiftB = r.shift === 'B' && r.date === yesterdayStr && nowMinutes < 600;

      if (activeShiftFilter === 'All') return isToday || isLateShiftB;
      if (activeShiftFilter === 'A') return isToday && r.shift === 'A';
      if (activeShiftFilter === 'B') {
        return nowMinutes < 600 ? isLateShiftB : (isToday && r.shift === 'B');
      }
      return false;
    }).sort((a, b) => b.inTime.localeCompare(a.inTime));
  }, [viewLine, records, todayStr, yesterdayStr, nowMinutes, activeShiftFilter]);

  return (
    <div className="min-h-screen w-full p-3 sm:p-4 md:p-6 pb-24 overflow-y-auto">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Line Details Modal */}
        {viewLine && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-md" onClick={() => setViewLine(null)}></div>
            <div className="bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl w-full max-w-4xl overflow-hidden relative z-10 animate-in zoom-in-95 duration-200 border border-white flex flex-col max-h-[90vh]">
              <div className="p-6 sm:p-8 bg-slate-900 text-white flex justify-between items-center relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
                <div className="flex items-center gap-4 sm:gap-5">
                  <div className="p-3 sm:p-4 bg-emerald-500 rounded-xl sm:rounded-2xl shadow-lg flex-shrink-0">
                    <MapPin className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="text-xl sm:text-2xl font-black tracking-tight truncate uppercase">{viewLine}</h3>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-1">
                       <span className="px-2 py-0.5 rounded-full text-[8px] sm:text-[10px] font-black uppercase tracking-widest bg-slate-700 text-slate-300">
                         {activeShiftFilter === 'All' ? 'Combined' : `Shift ${activeShiftFilter}`}
                       </span>
                       <p className="text-[8px] sm:text-[10px] text-emerald-400 font-black uppercase whitespace-nowrap">
                         Presence: {linePresenceDetails.length}
                       </p>
                    </div>
                  </div>
                </div>
                <button onClick={() => setViewLine(null)} className="p-2 sm:p-3 hover:bg-white/10 rounded-xl transition-all">
                  <X className="w-6 h-6 sm:w-8 sm:h-8" />
                </button>
              </div>
              
              <div className="flex-1 overflow-auto bg-slate-50/30">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-white border-b border-slate-100 shadow-sm z-20">
                    <tr className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest">
                      <th className="p-4 sm:p-5">Name / ID</th>
                      <th className="p-4 sm:p-5 hidden sm:table-cell">Dept</th>
                      <th className="p-4 sm:p-5 text-center">Shift</th>
                      <th className="p-4 sm:p-5 text-center">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {linePresenceDetails.length > 0 ? linePresenceDetails.map((r, idx) => (
                      <tr key={idx} className="hover:bg-white transition-all">
                        <td className="p-4 sm:p-5">
                           <div className="flex items-center gap-3">
                             <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-400 text-[10px] sm:text-xs flex-shrink-0">
                               {r.name.slice(0, 1).toUpperCase()}
                             </div>
                             <div className="overflow-hidden">
                               <div className="font-black text-slate-800 text-xs sm:text-sm truncate">{r.name}</div>
                               <div className="text-[9px] sm:text-[10px] font-black text-indigo-500 truncate">{r.empId}</div>
                             </div>
                           </div>
                        </td>
                        <td className="p-4 sm:p-5 hidden sm:table-cell">
                           <div className="text-[10px] font-black text-slate-600 truncate">{r.department}</div>
                        </td>
                        <td className="p-4 sm:p-5 text-center">
                           <span className={`px-2 py-0.5 rounded-md text-[8px] sm:text-[10px] font-black ${r.shift === 'A' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'}`}>
                             {r.shift}
                           </span>
                        </td>
                        <td className="p-4 sm:p-5 text-center font-black text-emerald-600 text-xs sm:text-sm">
                           {r.inTime}
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={6} className="p-16 text-center text-slate-400 text-xs uppercase font-black">No Active Personnel</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Top Header Card */}
        <div className="bg-white/90 backdrop-blur-3xl rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-8 shadow-2xl border border-white flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
          <div className="flex items-center gap-4 sm:gap-6 relative z-10 w-full md:w-auto">
            <div className="p-3 sm:p-5 bg-slate-900 rounded-xl sm:rounded-3xl text-white shadow-2xl flex-shrink-0">
              <Zap className="w-6 h-6 sm:w-10 sm:h-10 text-emerald-400 animate-pulse" />
            </div>
            <div className="overflow-hidden">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-emerald-500 rounded-full animate-ping"></div>
                <span className="text-[8px] sm:text-[10px] font-black text-emerald-600 uppercase tracking-widest">Command Hub</span>
              </div>
              <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight truncate">Live Manpower</h1>
            </div>
          </div>

          <div className="flex bg-slate-100/50 backdrop-blur-md p-1 sm:p-2 rounded-xl sm:rounded-[1.5rem] border border-slate-200/50 w-full md:w-auto overflow-x-auto">
            {['All', 'A', 'B'].map((s) => (
              <button
                key={s}
                onClick={() => setActiveShiftFilter(s as any)}
                className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-lg sm:rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  activeShiftFilter === s ? 'bg-white text-emerald-600 shadow-md' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {s === 'All' ? 'Full' : `Shift ${s}`}
              </button>
            ))}
          </div>
          
          <div className="hidden sm:block">
            <CreativeClock />
          </div>
        </div>

        {/* Counters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            { label: 'Total Staff', val: stats.total, icon: Users, color: 'text-indigo-500', bg: 'bg-white' },
            { label: 'Present', val: stats.present, icon: UserCheck, color: 'text-white', bg: 'bg-emerald-600' },
            { label: 'Unmatched', val: stats.absent, icon: UserX, color: 'text-rose-500', bg: 'bg-white' },
            { label: 'Retention', val: `${stats.attrition}%`, icon: TrendingDown, color: 'text-white', bg: 'bg-slate-900' }
          ].map((card, i) => (
            <div key={i} className={`${card.bg} p-4 sm:p-8 rounded-2xl sm:rounded-[2rem] shadow-xl border border-slate-50 flex flex-col justify-between overflow-hidden relative`}>
              <p className={`text-[9px] sm:text-[10px] font-black uppercase tracking-widest mb-2 ${card.bg === 'bg-white' ? 'text-slate-400' : 'text-white/70'}`}>{card.label}</p>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl sm:text-5xl font-black tracking-tighter ${card.bg === 'bg-white' ? 'text-slate-900' : 'text-white'}`}>{card.val}</span>
                <card.icon className={`w-4 h-4 sm:w-6 sm:h-6 ${card.color}`} />
              </div>
            </div>
          ))}
        </div>

        {/* Split View Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <div className="lg:col-span-4 space-y-6">
            <h2 className="text-lg sm:text-xl font-black text-slate-800 flex items-center gap-3">
              <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-500" /> 
              <span>Departments</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {stats.depts.map(dept => (
                <div key={dept.id} className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-lg group">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] sm:text-[12px] font-black text-slate-900 uppercase truncate">{dept.name}</span>
                    <span className="text-[8px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">S-{activeShiftFilter}</span>
                  </div>
                  <div className="flex items-baseline gap-1.5 mb-3">
                    <span className="text-xl sm:text-2xl font-black text-slate-900">{dept.currentPresent}</span>
                    <span className="text-slate-400 font-bold text-[9px] uppercase">/ {dept.totalInDept}</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${dept.rate}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-lg sm:text-xl font-black text-slate-800 flex items-center gap-3">
              <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-500" /> 
              <span>Production Lines</span>
            </h2>

            <div className="bg-white/95 rounded-2xl sm:rounded-[2.5rem] overflow-hidden border border-white shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[500px]">
                  <thead>
                    <tr className="bg-slate-50 text-[8px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                      <th className="px-6 py-4">Line Name</th>
                      <th className="px-6 py-4 text-center">Active</th>
                      <th className="px-6 py-4">Rate</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {stats.lines.map(line => (
                      <tr key={line.id} className="group hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${line.color}`}></div>
                            <span className="font-black text-slate-800 text-sm sm:text-base">{line.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center font-black text-slate-900 text-lg">{line.currentPresent}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-400 w-8">{line.rate.toFixed(0)}%</span>
                            <div className="h-1.5 w-16 bg-slate-100 rounded-full flex-shrink-0">
                              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${line.rate}%` }}></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={() => setViewLine(line.name)} className="p-2 bg-slate-50 text-slate-400 hover:bg-slate-900 hover:text-white rounded-xl transition-all inline-flex items-center">
                            <ArrowRight className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ManpowerDashboard;
