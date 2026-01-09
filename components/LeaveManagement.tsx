import React, { useState, useMemo } from 'react';
import { CalendarDays, Plus, CheckCircle2, XCircle, Clock, FileText, User, Filter, ArrowRight, ShieldCheck, Heart, Plane, ShieldAlert, History } from 'lucide-react';
import { LeaveRequest, UserSession, Employee } from '../types';

interface LeaveManagementProps {
  session: UserSession;
  employees: Employee[];
}

const LeaveManagement: React.FC<LeaveManagementProps> = ({ session, employees }) => {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<'Requests' | 'Balances' | 'History'>('Requests');
  
  const [formData, setFormData] = useState({
    type: 'Casual' as LeaveRequest['type'],
    startDate: '',
    endDate: '',
    reason: ''
  });

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const newRequest: LeaveRequest = {
      id: Math.random().toString(36).substr(2, 9),
      empId: session.userId,
      name: session.username,
      type: formData.type,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason,
      status: 'Pending',
      appliedAt: new Date().toISOString()
    };
    setRequests([newRequest, ...requests]);
    setIsAdding(false);
    setFormData({ type: 'Casual', startDate: '', endDate: '', reason: '' });
  };

  const updateStatus = (id: string, status: 'Approved' | 'Rejected') => {
    setRequests(requests.map(r => r.id === id ? { ...r, status } : r));
  };

  const isAdmin = session.role === 'Admin';

  const leaveBalances = useMemo(() => [
    { type: 'Casual', total: 12, used: 4, color: 'bg-emerald-500' },
    { type: 'Sick', total: 10, used: 2, color: 'bg-rose-500' },
    { type: 'Earned', total: 24, used: 10, color: 'bg-indigo-600' }
  ], []);

  return (
    <div className="min-h-screen w-full p-4 md:p-10 pb-32 animate-fade-in-up">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="bg-white/90 backdrop-blur-3xl rounded-[3rem] p-8 sm:p-12 shadow-2xl border border-white flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-6">
            <div className="p-5 bg-indigo-600 text-white rounded-[2rem] shadow-xl shadow-indigo-500/30">
              <CalendarDays className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-800 tracking-tight">Leave Management</h1>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Staff Absence & Planning Control</p>
            </div>
          </div>
          
          <div className="flex p-2 bg-slate-100 rounded-[2rem] border border-slate-200">
             {['Requests', 'Balances', 'History'].map(t => (
               <button 
                key={t}
                onClick={() => setActiveTab(t as any)}
                className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === t ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 {t}
               </button>
             ))}
          </div>
        </div>

        {activeTab === 'Balances' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {leaveBalances.map((b, i) => (
              <div key={i} className="bg-white rounded-[3rem] p-10 border border-white shadow-2xl relative overflow-hidden group">
                <div className={`absolute top-0 left-0 w-full h-2 ${b.color}`}></div>
                <div className="flex justify-between items-center mb-8">
                  <div className={`p-4 rounded-2xl ${b.color} text-white`}>
                    {b.type === 'Casual' ? <Heart className="w-6 h-6" /> : b.type === 'Sick' ? <ShieldAlert className="w-6 h-6" /> : <Plane className="w-6 h-6" />}
                  </div>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">{b.type} Leave</span>
                </div>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-6xl font-black text-slate-800 tracking-tighter">{b.total - b.used}</span>
                  <span className="text-slate-400 font-bold text-lg">Days Left</span>
                </div>
                <div className="space-y-4">
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                      <span>Usage Level</span>
                      <span>{Math.round((b.used / b.total) * 100)}%</span>
                   </div>
                   <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${b.color}`} style={{ width: `${(b.used / b.total) * 100}%` }}></div>
                   </div>
                   <p className="text-[10px] font-bold text-slate-400 mt-4">Total Entitlement: {b.total} Days / Year</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
               <h2 className="text-2xl font-black text-slate-800 flex items-center gap-4">
                  {activeTab === 'Requests' ? <Clock className="w-6 h-6 text-indigo-500" /> : <History className="w-6 h-6 text-indigo-500" />}
                  {activeTab === 'Requests' ? 'Current Submissions' : 'Previous Records'}
               </h2>
               {!isAdmin && activeTab === 'Requests' && (
                 <button 
                  onClick={() => setIsAdding(true)}
                  className="px-10 py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] shadow-2xl hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-3"
                 >
                   <Plus className="w-5 h-5" /> New Application
                 </button>
               )}
            </div>

            {isAdding && (
              <div className="bg-indigo-50 p-10 rounded-[3rem] border border-indigo-100 animate-in slide-in-from-top-6 duration-500">
                <div className="flex justify-between items-center mb-10">
                   <h3 className="text-xl font-black text-indigo-900 uppercase tracking-widest">Apply for Absence</h3>
                   <button onClick={() => setIsAdding(false)} className="p-3 text-indigo-300 hover:text-indigo-600"><XCircle className="w-8 h-8" /></button>
                </div>
                <form onSubmit={handleApply} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Leave Type</label>
                      <select 
                        value={formData.type}
                        onChange={(e) => setFormData({...formData, type: e.target.value as any})}
                        className="w-full p-5 bg-white border border-indigo-100 rounded-2xl font-black text-slate-700 outline-none focus:ring-8 focus:ring-indigo-100 transition-all"
                      >
                         <option value="Casual">Casual</option>
                         <option value="Sick">Sick</option>
                         <option value="Earned">Earned</option>
                         <option value="Emergency">Emergency</option>
                      </select>
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Start Date</label>
                      <input 
                        type="date" required
                        value={formData.startDate}
                        onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                        className="w-full p-5 bg-white border border-indigo-100 rounded-2xl font-black text-slate-700 outline-none focus:ring-8 focus:ring-indigo-100"
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">End Date</label>
                      <input 
                        type="date" required
                        value={formData.endDate}
                        onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                        className="w-full p-5 bg-white border border-indigo-100 rounded-2xl font-black text-slate-700 outline-none focus:ring-8 focus:ring-indigo-100"
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Reason Summary</label>
                      <input 
                        type="text" required placeholder="e.g. Family Function"
                        value={formData.reason}
                        onChange={(e) => setFormData({...formData, reason: e.target.value})}
                        className="w-full p-5 bg-white border border-indigo-100 rounded-2xl font-black text-slate-700 outline-none focus:ring-8 focus:ring-indigo-100"
                      />
                   </div>
                   <div className="md:col-span-2 lg:col-span-4 flex justify-end">
                      <button type="submit" className="px-16 py-6 bg-slate-900 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-[0.4em] shadow-2xl hover:bg-slate-800 transition-all active:scale-95">Submit Protocol</button>
                   </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {requests.length === 0 ? (
                <div className="col-span-full py-32 text-center opacity-20">
                   <CalendarDays className="w-24 h-24 mx-auto mb-6" />
                   <p className="font-black text-2xl uppercase tracking-tighter">Queue Clear / No Records</p>
                </div>
              ) : (
                requests.filter(r => activeTab === 'History' ? r.status !== 'Pending' : r.status === 'Pending').map((req, i) => (
                  <div key={i} className="bg-white rounded-[3rem] p-8 border border-slate-50 shadow-2xl animate-fade-in-up group overflow-hidden relative">
                    {req.status === 'Approved' && <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500"></div>}
                    {req.status === 'Rejected' && <div className="absolute top-0 left-0 w-full h-2 bg-rose-500"></div>}
                    {req.status === 'Pending' && <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600"></div>}

                    <div className="flex justify-between items-start mb-6">
                       <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-slate-400 text-sm">{req.name.slice(0, 1).toUpperCase()}</div>
                          <div>
                             <h4 className="font-black text-slate-800 tracking-tight">{req.name}</h4>
                             <p className="text-[9px] font-black text-indigo-500 uppercase">{req.empId}</p>
                          </div>
                       </div>
                       <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                         req.status === 'Pending' ? 'bg-indigo-50 text-indigo-600' :
                         req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                       }`}>
                         {req.status}
                       </span>
                    </div>

                    <div className="space-y-6">
                       <div className="grid grid-cols-2 gap-4">
                          <div className="bg-slate-50 p-4 rounded-2xl border border-white text-center">
                             <div className="text-[8px] font-black text-slate-400 uppercase mb-1">Starts</div>
                             <div className="text-xs font-black text-slate-700">{req.startDate}</div>
                          </div>
                          <div className="bg-slate-50 p-4 rounded-2xl border border-white text-center">
                             <div className="text-[8px] font-black text-slate-400 uppercase mb-1">Ends</div>
                             <div className="text-xs font-black text-slate-700">{req.endDate}</div>
                          </div>
                       </div>
                       
                       <div className="p-5 bg-slate-50 rounded-2xl border border-white">
                          <div className="flex items-center gap-2 mb-2">
                             <FileText className="w-4 h-4 text-slate-400" />
                             <span className="text-[8px] font-black text-slate-400 uppercase">Reason for Absence</span>
                          </div>
                          <p className="text-xs font-bold text-slate-700 leading-relaxed italic">"{req.reason}"</p>
                       </div>

                       {isAdmin && req.status === 'Pending' && (
                         <div className="flex gap-4 pt-4 border-t border-slate-50">
                            <button onClick={() => updateStatus(req.id, 'Rejected')} className="flex-1 py-4 bg-rose-50 text-rose-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-100 transition-all active:scale-95 flex items-center justify-center gap-2">
                               <XCircle className="w-4 h-4" /> Deny
                            </button>
                            <button onClick={() => updateStatus(req.id, 'Approved')} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:bg-emerald-700 transition-all active:scale-95 flex items-center justify-center gap-2">
                               <CheckCircle2 className="w-4 h-4" /> Approve
                            </button>
                         </div>
                       )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <div className="mt-20 text-center">
           <div className="inline-flex items-center gap-4 text-slate-300 font-black text-[10px] uppercase tracking-[0.5em] border-t border-slate-100 pt-10">
              <ShieldCheck className="w-4 h-4" /> Secure Payroll & HR Sync Active
           </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveManagement;