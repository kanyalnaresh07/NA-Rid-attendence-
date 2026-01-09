
import React, { useState } from 'react';
import { RoleType, Employee } from '../types';
import { CREDENTIALS, ROLES } from '../constants';
import { ArrowRight, UserCircle2, ShieldAlert, Fingerprint, Lock, Activity, ShieldCheck } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (username: string, role: RoleType, userId: string) => void;
  employees: Employee[];
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, employees }) => {
  const [selectedRole, setSelectedRole] = useState<RoleType>('Admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      if (!username || !password) {
        setError('Credentials required.');
        setIsSubmitting(false);
        return;
      }
      const staticCreds = CREDENTIALS[selectedRole];
      if (username.trim().toLowerCase() === staticCreds.username.toLowerCase() && password === staticCreds.password) {
        onLoginSuccess(username, selectedRole, selectedRole === 'Guest' ? 'EMP001' : 'ADMIN_AUTH');
        return;
      }
      if (selectedRole === 'User' || selectedRole === 'Guest') {
        const employee = employees.find(emp => emp.empId.toLowerCase() === username.trim().toLowerCase());
        if (!employee) {
          setError('Profile not found.');
          setIsSubmitting(false);
          return;
        }
        if (password === username.trim() + '123' || password === '123456') {
          onLoginSuccess(employee.name, selectedRole, employee.empId);
        } else {
          setError('Security mismatch.');
          setIsSubmitting(false);
        }
      } else {
        setError('Access restricted.');
        setIsSubmitting(false);
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4">
      <div className="w-full max-w-md sm:max-w-lg animate-zoom-in">
        <div className="glass-card rounded-[2.5rem] p-8 sm:p-12 shadow-2xl border border-white/20">
          <div className="flex flex-col items-center mb-10">
            <div className="w-20 h-20 bg-slate-950 rounded-2xl flex items-center justify-center text-white shadow-2xl relative border border-white/10 mb-6">
              <Fingerprint className="w-10 h-10 text-blue-400" />
              <ShieldCheck className="absolute -bottom-1 -right-1 w-6 h-6 text-emerald-500 bg-slate-950 rounded-full border-2 border-slate-950" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter text-center leading-tight">
              NA-RID(ATDC) <br />
              <span className="text-blue-600 text-2xl">Attendance Terminal</span>
            </h2>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-2 mt-2">
              <Activity className="w-3 h-3 text-blue-500" /> Secure Terminal
            </p>
          </div>

          <div className="flex p-1.5 bg-slate-100 rounded-2xl mb-8 border border-white shadow-inner">
            {ROLES.map((role) => (
              <button
                key={role}
                onClick={() => { setSelectedRole(role); setError(''); }}
                className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all uppercase tracking-widest ${
                  selectedRole === role ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2 flex items-center gap-2">
                <UserCircle2 className="w-4 h-4 text-blue-500" /> Authorized ID
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ENTER ID"
                className="w-full px-6 py-4 rounded-xl cyber-input font-black text-slate-800 outline-none uppercase tracking-tight"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2 flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-500" /> Access Key
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-6 py-4 rounded-xl cyber-input font-black text-slate-800 outline-none tracking-[0.3em]"
              />
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-[10px] font-black text-center flex items-center justify-center gap-2 uppercase tracking-widest animate-zoom-in">
                <ShieldAlert className="w-4 h-4" /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-5 rounded-xl bg-slate-950 text-white font-black text-[11px] uppercase tracking-[0.4em] shadow-xl hover:bg-blue-600 transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              {isSubmitting ? 'VERIFYING...' : 'INITIALIZE SESSION'}
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
