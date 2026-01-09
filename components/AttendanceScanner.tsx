
import React, { useState, useEffect, useRef } from 'react';
import { ScanBarcode, Search, CheckCircle, Clock, AlertTriangle, Zap, ArrowRight, ToggleLeft, ToggleRight, List, UserCheck, ShieldCheck, Activity } from 'lucide-react';
import { Employee, AttendanceRecord } from '../types';
import { saveAttendanceRecord } from '../firebaseService';

interface AttendanceScannerProps {
  lineName: string;
  employees: Employee[];
  records: AttendanceRecord[];
  onUpdateRecords: (records: AttendanceRecord[]) => void;
}

const AttendanceScanner: React.FC<AttendanceScannerProps> = ({ lineName, employees, records, onUpdateRecords }) => {
  const [scanInput, setScanInput] = useState('');
  const [batchMode, setBatchMode] = useState(true);
  const [feedback, setFeedback] = useState<{
    show: boolean;
    type: 'success' | 'error' | 'warning';
    message: string;
    subMessage?: string;
    employee?: Employee;
    timestamp?: string;
  }>({ show: false, type: 'success', message: '' });
  
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const feedbackTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const focusInput = () => { if (inputRef.current) inputRef.current.focus(); };
    focusInput();
    const interval = setInterval(focusInput, 500);
    return () => clearInterval(interval);
  }, []);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    const scannedId = scanInput.trim();
    const employee = employees.find(emp => emp.empId.toLowerCase() === scannedId.toLowerCase());
    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    if (feedbackTimeoutRef.current) window.clearTimeout(feedbackTimeoutRef.current);
    if (employee) {
      const todayStr = now.toISOString().split('T')[0];
      const existing = records.find(r => r.empId === employee.empId && r.date === todayStr);
      let type: 'success' | 'warning' = 'success';
      let msg = ''; let sub = '';
      if (!existing) {
        await saveAttendanceRecord({ id: Math.random().toString(36).substr(2, 9), date: todayStr, empId: employee.empId, name: employee.name, department: employee.department, line: employee.line, inTime: timeStr, outTime: '', shift: 'A', otHours: '00:00', status: 'Present' });
        msg = 'OK IN'; sub = 'Verified Arrival';
      } else if (!existing.outTime) {
        await saveAttendanceRecord({ ...existing, outTime: timeStr });
        msg = 'OK OUT'; sub = 'Cycle Completed';
      } else {
        type = 'warning'; msg = 'LOGGED'; sub = `Seen at ${existing.outTime}`;
      }
      setFeedback({ show: true, type, message: msg, subMessage: sub, employee, timestamp: timeStr });
      setRecentLogs(prev => [{ id: Date.now(), name: employee.name, type: msg, time: timeStr, status: type }, ...prev].slice(0, 8));
    } else {
      setFeedback({ show: true, type: 'error', message: 'ERROR', subMessage: 'ID Not Recognized', timestamp: timeStr });
    }
    setScanInput('');
    feedbackTimeoutRef.current = window.setTimeout(() => setFeedback(prev => ({ ...prev, show: false })), 1500);
  };

  return (
    <div className="min-h-screen w-full p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
      <div className="bg-slate-950 rounded-[2rem] p-6 lg:p-10 shadow-2xl flex flex-col sm:flex-row justify-between items-center gap-6 border border-white/10 relative overflow-hidden">
        <div className="flex items-center gap-4 relative z-10 text-center sm:text-left">
          <div className="p-4 bg-emerald-500 text-white rounded-2xl shadow-lg">
            <ScanBarcode className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1 justify-center sm:justify-start">
              <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em]">Scanner Active</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tighter truncate">{lineName}</h1>
          </div>
        </div>
        <div className="flex flex-col items-center sm:items-end gap-2 relative z-10 w-full sm:w-auto">
          <button 
            onClick={() => setBatchMode(!batchMode)}
            className={`flex items-center gap-3 px-6 py-3 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest w-full sm:w-auto justify-center ${batchMode ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}
          >
            {batchMode ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
            Auto-Batch
          </button>
          <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-full border border-white/10">
            <Clock className="w-3 h-3 text-emerald-400" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">PRO V1.6</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 flex-1 h-full">
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="bg-white/95 backdrop-blur-3xl rounded-[2.5rem] p-8 sm:p-16 shadow-2xl border border-white relative min-h-[300px] flex items-center justify-center">
            {feedback.show && (
              <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-white/90 rounded-[2.5rem] animate-zoom-in">
                <div className="text-center">
                  <div className={`w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 flex items-center justify-center rounded-2xl ${
                    feedback.type === 'success' ? 'bg-emerald-500' : feedback.type === 'warning' ? 'bg-amber-400' : 'bg-rose-500'
                  } text-white shadow-xl`}>
                    <CheckCircle className="w-10 h-10" />
                  </div>
                  <h3 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter mb-1">{feedback.message}</h3>
                  <p className="text-xs sm:text-lg font-black text-slate-400 uppercase tracking-widest">{feedback.subMessage}</p>
                </div>
              </div>
            )}
            <div className="w-full flex flex-col items-center gap-8">
              <div className="w-full max-w-2xl relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 w-8 h-8 pointer-events-none" />
                <form onSubmit={handleScan} className="w-full">
                  <input 
                    ref={inputRef} type="text" value={scanInput} onChange={(e) => setScanInput(e.target.value)}
                    placeholder="SCAN ID CARD"
                    className="w-full pl-16 pr-6 py-8 sm:py-12 bg-slate-50 border-4 border-slate-100 rounded-[2rem] sm:rounded-[3rem] text-3xl sm:text-5xl font-mono font-black text-center text-slate-900 focus:border-emerald-500 transition-all outline-none"
                  />
                </form>
              </div>
              <div className="flex gap-8 opacity-40">
                <div className="flex flex-col items-center gap-1.5"><Zap className="w-5 h-5" /><span className="text-[8px] font-black uppercase">Rapid</span></div>
                <div className="flex flex-col items-center gap-1.5"><ShieldCheck className="w-5 h-5" /><span className="text-[8px] font-black uppercase">Secure</span></div>
              </div>
            </div>
          </div>
          <div className="bg-slate-900 rounded-[2rem] p-6 text-white grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div><p className="text-[8px] font-black text-slate-500 uppercase mb-1">Latency</p><p className="text-xl font-black text-emerald-400">12ms</p></div>
            <div><p className="text-[8px] font-black text-slate-500 uppercase mb-1">Integrity</p><p className="text-xl font-black text-emerald-400">100%</p></div>
            <div><p className="text-[8px] font-black text-slate-500 uppercase mb-1">Auth</p><p className="text-xl font-black text-blue-400">Tier-3</p></div>
            <div><p className="text-[8px] font-black text-slate-500 uppercase mb-1">Sync</p><p className="text-xl font-black text-indigo-400">Live</p></div>
          </div>
        </div>

        <div className="xl:col-span-4 bg-white/95 rounded-[2.5rem] p-6 shadow-2xl border border-white flex flex-col gap-6 max-h-[500px] xl:max-h-none">
          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><List className="w-5 h-5 text-indigo-600" /><h3 className="text-sm font-black text-slate-800 uppercase">Live Stream</h3></div><span className="px-2 py-0.5 bg-slate-100 rounded-full text-[8px] font-black uppercase">Online</span></div>
          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {recentLogs.length > 0 ? recentLogs.map((log) => (
              <div key={log.id} className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 animate-fade-in-up">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-xs ${log.status === 'success' ? 'bg-emerald-500' : 'bg-amber-400'}`}>{log.name.slice(0, 1)}</div>
                <div className="flex-1 min-w-0"><h5 className="font-black text-slate-800 text-xs truncate">{log.name}</h5><p className="text-[8px] font-black text-slate-400 uppercase">{log.type} • {log.time}</p></div>
                <ArrowRight className="w-4 h-4 text-slate-300" />
              </div>
            )) : <div className="h-full flex flex-col items-center justify-center opacity-30 gap-3"><UserCheck className="w-12 h-12" /><p className="text-[10px] font-black uppercase">Awaiting Input</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceScanner;
