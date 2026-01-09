
import React, { useState, useMemo } from 'react';
import { Send, User, IdCard, MessageCircle, Info, CheckCircle2, AlertCircle, Sparkles, MessageSquareQuote, ShieldCheck, Building2, MapPin, Fingerprint } from 'lucide-react';
import { UserSession, Employee } from '../types';

interface FeedbackPageProps {
  session: UserSession;
  employees: Employee[];
}

const FeedbackPage: React.FC<FeedbackPageProps> = ({ session, employees }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [empIdInput, setEmpIdInput] = useState('');
  const [formData, setFormData] = useState({
    type: 'Feedback',
    complaint: '',
    feedback: ''
  });

  // Identity Lookup Logic
  const matchedEmployee = useMemo(() => {
    if (!empIdInput) return null;
    return employees.find(e => e.empId.toLowerCase() === empIdInput.trim().toLowerCase());
  }, [empIdInput, employees]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchedEmployee) return;
    
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setFormData({
        type: 'Feedback',
        complaint: '',
        feedback: ''
      });
      setEmpIdInput('');
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4">
        <div className="bg-white rounded-[2rem] p-8 sm:p-12 max-w-lg w-full text-center shadow-2xl border border-white animate-zoom-in">
          <div className="w-20 h-20 bg-emerald-500 rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-emerald-500/20">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-3 tracking-tight uppercase">Submission Received</h2>
          <p className="text-slate-500 font-medium mb-8 text-sm leading-relaxed">
            Thank you for your valuable input. Our management team will review your submission and take necessary action within 48 business hours.
          </p>
          <button 
            onClick={() => setSubmitted(false)}
            className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-slate-800 transition-all shadow-xl active:scale-95"
          >
            Submit Another Entry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full p-4 md:p-6 pb-24 animate-fade-in-up">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Hero - More Compact */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -mr-24 -mt-24"></div>
          
          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span className="text-[9px] font-black uppercase tracking-widest text-indigo-100">Personnel Terminal</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tighter leading-none">
              Support Hub
            </h1>
            <p className="text-indigo-100/70 max-w-lg font-medium text-xs sm:text-sm leading-relaxed">
              Verify your identity with your Personnel ID to submit operational feedback or report grievances.
            </p>
          </div>
        </div>

        {/* Compact Identity Bar */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl overflow-hidden border border-white p-5">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              
              <div className="space-y-2">
                 <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-2 flex items-center gap-2">
                    <Fingerprint className="w-3 h-3 text-indigo-500" /> Enter ID
                 </label>
                 <div className="relative group">
                    <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors z-10" />
                    <input 
                      type="text" 
                      placeholder="e.g. K001"
                      value={empIdInput}
                      onChange={(e) => setEmpIdInput(e.target.value.toUpperCase())}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-xl font-black text-lg text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-inner"
                    />
                    {matchedEmployee && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 bg-emerald-500 text-white p-1 rounded-full shadow-lg animate-zoom-in">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                    )}
                 </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-2 flex items-center gap-2">
                    <User className="w-3 h-3" /> Full Name
                 </label>
                 <div className={`p-4 rounded-xl border transition-all min-h-[58px] flex items-center justify-center text-center font-black text-sm ${matchedEmployee ? 'bg-indigo-50 border-indigo-100 text-slate-800' : 'bg-slate-50/50 border-slate-50 text-slate-300'}`}>
                    {matchedEmployee ? matchedEmployee.name : '---'}
                 </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-2 flex items-center gap-2">
                    <Building2 className="w-3 h-3" /> Dept.
                 </label>
                 <div className={`p-4 rounded-xl border transition-all min-h-[58px] flex items-center justify-center text-center font-black text-[11px] ${matchedEmployee ? 'bg-indigo-50 border-indigo-100 text-slate-700' : 'bg-slate-50/50 border-slate-50 text-slate-300'}`}>
                    {matchedEmployee ? matchedEmployee.department : '---'}
                 </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-2 flex items-center gap-2">
                    <MapPin className="w-3 h-3" /> Line
                 </label>
                 <div className={`p-4 rounded-xl border transition-all min-h-[58px] flex items-center justify-center text-center font-black text-[11px] ${matchedEmployee ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-slate-50/50 border-slate-50 text-slate-300'}`}>
                    {matchedEmployee ? matchedEmployee.line : '---'}
                 </div>
              </div>
           </div>

           {!matchedEmployee && empIdInput && (
             <div className="mt-4 flex items-center gap-2 px-4 py-2 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 animate-pulse">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p className="font-bold text-[8px] uppercase tracking-widest">ID not recognized. Please check entry.</p>
             </div>
           )}
        </div>

        {/* Feedback Details - Compact Form */}
        <div className={`bg-white/95 rounded-2xl shadow-xl overflow-hidden border border-white transition-all duration-500 ${matchedEmployee ? 'opacity-100 translate-y-0' : 'opacity-40 pointer-events-none translate-y-4 scale-[0.99]'}`}>
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            
            <div className="space-y-3">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-indigo-500" /> Select Category
              </label>
              <div className="flex flex-wrap gap-2">
                {['Feedback', 'Complaint', 'Operations', 'Suggestion'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFormData({...formData, type: t})}
                    className={`px-6 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all border ${
                      formData.type === t 
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' 
                        : 'bg-white text-slate-500 border-slate-100 hover:border-indigo-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-500" /> Primary Issue
                </label>
                <textarea 
                  rows={4}
                  required={formData.type === 'Complaint' || formData.type === 'Operations'}
                  placeholder="Describe the issue briefly..."
                  value={formData.complaint}
                  onChange={(e) => setFormData({...formData, complaint: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-700 text-sm placeholder:text-slate-300 resize-none"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <MessageSquareQuote className="w-3.5 h-3.5 text-emerald-500" /> Suggestion
                </label>
                <textarea 
                  rows={4}
                  placeholder="Any proposed solutions?"
                  value={formData.feedback}
                  onChange={(e) => setFormData({...formData, feedback: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-700 text-sm placeholder:text-slate-300 resize-none"
                />
              </div>
            </div>

            <div className="pt-2">
              <button 
                type="submit"
                disabled={isSubmitting || !matchedEmployee}
                className={`w-full py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 transition-all shadow-xl ${
                  isSubmitting ? 'bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-slate-800 active:scale-95'
                }`}
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-slate-400 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    Transmit Entry
                    <Send className="w-4 h-4 text-indigo-400" />
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 justify-center px-4 py-3 bg-slate-50 rounded-xl border border-slate-100">
              <Info className="w-3.5 h-3.5 text-slate-400" />
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest text-center">
                Confidential log verified for: <span className="text-indigo-600">{matchedEmployee?.name || '---'}</span>
              </p>
            </div>
          </form>
        </div>
      </div>
      <div className="mt-8 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest opacity-30">
        NA-RID(ATDC) Attendance Terminal Portal
      </div>
    </div>
  );
};

export default FeedbackPage;
