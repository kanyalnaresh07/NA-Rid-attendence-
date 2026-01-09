import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Employee, DepartmentStats, AttendanceRecord } from '../types';
import { Users, Plus, Edit2, Trash2, Save, X, Search, FileUp, Download, CheckCircle2, AlertCircle, LayoutGrid, ListTree, Zap, AlertTriangle, FileSpreadsheet, UserMinus, UserCheck2, Eye, CalendarCheck, Clock, History, ExternalLink, SearchCode, ArrowRight, Filter, RefreshCcw, Building2, MapPin } from 'lucide-react';
import { DEPARTMENT_DATA } from '../constants';

interface ManpowerManagementProps {
  employees: Employee[];
  records: AttendanceRecord[];
  onUpdateEmployees: (data: Employee[]) => void;
  linesData: DepartmentStats[];
  onNavigateToAttendance?: () => void;
}

const ManpowerManagement: React.FC<ManpowerManagementProps> = ({ employees, records, onUpdateEmployees, linesData, onNavigateToAttendance }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Advanced Filter State
  const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Resigned'>('All');
  const [filterDept, setFilterDept] = useState('All');
  const [filterLine, setFilterLine] = useState('All');

  const [importStatus, setImportStatus] = useState<{added: number, skipped: number} | null>(null);
  const [newlyAddedIds, setNewlyAddedIds] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Quick Attendance Check State
  const [checkAttendanceEmp, setCheckAttendanceEmp] = useState<Employee | null>(null);
  const [isSearchingCheck, setIsSearchingCheck] = useState(false);

  const [pendingImport, setPendingImport] = useState<{
    records: Employee[];
    skipped: number;
    fileName: string;
  } | null>(null);

  const [formData, setFormData] = useState<Partial<Employee>>({
    name: '', empId: '', department: '', line: '', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active'
  });

  useEffect(() => {
    if (newlyAddedIds.size > 0) {
      const timer = setTimeout(() => setNewlyAddedIds(new Set()), 10000);
      return () => clearTimeout(timer);
    }
  }, [newlyAddedIds]);

  const stats = useMemo(() => {
    const deptMap: Record<string, number> = {};
    const lineMap: Record<string, number> = {};
    employees.forEach(emp => {
      if (emp.employmentStatus === 'Active') {
        const dept = emp.department || 'Unassigned';
        const line = emp.line || 'General';
        deptMap[dept] = (deptMap[dept] || 0) + 1;
        lineMap[line] = (lineMap[line] || 0) + 1;
      }
    });
    return {
      departments: Object.entries(deptMap).sort((a, b) => b[1] - a[1]),
      lines: Object.entries(lineMap).sort((a, b) => b[1] - a[1])
    };
  }, [employees]);

  const empAttendanceLogs = useMemo(() => {
    if (!checkAttendanceEmp) return [];
    return records
      .filter(r => r.empId === checkAttendanceEmp.empId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [checkAttendanceEmp, records]);

  const empStatsSummary = useMemo(() => {
    if (!empAttendanceLogs.length) return { present: 0, ot: '0.0' };
    const present = empAttendanceLogs.filter(l => l.status === 'Present').length;
    const totalOT = empAttendanceLogs.reduce((acc, curr) => {
      const [h, m] = curr.otHours.split(':').map(Number);
      return acc + (h + m / 60);
    }, 0);
    return { present, ot: totalOT.toFixed(1) };
  }, [empAttendanceLogs]);

  const resetForm = () => {
    setFormData({ name: '', empId: '', department: '', line: '', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (emp: Employee) => {
    setFormData(emp);
    setEditingId(emp.id);
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Permanently remove this record?')) {
      onUpdateEmployees(employees.filter(e => e.id !== id));
    }
  };

  const toggleStatus = (id: string) => {
    onUpdateEmployees(employees.map(emp => {
      if (emp.id === id) {
        return { ...emp, employmentStatus: emp.employmentStatus === 'Active' ? 'Resigned' : 'Active' };
      }
      return emp;
    }));
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setFilterStatus('All');
    setFilterDept('All');
    setFilterLine('All');
  };

  const handleExport = () => {
    if (filtered.length === 0) return alert("No filtered data to export.");
    const headers = ['Name', 'Employee ID', 'Department', 'Line', 'Status'];
    const rows = filtered.map(e => [`"${e.name}"`, `"${e.empId}"`, `"${e.department}"`, `"${e.line}"`, `"${e.employmentStatus}"`]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `manpower_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.empId) return;

    if (!editingId && employees.some(e => e.empId.toLowerCase() === formData.empId?.toLowerCase())) {
      return alert("Employee ID already exists.");
    }

    if (editingId) {
      onUpdateEmployees(employees.map(emp => emp.id === editingId ? { ...emp, ...formData } as Employee : emp));
    } else {
      const newId = Math.random().toString(36).substr(2, 9);
      onUpdateEmployees([{ ...formData, id: newId, employmentStatus: 'Active' } as Employee, ...employees]);
      setNewlyAddedIds(new Set([newId]));
    }
    resetForm();
  };

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').filter(r => r.trim());
      if (rows.length < 2) return;
      const headers = rows[0].toLowerCase().split(',').map(h => h.trim());
      const nIdx = headers.indexOf('name');
      const idIdx = headers.indexOf('empid');
      const dIdx = headers.indexOf('department');
      const lIdx = headers.indexOf('line');

      if (nIdx === -1 || idIdx === -1) return alert("CSV must have 'name' and 'empId' columns.");

      const newBatch: Employee[] = [];
      let skipped = 0;
      const existingIds = new Set(employees.map(e => e.empId.toLowerCase()));

      for (let i = 1; i < rows.length; i++) {
        const cols = rows[i].split(',').map(c => c.trim().replace(/"/g, ''));
        if (!cols[idIdx]) continue;
        if (existingIds.has(cols[idIdx].toLowerCase())) { skipped++; continue; }
        const gid = Math.random().toString(36).substr(2, 9);
        newBatch.push({
          id: gid, name: cols[nIdx] || 'Unknown', empId: cols[idIdx],
          department: cols[dIdx] || 'General', line: cols[lIdx] || 'General',
          inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active'
        });
      }
      
      setPendingImport({
        records: newBatch,
        skipped: skipped,
        fileName: file.name
      });
      
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (!pendingImport) return;
    if (pendingImport.records.length > 0) {
      onUpdateEmployees([...pendingImport.records, ...employees]);
      setNewlyAddedIds(new Set(pendingImport.records.map(r => r.id)));
    }
    setImportStatus({ added: pendingImport.records.length, skipped: pendingImport.skipped });
    setPendingImport(null);
    setTimeout(() => setImportStatus(null), 5000);
  };

  const filtered = useMemo(() => {
    return employees.filter(e => {
      const matchesSearch = 
        e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        e.empId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.line.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'All' || e.employmentStatus === filterStatus;
      const matchesDept = filterDept === 'All' || e.department === filterDept;
      const matchesLine = filterLine === 'All' || e.line === filterLine;

      return matchesSearch && matchesStatus && matchesDept && matchesLine;
    });
  }, [employees, searchTerm, filterStatus, filterDept, filterLine]);

  const isFiltered = searchTerm !== '' || filterStatus !== 'All' || filterDept !== 'All' || filterLine !== 'All';

  return (
    <div className="min-h-screen w-full p-4 md:p-8 pb-24">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Quick Attendance Check Modal */}
        {checkAttendanceEmp && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setCheckAttendanceEmp(null)}></div>
            <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col relative z-10 overflow-hidden animate-in zoom-in-95 duration-300 border border-white">
              <div className="p-8 bg-indigo-600 text-white flex justify-between items-center">
                 <div className="flex items-center gap-5">
                    <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md"><CalendarCheck className="w-8 h-8" /></div>
                    <div>
                       <h3 className="text-2xl font-black tracking-tight">{checkAttendanceEmp.name}</h3>
                       <p className="text-[10px] font-black text-indigo-200 uppercase tracking-[0.3em] mt-1">{checkAttendanceEmp.empId}</p>
                    </div>
                 </div>
                 <button onClick={() => setCheckAttendanceEmp(null)} className="p-2 hover:bg-white/10 rounded-xl transition-all"><X className="w-6 h-6" /></button>
              </div>

              <div className="grid grid-cols-2 bg-slate-50 border-b border-slate-100 p-6 gap-4">
                 <div className="bg-white p-4 rounded-2xl shadow-sm border border-white flex flex-col items-center">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Present Logs</span>
                    <span className="text-2xl font-black text-emerald-600">{empStatsSummary.present}</span>
                 </div>
                 <div className="bg-white p-4 rounded-2xl shadow-sm border border-white flex flex-col items-center">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Total OT (Hrs)</span>
                    <span className="text-2xl font-black text-indigo-600">{empStatsSummary.ot}</span>
                 </div>
              </div>

              <div className="flex-1 overflow-auto p-6">
                 {empAttendanceLogs.length > 0 ? (
                   <table className="w-full text-left border-collapse">
                      <thead>
                         <tr className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100">
                            <th className="pb-4">Date</th>
                            <th className="pb-4">Shift</th>
                            <th className="pb-4">In/Out</th>
                            <th className="pb-4 text-right">OT</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                         {empAttendanceLogs.map((log, i) => (
                           <tr key={i} className="group hover:bg-slate-50/50">
                              <td className="py-4 font-bold text-slate-600 text-xs">{log.date}</td>
                              <td className="py-4">
                                 <span className={`px-2 py-0.5 rounded text-[8px] font-black ${log.shift === 'A' ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-700'}`}>
                                    {log.shift}
                                 </span>
                              </td>
                              <td className="py-4">
                                 <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-emerald-600">IN: {log.inTime}</span>
                                    <span className="text-[10px] font-black text-rose-500">OUT: {log.outTime || '--:--'}</span>
                                 </div>
                              </td>
                              <td className="py-4 text-right font-black text-slate-700 text-xs">{log.otHours}</td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                 ) : (
                   <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-30">
                      <Clock className="w-16 h-16 text-slate-400" />
                      <p className="font-black uppercase text-xs tracking-widest">No Attendance Data Available</p>
                   </div>
                 )}
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-center">
                 <button onClick={() => { setCheckAttendanceEmp(null); onNavigateToAttendance?.(); }} className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-slate-800 transition-all active:scale-95">
                    <ExternalLink className="w-4 h-4 text-indigo-400" /> View Detailed Analytics
                 </button>
              </div>
            </div>
          </div>
        )}

        {isSearchingCheck && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsSearchingCheck(false)}></div>
            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg p-8 relative z-10 animate-in zoom-in-95 duration-200 border border-white">
              <div className="flex items-center gap-4 mb-8">
                 <div className="p-4 bg-indigo-600 text-white rounded-2xl shadow-lg"><SearchCode className="w-8 h-8" /></div>
                 <div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Attendance Inquiry</h3>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Direct Log Retrieval</p>
                 </div>
              </div>
              <div className="space-y-4">
                 <p className="text-slate-500 text-sm font-medium px-2">Select a member to view their duty history:</p>
                 <div className="max-h-60 overflow-y-auto pr-2 space-y-2">
                    {employees.slice(0, 100).map(emp => (
                      <button key={emp.id} onClick={() => { setCheckAttendanceEmp(emp); setIsSearchingCheck(false); }} className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-200 rounded-2xl transition-all group">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-black text-slate-400 text-xs shadow-sm">{emp.name.slice(0, 1)}</div>
                            <div className="text-left">
                               <div className="text-sm font-bold text-slate-700">{emp.name}</div>
                               <div className="text-[10px] font-black text-indigo-500 uppercase">{emp.empId}</div>
                            </div>
                         </div>
                         <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-transform group-hover:translate-x-1" />
                      </button>
                    ))}
                 </div>
              </div>
              <button onClick={() => setIsSearchingCheck(false)} className="w-full mt-8 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all">Close Inquiry</button>
            </div>
          </div>
        )}

        <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
          <div className="p-6 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/20"><Users className="w-6 h-6" /></div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Staff Database</h2>
                <p className="text-slate-500 text-sm font-medium">Active Headcount & Attrition Control</p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileSelection} />
              <button onClick={handleExport} className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white rounded-full font-bold shadow-lg hover:bg-slate-900 transition-all active:scale-95"><Download className="w-4 h-4" /> <span>Export CSV</span></button>
              <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-full font-bold shadow-lg hover:bg-emerald-700 transition-all active:scale-95"><FileUp className="w-4 h-4" /> <span>Import</span></button>
              <button onClick={() => setIsSearchingCheck(true)} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-full font-bold shadow-lg hover:bg-indigo-700 transition-all active:scale-95"><SearchCode className="w-4 h-4" /> <span>Attendance Check</span></button>
              <button onClick={() => { resetForm(); setIsAdding(true); }} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-full font-bold shadow-lg hover:bg-blue-700 transition-all active:scale-95"><Plus className="w-4 h-4" /> <span>Add New</span></button>
            </div>
          </div>

          {/* ADVANCED FILTER SECTION */}
          <div className="p-6 bg-slate-50/50 border-b border-slate-100 space-y-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-[2] relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Global Search (Name, ID, Dept, Line)..." 
                  value={searchTerm} 
                  onChange={(e) => setSearchTerm(e.target.value)} 
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none shadow-sm transition-all font-medium" 
                />
              </div>
              
              <div className="flex-1 flex gap-2">
                <div className="relative flex-1">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
                  <select 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                    className="w-full pl-9 pr-2 py-4 rounded-2xl border border-slate-200 focus:border-indigo-500 outline-none shadow-sm font-bold text-slate-700 text-[10px] uppercase bg-white cursor-pointer"
                  >
                    <option value="All">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Resigned">Resigned</option>
                  </select>
                </div>
                
                {isFiltered && (
                  <button 
                    onClick={clearAllFilters}
                    className="flex items-center justify-center gap-2 px-6 py-4 bg-rose-50 text-rose-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-100 transition-all border border-rose-100 shadow-sm animate-in fade-in zoom-in-95"
                  >
                    <RefreshCcw className="w-4 h-4" /> Reset
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
                <select 
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 outline-none shadow-sm font-bold text-slate-700 text-[10px] uppercase bg-white cursor-pointer"
                >
                  <option value="All">All Departments</option>
                  {DEPARTMENT_DATA.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
              </div>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
                <select 
                  value={filterLine}
                  onChange={(e) => setFilterLine(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 outline-none shadow-sm font-bold text-slate-700 text-[10px] uppercase bg-white cursor-pointer"
                >
                  <option value="All">All Production Lines</option>
                  {linesData.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
                  <option value="General">General</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6">
            {isAdding && (
              <div className="mb-8 bg-indigo-50/50 border border-indigo-100 p-6 rounded-2xl animate-in fade-in slide-in-from-top-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-indigo-900 uppercase text-xs tracking-widest">{editingId ? 'Edit Entry' : 'New Registration'}</h3>
                  <button onClick={resetForm}><X className="w-5 h-5 text-indigo-400 hover:text-indigo-600" /></button>
                </div>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <input required placeholder="Name" className="p-2.5 rounded-xl border bg-white outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  <input required placeholder="Emp ID" className="p-2.5 rounded-xl border bg-white outline-none" value={formData.empId} onChange={e => setFormData({...formData, empId: e.target.value})} />
                  <select className="p-2.5 rounded-xl border bg-white outline-none" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}>
                    <option value="">Select Dept</option>
                    {DEPARTMENT_DATA.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                  <select className="p-2.5 rounded-xl border bg-white outline-none" value={formData.line} onChange={e => setFormData({...formData, line: e.target.value})}>
                    <option value="">Select Line</option>
                    {linesData.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
                    <option value="General">General</option>
                  </select>
                  <div className="col-span-full flex justify-end gap-3 mt-2">
                    <button type="submit" className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-md font-bold flex items-center gap-2"><Save className="w-4 h-4" /> Save Entry</button>
                  </div>
                </form>
              </div>
            )}

            <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm bg-white">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100">
                    <th className="p-4">Name</th>
                    <th className="p-4">Emp ID</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-center">Duty Logs</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filtered.length ? filtered.map((emp) => (
                    <tr key={emp.id} className={`hover:bg-indigo-50/20 transition-colors group ${emp.employmentStatus === 'Resigned' ? 'bg-slate-50 opacity-60 italic' : ''}`}>
                      <td className="p-4"><span className="font-bold text-slate-800">{emp.name}</span></td>
                      <td className="p-4"><span className="bg-slate-100 text-slate-600 px-2 py-1 rounded font-mono text-xs font-bold border border-slate-200">{emp.empId}</span></td>
                      <td className="p-4">
                         <button onClick={() => toggleStatus(emp.id)} className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all flex items-center gap-2 ${
                            emp.employmentStatus === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'
                         }`}>
                            {emp.employmentStatus === 'Active' ? <UserCheck2 className="w-3 h-3" /> : <UserMinus className="w-3 h-3" />}
                            {emp.employmentStatus}
                         </button>
                      </td>
                      <td className="p-4 text-center">
                         <button onClick={() => setCheckAttendanceEmp(emp)} className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-black text-[9px] uppercase tracking-widest border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all shadow-sm active:scale-95">
                            <CalendarCheck className="w-3.5 h-3.5" /> Check Logs
                         </button>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(emp)} className="p-2 text-slate-600 hover:bg-white rounded-xl shadow-sm border border-slate-200"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(emp.id)} className="p-2 text-rose-600 hover:bg-white rounded-xl shadow-sm border border-rose-100"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="p-16 text-center"><div className="flex flex-col items-center gap-3 opacity-30"><AlertTriangle className="w-12 h-12 text-slate-400" /><p className="italic font-bold uppercase text-[10px] tracking-widest">No matching personnel records found.</p></div></td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManpowerManagement;