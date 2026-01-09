import React, { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';

const CreativeClock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Format time parts for a digital clock look
  const hours = time.getHours();
  const minutes = time.getMinutes().toString().padStart(2, '0');
  const seconds = time.getSeconds().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = (hours % 12 || 12).toString().padStart(2, '0');

  // Format date
  const dateOptions: Intl.DateTimeFormatOptions = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  };
  const dateStr = time.toLocaleDateString('en-US', dateOptions);

  return (
    <div className="flex flex-col items-center bg-white/60 border border-white/50 rounded-2xl px-6 py-2 shadow-sm backdrop-blur-md transition-all duration-300 hover:bg-white/80 hover:shadow-md cursor-default">
      {/* Time Section */}
      <div className="flex items-baseline gap-1">
        <span className="text-4xl font-bold text-slate-800 font-mono tracking-tighter">
          {displayHours}:{minutes}
        </span>
        <span className="text-xl font-medium text-slate-500 font-mono w-[30px]">
          {seconds}
        </span>
        <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full ml-1">
          {ampm}
        </span>
      </div>
      
      {/* Divider */}
      <div className="h-px w-3/4 bg-gradient-to-r from-transparent via-slate-300 to-transparent my-1"></div>
      
      {/* Date Section */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
        <Calendar className="w-3 h-3 text-blue-500 mb-0.5" />
        {dateStr}
      </div>
    </div>
  );
};

export default CreativeClock;