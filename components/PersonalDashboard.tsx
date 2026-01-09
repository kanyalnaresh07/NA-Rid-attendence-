
import React, { useState, useMemo } from 'react';
import { AttendanceRecord, UserSession } from '../types';
import { Calendar as CalendarIcon, Clock, CheckCircle, List, LayoutGrid, Award, Briefcase, MapPin, Star, AlertCircle, HelpCircle, X, Info } from 'lucide-react';
import CreativeClock from './CreativeClock';

interface PersonalDashboardProps {
  session: UserSession;
  records: AttendanceRecord[];
}

const PersonalDashboard: React.FC<PersonalDashboardProps> = ({ session, records }) => {
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [selectedDayDetail, setSelectedDayDetail] = useState<{ date: string; record: AttendanceRecord | null } | null>(null);

  const myRecords = useMemo(() => {
    return records
      .filter(r => r.empId === session.userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [records, session.userId]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const stats = useMemo(() => {
    const presentCount = myRecords.filter(r => r.status === 'Present').length;
    const totalOT = myRecords.reduce((acc, curr) => {
      const [h, m] = curr.otHours.split(':').map(Number);
      return acc + (h + (m / 60));
    }, 0);
    
    const efficiency = Math.min(100, (presentCount / 22) * 100).toFixed(0);
    
    return {
      present: presentCount,
      absent: myRecords.filter(r => r.status === 'Absent').length,
      ot: totalOT.toFixed(1),
      efficiency,
      lastLogin: myRecords[0]?.inTime || 'N/A',
      currentLine: myRecords[0]?.line || 'Not Assigned'
    };
  }, [myRecords]);

  // Fix: Move calendar generation logic to main component body to ensure scope availability of 'days'
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(<div key={`empty-${i}`} className="h-16 sm:h-20 md:h-24 lg:h-28"></div>);
  }
  
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(currentYear, currentMonth, d);
    const dateStr = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
    const dayRecord = myRecords.find(r => r.date === dateStr);
    const isToday = d === today.getDate() && currentMonth === today.getMonth();
    const isPast = dateObj < today;
    const dayOfWeek = dateObj.getDay();
    const isSunday = dayOfWeek === 0;

    let statusClasses = 'bg-white text-slate-300 border-slate-100';
    let statusIcon = null;
    let label = null;
    let currentStatus: 'present' | 'absent' | 'holiday' | 'none' = 'none';

    if (dayRecord?.status === 'Present') {
      statusClasses = 'bg-emerald-500 text-white border-emerald-400 shadow-xl scale-[1.02] z-10';
      statusIcon = <CheckCircle className="w-4 h-4 sm:w-6 sm:h-6 text-white" />;
      label = <span className="text-[7px] sm:text-[9px] lg:text-[10px] font-black">PRESENT</span>;
      currentStatus = 'present';
    } else if (isSunday) {
      statusClasses = 'bg-blue-100 text-blue-700 border-blue-200';
      statusIcon = <div className="text-sm sm:text-xl lg:text-2xl font-black text-blue-500">H</div>;
      label = <span className="text-[7px] sm:text-[9px] font-black uppercase text-blue-400">Off</span>;
      currentStatus = 'holiday';
    } else if (dayRecord?.status === 'Absent' || (isPast && !dayRecord)) {
      statusClasses = 'bg-rose-500 text-white border-rose-400 shadow-lg';
      statusIcon = <AlertCircle className="w-4 h-4 sm:w-6 sm:h-6 text-white" />;
      label = <span className="text-[7px] sm:text-[9px] lg:text-[10px] font-black uppercase">ABSENT</span>;
      currentStatus = 'absent';
    }

    days.push(
      <div 
        key={d} 
        onClick={() => {
          if (currentStatus === 'present' || currentStatus === 'absent') {
            setSelectedDayDetail({ date: dateStr, record: dayRecord || null });
          }
        }}
        className={`h-16 sm:h-20 md:h-24 lg:h-28 border flex flex-col items-center justify-center relative rounded-xl sm:rounded-2xl lg:rounded-3xl transition-all duration-300 group hover:scale-105 cursor-pointer ${statusClasses} ${
          isToday && currentStatus !== 'present' ? 'ring-2 sm:ring-4 ring-blue-500/30' : ''
        }`}
      >
        <span className={`absolute top-1 left-2 sm:top-2 sm:left-3 text-[9px] sm:text-xs font-black ${currentStatus === 'present' || currentStatus === 'absent' ? 'text-white/80' : 'text-slate-400'}`}>
          {d.toString().padStart(2, '0')}
        </span>
        
        <div className="flex flex-col items-center gap-0.5 sm:gap-1">
          {statusIcon}
          <div className="hidden xs:block">{label}</div>
        </div>

        {dayRecord?.otHours && parseFloat(dayRecord.otHours) > 0 && (
          <div className="absolute top-1 right-2 sm:top-2 sm:right-3">
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-amber-400 rounded-full animate-pulse border border-white"></div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full p-4 md:p-10 pb-32 animate-fade-in-up">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Fix: Include Detail Popup in main return */}
        {selectedDayDetail && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setSelectedDayDetail(null)}></div>
            <div className="relative w-full max-w-sm bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-white">
              <div className={`${selectedDayDetail.record ? 'bg-emerald-500' : 'bg-rose-500'} p-6 sm:p-8 text-white text-center`}>
                <div className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-2">
                  {selectedDayDetail.record ? 'Attendance Verified' : 'Missing Scan Alert'}
                </div>
                <h4 className="text-2xl sm:text-3xl font-black">{selectedDayDetail.date}</h4>
                <button onClick={() => setSelectedDayDetail(null)} className="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/50 hover:text-white transition-colors">
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
              
              <div className="p-6 sm:p-8 space-y-4 sm:space-y-6">
                {selectedDayDetail.record ? (
                  <>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                      <div className="bg-slate-50 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-100 text-center">
                        <div className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">In</div>
                        <div className="text-lg sm:text-xl font-black text-emerald-600">{selectedDayDetail.record.inTime || '--:--'}</div>
                      </div>
                      <div className="bg-slate-50 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-100 text-center">
                        <div className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Out</div>
                        <div className="text-lg sm:text-xl font-black text-rose-500">{selectedDayDetail.record.outTime || '--:--'}</div>
                      </div>
                    </div>
                    <div className="bg-indigo-50 p-4 rounded-xl sm:rounded-2xl border border-indigo-100 flex justify-between items-center text-sm">
                      <div>
                        <div className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Shift</div>
                        <div className="font-black text-indigo-700">{selectedDayDetail.record.shift}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">OT</div>
                        <div className="font-black text-indigo-700">{selectedDayDetail.record.otHours}</div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-2 space-y-4">
                    <div className="w-12 h-12 sm:w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto">
                      <Info className="w-6 h-6 sm:w-8 sm:h-8" />
                    </div>
                    <div>
                      <h5 className="text-lg sm:text-xl font-black text-slate-800">No Record</h5>
                      <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1 leading-relaxed">
                        Contact HR if you believe this is an error.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-center mb-6 sm:mb-10 gap-4 sm:gap-6">
          <div className="flex items-center gap-3 sm:gap-4 w-full md:w-auto">
            <div className="p-3 sm:p-4 bg-blue-600 text-white rounded-xl sm:rounded-[1.5rem] shadow-xl shadow-blue-200">
               <CalendarIcon className="w-5 h-5 sm:w-7 sm:h-7" />
            </div>
            <div>
              <h3 className="text-lg sm:text-2xl font-black text-slate-800 tracking-tight">
                {new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(today)}
              </h3>
              <p className="text-[9px] sm:text-xs font-bold text-slate-400 uppercase tracking-[0.1em] sm:tracking-[0.2em]">Attendance Map</p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2 p-1.5 sm:p-2 bg-slate-50 rounded-xl sm:rounded-[2rem] border border-slate-100 w-full md:w-auto">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 rounded-lg sm:rounded-2xl text-white">
              <span className="text-[8px] sm:text-[10px] font-black uppercase">Present</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500 rounded-lg sm:rounded-2xl text-white">
              <span className="text-[8px] sm:text-[10px] font-black uppercase">Absent</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg sm:rounded-2xl border border-blue-100">
              <span className="text-[8px] sm:text-[10px] font-black text-slate-600 uppercase">Holiday</span>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-7 gap-1.5 sm:gap-3 md:gap-4 mb-2 sm:mb-4 text-center">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
            <span key={d} className="text-[8px] sm:text-[11px] font-black text-slate-400 uppercase tracking-tight sm:tracking-[0.3em]">{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-3 md:gap-4">
          {days}
        </div>
      </div>
    </div>
  );
};

export default PersonalDashboard;
