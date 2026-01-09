
import React, { useState, useMemo } from 'react';
import { AttendanceRecord } from '../types';
// Added missing 'Download' import
import { ClipboardCheck, Search, Filter, Calendar as CalendarIcon, FileSpreadsheet, User, Clock, History, CheckCircle, XCircle, TrendingUp, ArrowRight, Download } from 'lucide-react';

interface AttendanceReportProps {
  records: AttendanceRecord[];
}

const AttendanceReport: React.FC<AttendanceReportProps> = ({ records }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterShift, setFilterShift] = useState<'All' | 'A' | 'B'>('All');
  const [viewMode, setViewMode] = useState<'list' | 'history'>('list');
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [tempSearchId, setTempSearchId] = useState<string>('');

  // Filter records based on general search
  const filteredRecords = useMemo(() => {
    return records.filter(record => {
      const matchesSearch = 
        record.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        record.empId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.line.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesShift = filterShift === 'All' || record.shift === filterShift;
      
      return matchesSearch && matchesShift;
    });
  }, [records, searchTerm, filterShift]);

  // Group records by Employee for History Lookup
  const employeeList = useMemo(() => {
    const map = new Map();
    records.forEach(r => {
      if (!map.has(r.empId)) {
        map.set(r.empId, { name: r.name, id: r.empId, dept: r.department });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [records]);

  // Get data for selected history employee
  const historyData = useMemo(() => {
    if (!selectedHistoryId) return null;
    const empRecords = records.filter(r => r.empId === selectedHistoryId);
    const presentDays = empRecords.filter(r => r.status === 'Present').length;
    const totalOT = empRecords.reduce((acc, curr) => {
      const [h, m] = curr.otHours.split(':').map(Number);
      return acc + (h + m / 60);
    }, 0);

    return {
      info: employeeList.find(e => e.id === selectedHistoryId),
      logs: empRecords.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      stats: {
        present: presentDays,
        absent: 0, 
        ot: totalOT.toFixed(1)
      }
    };
  }, [selectedHistoryId, records, employeeList]);

  const handleHistorySearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (tempSearchId) {
      setSelectedHistoryId(tempSearchId);
    }
  };

  const exportToCSV = () => {
    const dataToExport = viewMode === 'history' && historyData ? historyData.logs : filteredRecords;
    if (dataToExport.length === 0) return;

    const headers = ['Date', 'Name', 'Emp ID', 'Department', 'Line', 'Shift', 'In Time', 'Out Time', 'OT', 'Status'];
    const rows = dataToExport.map(r => [
      r.date, r.name, r.empId, r.department, r.line, r.shift, r.inTime, r.outTime, r.otHours, r.status
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", viewMode === 'history' ? `history_${selectedHistoryId}.csv` : "master_attendance.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen w-full p-4 md:p-8 pb-24">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Main Header */}
        <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
          <div className="p-6 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-500/30">
                <History className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Attendance Analytics</h2>
                <p className="text-slate-500 text-sm font-medium">Detailed Manpower Activity Tracking</p>
              </div>
            </div>
            
            <div className="flex gap-2 p-1 bg-slate-200 rounded-2xl">
              <button 
                onClick={() => setViewMode('list')}
                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${viewMode === 'list' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Global List
              </button>
              <button 
                onClick={() => setViewMode('history')}
                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${viewMode === 'history' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Employee History
              </button>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="p-6 bg-white border-b border-slate-100">
            {viewMode === 'list' ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="Search master records..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all shadow-sm"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Filter className="text-slate-400 w-5 h-5" />
                  <select 
                    value={filterShift}
                    onChange={(e) => setFilterShift(e.target.value as any)}
                    className="w-full p-3 rounded-2xl border border-slate-200 focus:border-indigo-500 outline-none bg-slate-50 font-bold text-slate-700 text-sm"
                  >
                    <option value="All">All Shifts</option>
                    <option value="A">Shift A (Day)</option>
                    <option value="B">Shift B (Night)</option>
                  </select>
                </div>
                <button 
                  onClick={exportToCSV}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg hover:bg-emerald-700 transition-all active:scale-95"
                >
                  <FileSpreadsheet className="w-5 h-5" />
                  <span>Export Report</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleHistorySearch} className="flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <select 
                    className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-indigo-500 outline-none bg-slate-50 font-bold text-slate-700"
                    onChange={(e) => setTempSearchId(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleHistorySearch()}
                    value={tempSearchId}
                  >
                    <option value="">Select Manpower Profile...</option>
                    {employeeList.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} — {emp.id}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <button 
                    type="submit"
                    disabled={!tempSearchId}
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ArrowRight className="w-5 h-5" />
                    <span>View History</span>
                  </button>
                  {selectedHistoryId && (
                    <button 
                      type="button"
                      onClick={exportToCSV}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-2xl font-bold shadow-lg hover:bg-slate-900 transition-all active:scale-95"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* Content Area */}
          <div className="p-0">
            {viewMode === 'list' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black tracking-widest border-b border-slate-100">
                      <th className="p-5">Date Log</th>
                      <th className="p-5">Manpower Details</th>
                      <th className="p-5">Dept / Line</th>
                      <th className="p-5 text-center">Shift</th>
                      <th className="p-5">In/Out Time</th>
                      <th className="p-5">OT (Hrs)</th>
                      <th className="p-5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredRecords.length > 0 ? filteredRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-indigo-50/20 transition-colors">
                        <td className="p-5 text-slate-500 font-mono text-xs">{record.date}</td>
                        <td className="p-5">
                          <div className="font-bold text-slate-800">{record.name}</div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase">{record.empId}</div>
                        </td>
                        <td className="p-5">
                          <div className="text-xs font-bold text-slate-600 uppercase">{record.department}</div>
                          <div className="text-[10px] text-indigo-500 font-black">{record.line}</div>
                        </td>
                        <td className="p-5 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black ${record.shift === 'A' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'}`}>
                            {record.shift}
                          </span>
                        </td>
                        <td className="p-5">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs font-bold text-emerald-600">IN: {record.inTime || '--'}</span>
                            <span className="text-xs font-bold text-rose-500">OUT: {record.outTime || '--'}</span>
                          </div>
                        </td>
                        <td className="p-5 font-bold text-slate-700 text-sm">{record.otHours}</td>
                        <td className="p-5">
                          <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black border border-emerald-100">PRESENT</span>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={7} className="p-20 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <Search className="w-12 h-12 text-slate-200" />
                            <p className="text-slate-400 font-bold">No matching attendance records found.</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              /* HISTORY VIEW */
              <div className="p-8 min-h-[400px]">
                {historyData ? (
                  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                    {/* Header Profile Card */}
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                      <div className="lg:col-span-1 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-md border border-white/30">
                          <User className="w-10 h-10" />
                        </div>
                        <h3 className="text-2xl font-black tracking-tight">{historyData.info?.name}</h3>
                        <p className="text-indigo-200 font-bold text-sm uppercase mb-4">{historyData.info?.id}</p>
                        <div className="px-4 py-1.5 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20">{historyData.info?.dept}</div>
                      </div>

                      <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white border border-slate-100 p-6 rounded-3xl flex items-center gap-5 shadow-sm">
                          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl"><CheckCircle className="w-6 h-6" /></div>
                          <div>
                            <div className="text-3xl font-black text-slate-800">{historyData.stats.present}</div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Days Present</div>
                          </div>
                        </div>
                        <div className="bg-white border border-slate-100 p-6 rounded-3xl flex items-center gap-5 shadow-sm">
                          <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl"><XCircle className="w-6 h-6" /></div>
                          <div>
                            <div className="text-3xl font-black text-slate-800">{historyData.stats.absent}</div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Holidays/Leaves</div>
                          </div>
                        </div>
                        <div className="bg-white border border-slate-100 p-6 rounded-3xl flex items-center gap-5 shadow-sm">
                          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><TrendingUp className="w-6 h-6" /></div>
                          <div>
                            <div className="text-3xl font-black text-slate-800">{historyData.stats.ot}h</div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Overtime</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Detailed History Log */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-end px-2">
                        <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                          <Clock className="w-5 h-5 text-indigo-500" /> Full Activity Log
                        </h4>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Entries: {historyData.logs.length}</span>
                      </div>
                      <div className="overflow-hidden rounded-3xl border border-slate-100 shadow-sm bg-white">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
                            <tr>
                              <th className="p-5">Date</th>
                              <th className="p-5">Shift</th>
                              <th className="p-5">Arrival (In)</th>
                              <th className="p-5">Departure (Out)</th>
                              <th className="p-5">OT Duration</th>
                              <th className="p-5">Assignment</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {historyData.logs.map((log) => (
                              <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="p-5 font-bold text-slate-700">{log.date}</td>
                                <td className="p-5">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-black ${log.shift === 'A' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                    {log.shift === 'A' ? 'DAY' : 'NIGHT'}
                                  </span>
                                </td>
                                <td className="p-5 text-emerald-600 font-bold">{log.inTime}</td>
                                <td className="p-5 text-rose-500 font-bold">{log.outTime || '--:--'}</td>
                                <td className="p-5 font-black text-slate-800">{log.otHours}</td>
                                <td className="p-5 text-[10px] font-black text-slate-400 uppercase">{log.line}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full pt-20 text-center">
                    <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                      <Search className="w-12 h-12 text-slate-300" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-2">Manpower History Lookup</h3>
                    <p className="text-slate-500 max-w-sm mx-auto font-medium">
                      Select an employee profile from the search bar above and click <span className="text-indigo-600 font-bold">View History</span> or press <span className="text-indigo-600 font-bold">Enter</span> to load their analytics.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="p-4 bg-slate-50 text-center border-t border-slate-100">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Live Data Source | Systems Operational
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceReport;
