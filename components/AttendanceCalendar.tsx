
import React from 'react';
import { Calendar as CalendarIcon, ChevronLeft, CheckCircle2 } from 'lucide-react';
import CreativeClock from './CreativeClock';

interface AttendanceCalendarProps {
  lineName: string;
  onDateClick?: (date: number) => void;
  todayStatus?: 'neutral' | 'success' | 'error'; // Control color of current date
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ 
  lineName, 
  onDateClick,
  todayStatus = 'neutral' 
}) => {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonthIndex = today.getMonth(); // 0-11
  const currentDate = today.getDate();

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const getDaysInMonth = (monthIndex: number, year: number) => {
    return new Date(year, monthIndex + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (monthIndex: number, year: number) => {
    return new Date(year, monthIndex, 1).getDay(); // 0 = Sunday
  };

  const getStatusClasses = (isToday: boolean) => {
    if (!isToday) return '';
    
    switch (todayStatus) {
      case 'success':
        return 'bg-green-600 shadow-green-500/50';
      case 'error':
        return 'bg-red-600 shadow-red-500/50';
      default:
        return 'bg-blue-600 shadow-blue-500/50';
    }
  };

  const renderCalendarMonth = (monthIndex: number) => {
    const daysInMonth = getDaysInMonth(monthIndex, currentYear);
    const firstDay = getFirstDayOfMonth(monthIndex, currentYear);
    const isCurrentMonth = monthIndex === currentMonthIndex;
    
    const days = [];
    
    // Empty slots for days before the 1st
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-8"></div>);
    }

    // Actual days
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = isCurrentMonth && d === currentDate;
      
      days.push(
        <div 
          key={d} 
          onClick={() => isToday && onDateClick ? onDateClick(d) : null}
          className={`h-8 w-8 flex items-center justify-center text-xs rounded-full transition-all relative
            ${isToday ? `text-white font-bold shadow-lg scale-110 z-10 cursor-pointer ${getStatusClasses(true)}` : 'text-slate-600 cursor-default'}
            ${!isToday && isCurrentMonth ? 'bg-blue-50 font-semibold' : ''}
            ${!isToday ? 'hover:bg-slate-100' : ''}
          `}
          title={isToday ? "Click to Scan Attendance" : `Day ${d}`}
        >
          {d}
        </div>
      );
    }

    return (
      <div 
        key={monthIndex} 
        className={`bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-sm border transition-all duration-300
          ${isCurrentMonth ? 'border-blue-500 ring-2 ring-blue-200 transform scale-105 shadow-xl z-10' : 'border-white/20 opacity-90 hover:opacity-100'}
        `}
      >
        <div className={`text-center font-bold mb-3 ${isCurrentMonth ? 'text-blue-700 text-lg' : 'text-slate-500'}`}>
          {months[monthIndex]}
        </div>
        
        {/* Days Header */}
        <div className="grid grid-cols-7 gap-1 mb-2 text-center">
          {['S','M','T','W','T','F','S'].map((day, i) => (
            <span key={i} className="text-[10px] font-bold text-slate-400 uppercase">{day}</span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1 justify-items-center">
          {days}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      {/* Header - Only show if not embedded in Scanner (checked via parent context usually, but here we can just render the grid if props suggest) 
          Actually, we will reuse this component. We'll leave the header here.
      */}
      <div className="max-w-7xl mx-auto mb-8 bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-xl flex flex-col lg:flex-row justify-between items-center gap-6 border border-white/20">
        <div className="flex items-center gap-5">
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-4 rounded-2xl text-white shadow-lg shadow-emerald-500/30">
            <CalendarIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
              Attendance Calendar
            </h1>
            <p className="text-slate-500 font-medium mt-1">
              Updating for: <span className="text-emerald-600 font-bold">{lineName}</span> | Year: {currentYear}
            </p>
          </div>
        </div>
        <CreativeClock />
      </div>

      {/* 12 Month Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {months.map((_, index) => renderCalendarMonth(index))}
      </div>
    </div>
  );
};

export default AttendanceCalendar;
