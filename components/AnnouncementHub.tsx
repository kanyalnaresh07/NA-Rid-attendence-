
import React, { useState } from 'react';
import { BellRing, ShieldAlert, Zap, MessageSquare, History, Plus, Megaphone, CheckCircle2, MoreVertical, XCircle, Trash2, Speaker, ShieldCheck } from 'lucide-react';
import { Announcement, UserSession } from '../types';

interface AnnouncementHubProps {
  session: UserSession;
}

const AnnouncementHub: React.FC<AnnouncementHubProps> = ({ session }) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([
    { id: '1', title: 'Shift Rotation Update - Q4', content: 'Starting Oct 1st, Shift A and B will rotate every 15 days instead of 30. Please coordinate with your line supervisors.', priority: 'High', category: 'Policy', postedAt: '2024-09-20', author: 'HR-Admin' },
    { id: '2', title: 'Safety Gear Compliance', content: 'Strict adherence to ESD safety gear is mandatory on the floor. Random audits will be performed daily.', priority: 'Medium', category: 'Safety', postedAt: '2024-09-18', author: 'Floor-Manager' },
  ]);
  const [isPosting, setIsPosting] = useState(false);
  const [newPost, setNewPost] = useState<Partial<Announcement>>({
    title: '', content: '', priority: 'Medium', category: 'General'
  });

  const isAdmin = session.role === 'Admin';

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    const post: Announcement = {
      id: Math.random().toString(36).substr(2, 9),
      title: newPost.title || '',
      content: newPost.content || '',
      priority: newPost.priority || 'Medium',
      category: newPost.category || 'General',
      postedAt: new Date().toISOString().split('T')[0],
      author: session.username
    };
    setAnnouncements([post, ...announcements]);
    setIsPosting(false);
    setNewPost({ title: '', content: '', priority: 'Medium', category: 'General' });
  };

  const deletePost = (id: string) => {
    if (confirm('Delete this announcement permanently?')) {
      setAnnouncements(announcements.filter(a => a.id !== id));
    }
  };

  return (
    <div className="min-h-screen w-full p-4 md:p-6 pb-24 animate-fade-in-up">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header Hero - More Compact */}
        <div className="bg-white/95 backdrop-blur-3xl rounded-3xl p-6 sm:p-8 shadow-xl border border-white flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="flex items-center gap-4">
             <div className="p-4 bg-rose-500 text-white rounded-2xl shadow-lg shadow-rose-500/20 animate-ring-pulse">
               <Megaphone className="w-6 h-6" />
             </div>
             <div>
               <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight leading-none">Announcement Hub</h1>
               <p className="text-slate-400 font-bold uppercase tracking-widest text-[8px] mt-1.5">Official Communications Channel</p>
             </div>
           </div>

           {isAdmin && (
             <button 
              onClick={() => setIsPosting(true)}
              className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] shadow-xl hover:bg-slate-800 transition-all active:scale-95 flex items-center gap-2"
             >
               <Plus className="w-4 h-4" /> Broadcast
             </button>
           )}
        </div>

        {isPosting && (
          <div className="bg-slate-900 p-8 rounded-3xl text-white animate-in zoom-in-95 duration-300 border border-white/10">
            <div className="flex justify-between items-center mb-8">
               <h3 className="text-lg font-black uppercase tracking-widest text-emerald-400">Compose Broadcast</h3>
               <button onClick={() => setIsPosting(false)} className="p-2 text-white/30 hover:text-white"><XCircle className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handlePost} className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-3">Subject Title</label>
                     <input 
                      type="text" required
                      value={newPost.title}
                      onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                      className="w-full p-4 bg-white/5 border border-white/10 rounded-xl font-bold outline-none focus:border-emerald-500 transition-all text-sm"
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-3">Priority Protocol</label>
                     <select 
                      value={newPost.priority}
                      onChange={(e) => setNewPost({...newPost, priority: e.target.value as any})}
                      className="w-full p-4 bg-white/5 border border-white/10 rounded-xl font-bold outline-none focus:border-emerald-500 text-sm"
                     >
                        <option value="Low">Low Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="High">Emergency / High</option>
                     </select>
                  </div>
               </div>
               <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-3">Message Content</label>
                  <textarea 
                    rows={4} required
                    value={newPost.content}
                    onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                    className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl font-bold outline-none focus:border-emerald-500 resize-none text-sm leading-relaxed"
                  />
               </div>
               <div className="flex justify-end pt-2">
                  <button type="submit" className="px-10 py-4 bg-emerald-600 text-white rounded-2xl font-black text-[9px] uppercase tracking-[0.3em] shadow-xl hover:bg-emerald-700 transition-all active:scale-95">Release Directive</button>
               </div>
            </form>
          </div>
        )}

        {/* Announcements List - Optimized for reading */}
        <div className="space-y-4">
           {announcements.length === 0 ? (
             <div className="py-24 text-center opacity-10">
                <BellRing className="w-16 h-16 mx-auto mb-4" />
                <p className="font-black text-xl uppercase tracking-tighter">No Active Directives</p>
             </div>
           ) : (
             announcements.map((ann, i) => (
               <div key={i} className="bg-white/95 backdrop-blur-md rounded-2xl p-6 sm:p-8 shadow-lg border border-white group animate-fade-in-up transition-all hover:shadow-xl" style={{animationDelay: `${i * 0.1}s`}}>
                  <div className="flex justify-between items-start mb-5">
                     <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl shadow-md flex-shrink-0 ${
                          ann.priority === 'High' ? 'bg-rose-500 text-white' : 
                          ann.priority === 'Medium' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-500'
                        }`}>
                           {ann.priority === 'High' ? <ShieldAlert className="w-5 h-5" /> : <Speaker className="w-5 h-5" />}
                        </div>
                        <div>
                           <div className="flex items-center gap-2 mb-1">
                              <span className={`px-2 py-0.5 rounded-full text-[7px] font-black uppercase tracking-widest border ${
                                ann.priority === 'High' ? 'bg-rose-50 border-rose-100 text-rose-600' : 'bg-slate-50 border-slate-100 text-slate-400'
                              }`}>
                                {ann.priority}
                              </span>
                              <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">• {ann.category}</span>
                           </div>
                           <h3 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight leading-tight">{ann.title}</h3>
                        </div>
                     </div>
                     {isAdmin && (
                       <button onClick={() => deletePost(ann.id)} className="p-2 text-slate-200 hover:text-rose-500 transition-colors">
                          <Trash2 className="w-5 h-5" />
                       </button>
                     )}
                  </div>

                  <div className="space-y-6">
                     <p className="text-slate-600 font-medium text-sm sm:text-base leading-relaxed">
                        {ann.content}
                     </p>

                     <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-slate-50">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-400 text-[9px]">{ann.author.slice(0, 1).toUpperCase()}</div>
                           <div>
                              <p className="text-[10px] font-black text-slate-800 tracking-tight leading-none">{ann.author}</p>
                              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">{ann.postedAt}</p>
                           </div>
                        </div>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-50 text-slate-500 rounded-xl font-black text-[8px] uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all active:scale-95 group border border-slate-100">
                           Acknowledge <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 group-hover:text-white" />
                        </button>
                     </div>
                  </div>
               </div>
             ))
           )}
        </div>

        <div className="text-center pt-12 pb-10">
           <div className="inline-flex items-center gap-3 text-slate-300 font-black text-[8px] uppercase tracking-[0.5em] border-t border-slate-100 pt-6 w-full justify-center">
              <ShieldCheck className="w-3 h-3" /> Record Integrity High
           </div>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementHub;
