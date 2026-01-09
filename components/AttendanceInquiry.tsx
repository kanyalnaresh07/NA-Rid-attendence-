
import React, { useState, useMemo } from 'react';
import { AttendanceRecord, Employee } from '../types';
import { SearchCode, FileText, Download, User, Calendar, RefreshCw, FileSpreadsheet, ChevronRight, Hash, Clock, Circle, ArrowRight, IdCard } from 'lucide-react';

interface AttendanceInquiryProps {
  employees: Employee[];
  records: AttendanceRecord[];
}

const AttendanceInquiry: React.FC<AttendanceInquiryProps> = ({ employees, records }) => {
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [isGenerated, setIsGenerated] = useState(false);

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Auto-fetch employee details based on the ID entered
  const matchedEmployee = useMemo(() => {
    if (!selectedEmpId) return null;
    return employees.find(e => e.empId.toLowerCase() === selectedEmpId.trim().toLowerCase());
  }, [selectedEmpId, employees]);

  const inquiryRecords = useMemo(() => {
    if (!selectedEmpId || !isGenerated) return [];
    
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    const result = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${selectedYear}-${selectedMonth.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
      const record = records.find(r => r.empId.toLowerCase() === selectedEmpId.trim().toLowerCase() && r.date === dateStr);
      const dateObj = new Date(selectedYear, selectedMonth - 1, d);
      const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(dateObj);
      const isSunday = dayName === 'Sun';
      
      // Status Logic as per database:
      // DP = Present, ABS = Absent, WO = Week Off, WOP = Week Off Present
      let status: 'DP' | 'ABS' | 'WO' | 'WOP' = 'ABS';
      if (record?.status === 'Present') {
        status = isSunday ? 'WOP' : 'DP';
      } else {
        status = isSunday ? 'WO' : 'ABS';
      }

      // Shift Code Logic: Day Shift -> 'D', Night Shift -> 'N'
      let shiftCode = '--';
      if (record?.shift) {
        shiftCode = record.shift === 'A' ? 'D' : 'N';
      } else if (!isSunday) {
        // Default to Day if no record but expected working day for logic purposes
        shiftCode = '--'; 
      }

      let lateMark = "0.00";
      if (record?.inTime) {
        const [h, m] = record.inTime.split(':').map(Number);
        const totalMinutes = h * 60 + m;
        // Shift D (A) starts 09:00 AM, Shift N (B) starts 09:00 PM
        const shiftStartMinutes = record.shift === 'A' ? 540 : 1260; 
        if (totalMinutes > shiftStartMinutes) {
          lateMark = "1.00";
        }
      }

      result.push({
        date: dateStr,
        day: dayName,
        record: record || null,
        status,
        shiftCode,
        lateMark
      });
    }
    return result;
  }, [selectedEmpId, selectedMonth, selectedYear, records, isGenerated]);

  const statsSummary = useMemo(() => {
    const dp = inquiryRecords.filter(r => r.status === 'DP').length;
    const abs = inquiryRecords.filter(r => r.status === 'ABS').length;
    const wo = inquiryRecords.filter(r => r.status === 'WO').length;
    const wop = inquiryRecords.filter(r => r.status === 'WOP').length;
    const totalOT = inquiryRecords.reduce((acc, curr) => {
      if (!curr.record?.otHours) return acc;
      const [h, m] = curr.record.otHours.split(':').map(Number);
      return acc + (h + m / 60);
    }, 0);

    return { dp, abs, wo, wop, ot: totalOT.toFixed(1) };
  }, [inquiryRecords]);

  const handleRefresh = () => {
    if (!selectedEmpId.trim()) return alert("Please enter an Employee ID.");
    if (!matchedEmployee) return alert("Employee ID not found in database.");
    setIsGenerated(true);
  };

  return (
    <div className="min-h-screen w-full p-4 md:p-8 pb-32 animate-fade-in-up">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">
           <span>Operations</span> <ChevronRight className="w-3 h-3" /> <span className="text-blue-600">Personnel Attendance inquiry</span>
        </div>

        {/* Search & Filter Terminal */}
        <div className="bg-white/95 backdrop-blur-md rounded-[3rem] p-8 sm:p-12 shadow-2xl border border-white">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            
            {/* MANUAL ID INPUT */}
            <div className="lg:col-span-3 space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Enter Employee ID : *</label>
              <div className="relative group">
                 <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                 <input 
                   type="text"
                   value={selectedEmpId}
                   onChange={(e) => { setSelectedEmpId(e.target.value); setIsGenerated(false); }}
                   placeholder="e.g. K001"
                   className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-slate-700 outline-none focus:ring-4 focus:ring-blue-50 transition-all uppercase"
                 />
              </div>
            </div>

            {/* AUTO-FETCH NAME DISPLAY */}
            <div className="lg:col-span-3 space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Employee Name :</label>
              <div className="py-4 px-6 bg-slate-900 rounded-2xl border border-slate-800 font-bold text-emerald-400 text-center shadow-inner truncate">
                 {matchedEmployee ? matchedEmployee.name : 'Waiting for ID...'}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reporting Period :</label>
              <div className="flex gap-3">
                <select 
                  value={selectedMonth} 
                  onChange={(e) => { setSelectedMonth(Number(e.target.value)); setIsGenerated(false); }}
                  className="flex-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-slate-700 outline-none focus:ring-4 focus:ring-blue-50 appearance-none cursor-pointer"
                >
                  {months.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
                </select>
                <select 
                  value={selectedYear} 
                  onChange={(e) => { setSelectedYear(Number(e.target.value)); setIsGenerated(false); }}
                  className="w-32 p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-slate-700 outline-none focus:ring-4 focus:ring-blue-50 appearance-none cursor-pointer"
                >
                  <option value={2024}>2024</option>
                  <option value={2025}>2025</option>
                </select>
              </div>
            </div>

            <div className="lg:col-span-2">
              <button 
                onClick={handleRefresh}
                className="w-full flex items-center justify-center gap-3 py-4 bg-blue-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95"
              >
                <RefreshCw className={`w-4 h-4 ${isGenerated ? '' : 'animate-spin-slow'}`} /> Generate
              </button>
            </div>
          </div>
        </div>

        {isGenerated && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-500">
            {/* Legend & Stats */}
            <div className="flex flex-col xl:flex-row gap-6 justify-between items-stretch">
              <div className="flex flex-wrap gap-4">
                {[
                  { label: 'ABSENT (ABS)', val: statsSummary.abs, color: 'text-rose-500', bg: 'bg-rose-500' },
                  { label: 'PRESENT (DP)', val: statsSummary.dp, color: 'text-emerald-500', bg: 'bg-emerald-500' },
                  { label: 'WEEK OFF (WO)', val: statsSummary.wo, color: 'text-amber-500', bg: 'bg-amber-500' },
                  { label: 'W.OFF PRESENT (WOP)', val: statsSummary.wop, color: 'text-indigo-500', bg: 'bg-indigo-500' }
                ].map((s, i) => (
                  <div key={i} className="bg-white border border-slate-100 rounded-3xl px-8 py-6 flex flex-col items-center min-w-[140px] shadow-xl shadow-slate-200/40 border-t-4 border-t-white" style={{borderTopColor: 'inherit'}}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-2 h-2 rounded-full ${s.bg}`}></div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label.split(' ')[0]}</span>
                    </div>
                    <span className={`text-4xl font-black ${s.color} tracking-tighter`}>{s.val}</span>
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 rounded-[2.5rem] p-6 flex flex-col md:flex-row items-center gap-8 shadow-2xl">
                 <div className="text-center md:text-left">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">ACCUMULATED OVERTIME</p>
                    <h4 className="text-4xl font-black text-white tracking-tighter">{statsSummary.ot} <span className="text-sm font-bold text-slate-500">HRS</span></h4>
                 </div>
                 <div className="h-px md:h-12 w-12 md:w-px bg-slate-800"></div>
                 <button className="flex items-center gap-3 px-8 py-4 bg-emerald-600 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl shadow-xl hover:bg-emerald-700 transition-all active:scale-95">
                    <FileText className="w-5 h-5" /> EXPORT PDF DATA
                 </button>
              </div>
            </div>

            {/* Comprehensive Duty Grid */}
            <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1400px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-[9px] font-black uppercase tracking-[0.2em] border-b border-slate-100">
                      <th className="p-6 whitespace-nowrap">Date</th>
                      <th className="p-6 whitespace-nowrap">Day</th>
                      <th className="p-6 whitespace-nowrap text-center">Shift Code</th>
                      <th className="p-6 whitespace-nowrap">Shift IN</th>
                      <th className="p-6 whitespace-nowrap">Shift OUT</th>
                      <th className="p-6 whitespace-nowrap">Actual IN</th>
                      <th className="p-6 whitespace-nowrap">Actual OUT</th>
                      <th className="p-6 text-center whitespace-nowrap">Status</th>
                      <th className="p-6 text-center whitespace-nowrap min-w-[120px]">OT (HRS)</th>
                      <th className="p-6 text-center whitespace-nowrap">Late Mark</th>
                      <th className="p-6 text-center whitespace-nowrap">Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {inquiryRecords.map((row, i) => (
                      <tr key={i} className={`hover:bg-slate-50/50 transition-colors group ${row.status === 'WO' ? 'bg-amber-50/30' : ''}`}>
                        <td className="p-6">
                           <div className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-blue-500 transition-colors"></span>
                              <span className="text-[11px] font-black text-slate-900 font-mono">{row.date}</span>
                           </div>
                        </td>
                        <td className="p-6">
                           <span className={`px-2 py-0.5 rounded text-[10px] font-black ${row.day === 'Sun' ? 'text-rose-500' : 'text-slate-400'}`}>
                              {row.day.toUpperCase()}
                           </span>
                        </td>
                        <td className="p-6 text-center">
                           <span className={`px-4 py-1.5 rounded-xl text-[12px] font-black transition-all ${
                             row.shiftCode === 'D' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 
                             row.shiftCode === 'N' ? 'bg-indigo-900 text-white shadow-lg' : 'text-slate-300'
                           }`}>
                              {row.shiftCode}
                           </span>
                        </td>
                        <td className="p-6 text-[11px] font-bold text-slate-400">{row.record?.shift === 'B' ? '09:00 PM' : '09:00 AM'}</td>
                        <td className="p-6 text-[11px] font-bold text-slate-400">{row.record?.shift === 'B' ? '05:30 AM' : '05:30 PM'}</td>
                        <td className="p-6">
                           <span className={`text-[11px] font-black font-mono ${row.record?.inTime ? 'text-emerald-600' : 'text-slate-200'}`}>
                              {row.record?.inTime || '--:--'}
                           </span>
                        </td>
                        <td className="p-6">
                           <span className={`text-[11px] font-black font-mono ${row.record?.outTime ? 'text-indigo-600' : 'text-slate-200'}`}>
                              {row.record?.outTime || '--:--'}
                           </span>
                        </td>
                        <td className="p-6 text-center">
                           <div className="flex items-center justify-center gap-2">
                              <Circle className={`w-3 h-3 fill-current ${
                                row.status === 'DP' ? 'text-emerald-500' : 
                                row.status === 'WOP' ? 'text-indigo-500' :
                                row.status === 'WO' ? 'text-amber-500' : 'text-rose-500'
                              }`} />
                              <span className="text-[10px] font-black text-slate-800">{row.status}</span>
                           </div>
                        </td>
                        <td className="p-6 text-center font-black text-slate-900 text-sm whitespace-nowrap">
                           {row.record?.otHours || '00:00'}
                        </td>
                        <td className="p-6 text-center">
                           <span className={`px-3 py-1 rounded-lg text-[10px] font-black ${row.lateMark === '1.00' ? 'bg-rose-100 text-rose-600' : 'text-slate-300'}`}>
                              {row.lateMark}
                           </span>
                        </td>
                        <td className="p-6 text-center text-[10px] font-bold text-slate-400">0.00</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceInquiry;
