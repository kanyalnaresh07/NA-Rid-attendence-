import React, { useMemo, useState } from 'react';
import { AttendanceRecord, DepartmentStats } from '../types';
import { CalendarCheck, Search, Filter, Clock, CheckCircle, Activity, User, Building2, ChevronRight, Zap } from 'lucide-react';
import CreativeClock from './CreativeClock';

interface DailyAttendanceProps {
  records: AttendanceRecord[];
  departments: DepartmentStats[];
}

const DailyAttendance: React.FC<DailyAttendanceProps> = ({ records, departments }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');

  const todayStr = new Date().toISOString().split('T')[0];

  const todayRecords = useMemo(() => {
    return records
      .filter(r => r.date === todayStr)
      .sort((a, b) => {
        // Sort by most recent check-in
        const timeA = a.inTime || '00:00';
        const timeB = b.inTime || '00:00';
        return timeB.localeCompare(timeA);
      });
  }, [records, todayStr]);

  const filteredRecords = useMemo(() => {
    return todayRecords.filter(r => {
      const matchesSearch = 
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        r.empId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept = selectedDept === 'All' || r.department === selectedDept;
      return matchesSearch && matchesDept;
    });
  }, [todayRecords, searchTerm, selectedDept]);

  const stats = useMemo(() => {
    return {
      total: todayRecords.length,
      shiftA: todayRecords.filter(r => r.shift === 'A').length,
      shiftB: todayRecords.filter(r => r.shift === 'B').length,
      latest: todayRecords[0]?.inTime || '--:--'
    };
  }, [todayRecords]);

  return (
    <div className="min-h-screen w-full p-4 md:p-8 pb-24 space-y-8 animate-fade-in-up">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto bg-white/90 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-2xl border border-white flex flex-col lg:flex-row justify-between items-center gap-8 relative overflow-hidden">
        <div className="flex items-center gap-6 relative z-10 w-full lg:w-auto">
          <div className="p-4 bg-blue-600 rounded-[2rem] text-white shadow-2xl shadow-blue-500/20">
            <CalendarCheck className="w-10 h-10" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black text-blue-700 uppercase tracking-[0.3em]">Live Feed</span>
              <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></div>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Daily Attendance Log</h1>
            <p className="text-slate-600 text-sm font-bold uppercase tracking-widest mt-1">Today's Active Personnel</p>
          </div>
        </div>
        
        <CreativeClock />
      </div>

      {/* Stats Summary Area */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total In Today', val: stats.total, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Shift A (Day)', val: stats.shiftA, icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Shift B (Night)', val: stats.shiftB, icon: Activity, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Last Activity', val: stats.latest, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' }
        ].map((s, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl flex items-center gap-5 transition-transform hover:scale-105 duration-300">
            <div className={`p-4 ${s.bg} ${s.color} rounded-2xl`}>
              <s.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{s.label}</p>
              <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{s.val}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Main Table Area */}
      <div className="max-w-7xl mx-auto bg-white/95 backdrop-blur-md rounded-[3rem] shadow-2xl overflow-hidden border border-white">
        {/* Table Controls */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Quick search by Name or ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-100 font-bold text-slate-700 shadow-inner"
            />
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto p-1">
            <Filter className="text-slate-500 w-5 h-5 flex-shrink-0" />
            <div className="flex bg-slate-100 rounded-xl p-1 whitespace-nowrap">
              <button 
                onClick={() => setSelectedDept('All')}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${selectedDept === 'All' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}
              >
                All
              </button>
              {departments.map(d => (
                <button 
                  key={d.id}
                  onClick={() => setSelectedDept(d.name)}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${selectedDept === d.name ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                <th className="p-8">Personnel Info</th>
                <th className="p-8">Assignment</th>
                <th className="p-8 text-center">Duty Log</th>
                <th className="p-8 text-center">Status</th>
                <th className="p-8 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length > 0 ? filteredRecords.map((r, idx) => (
                <tr key={r.id} className="hover:bg-blue-50/30 transition-all duration-300 animate-slide-in-right" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <td className="p-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-lg">
                        {r.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-black text-slate-800 text-lg leading-tight">{r.name}</div>
                        <div className="text-[11px] font-black text-blue-700 uppercase tracking-widest mt-0.5">{r.empId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-8">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-[11px] font-black text-slate-600 uppercase">
                        <Building2 className="w-3.5 h-3.5 text-slate-500" /> {r.department}
                      </div>
                      <div className="text-[10px] font-black text-indigo-600 uppercase tracking-tighter">{r.line}</div>
                    </div>
                  </td>
                  <td className="p-8">
                    <div className="flex items-center justify-center gap-4">
                       <div className="text-center">
                          <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Check In</div>
                          <div className="px-3 py-1 bg-emerald-50 text-emerald-700 font-mono font-black rounded-lg border border-emerald-100">{r.inTime}</div>
                       </div>
                       <ChevronRight className="w-4 h-4 text-slate-300" />
                       <div className="text-center">
                          <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Check Out</div>
                          <div className="px-3 py-1 bg-rose-50 text-rose-700 font-mono font-black rounded-lg border border-rose-100">{r.outTime || '--:--'}</div>
                       </div>
                    </div>
                  </td>
                  <td className="p-8 text-center">
                    <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                      r.shift === 'A' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                    }`}>
                      Shift {r.shift}
                    </span>
                  </td>
                  <td className="p-8 text-right">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-500/20">
                       <CheckCircle className="w-4 h-4" /> Logged
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="p-24 text-center">
                     <div className="flex flex-col items-center gap-4 opacity-40">
                        <User className="w-20 h-20 text-slate-400" />
                        <p className="text-slate-600 font-black uppercase tracking-widest text-sm">No Active Check-ins Found</p>
                     </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-6 bg-slate-900 text-white/70 text-center text-[9px] font-black uppercase tracking-[0.4em]">
           System Operational — High Precision Identity Tracking
        </div>
      </div>
    </div>
  );
};

export default DailyAttendance;