
import React, { useState, useEffect } from 'react';
import { DepartmentStats } from '../types';
import { Plus, Edit3, Trash2, Save, X, Settings as SettingsIcon, Database, AlertTriangle, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

interface SettingsDashboardProps {
  departments: DepartmentStats[];
  lines: DepartmentStats[];
  onUpdateDepartments: (data: DepartmentStats[]) => void;
  onUpdateLines: (data: DepartmentStats[]) => void;
}

const SettingsDashboard: React.FC<SettingsDashboardProps> = ({
  departments,
  lines,
  onUpdateDepartments,
  onUpdateLines,
}) => {
  const [activeTab, setActiveTab] = useState<'departments' | 'lines'>('departments');
  const [localItems, setLocalItems] = useState<DepartmentStats[]>([]);
  const [mode, setMode] = useState<'view' | 'edit' | 'delete'>('view');
  const [isAdding, setIsAdding] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  
  // Confirmation Modal State
  const [confirmation, setConfirmation] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'save' | 'delete' | 'add' | 'discard';
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', type: 'save', onConfirm: () => {} });

  // Sync local state with props when tab changes or mode changes back to view
  useEffect(() => {
    if (mode === 'view') {
      setLocalItems(activeTab === 'departments' ? departments : lines);
      setHasChanges(false);
    }
  }, [activeTab, departments, lines, mode]);

  const updateHandler = (newData: DepartmentStats[]) => {
    if (activeTab === 'departments') {
      onUpdateDepartments(newData);
    } else {
      onUpdateLines(newData);
    }
  };

  // New Item State
  const [newItem, setNewItem] = useState<Partial<DepartmentStats>>({
    name: '',
    totalManpower: 0,
    totalPresent: 0,
    totalAbsent: 0,
    attendanceRate: 0,
    attritionRate: 0,
    color: 'bg-blue-500'
  });

  // --- Actions with Confirmation ---

  const requestDelete = (id: string) => {
    const itemToDelete = localItems.find(item => item.id === id);
    const itemName = itemToDelete ? itemToDelete.name : 'this item';
    
    setConfirmation({
      isOpen: true,
      title: 'Confirm Delete',
      message: `Are you sure you want to delete "${itemName}"? This cannot be undone.`,
      type: 'delete',
      onConfirm: () => {
        const newData = localItems.filter(item => item.id !== id);
        updateHandler(newData);
        setConfirmation(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const requestAdd = () => {
    if (!newItem.name) return;
    setConfirmation({
      isOpen: true,
      title: 'Confirm Add',
      message: `Are you sure you want to add "${newItem.name}" to the list?`,
      type: 'add',
      onConfirm: () => {
        const id = Math.random().toString(36).substr(2, 9);
        const itemToAdd = {
          ...newItem,
          id,
        } as DepartmentStats;
        
        updateHandler([...localItems, itemToAdd]);
        
        setIsAdding(false);
        setNewItem({
            name: '',
            totalManpower: 0,
            totalPresent: 0,
            totalAbsent: 0,
            attendanceRate: 0,
            attritionRate: 0,
            color: 'bg-blue-500'
        });
        setConfirmation(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleSaveAll = () => {
    setConfirmation({
      isOpen: true,
      title: 'Save All Changes',
      message: 'All your modifications will be applied to the system database. Proceed?',
      type: 'save',
      onConfirm: () => {
        updateHandler(localItems);
        setMode('view');
        setHasChanges(false);
        setConfirmation(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleDiscardChanges = () => {
    setConfirmation({
      isOpen: true,
      title: 'Discard Changes',
      message: 'Are you sure you want to discard all your recent edits?',
      type: 'discard',
      onConfirm: () => {
        setLocalItems(activeTab === 'departments' ? departments : lines);
        setMode('view');
        setHasChanges(false);
        setConfirmation(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleLocalEditChange = (id: string, field: keyof DepartmentStats, value: any) => {
    setHasChanges(true);
    setLocalItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const toggleEditMode = () => {
    if (mode === 'edit') {
      if (hasChanges) {
        handleSaveAll();
      } else {
        setMode('view');
      }
    } else {
      setMode('edit');
      setIsAdding(false);
    }
  };

  const toggleDeleteMode = () => {
    setMode(mode === 'delete' ? 'view' : 'delete');
    setIsAdding(false);
  };

  const isStatsReadOnly = activeTab === 'departments';

  return (
    <div className="min-h-screen w-full p-4 md:p-8 pb-24 relative">
      
      {/* Confirmation Modal */}
      {confirmation.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setConfirmation(prev => ({ ...prev, isOpen: false }))}></div>
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-8 relative z-10 animate-in zoom-in-95 duration-200 border border-white">
            <div className="flex items-center gap-4 mb-6">
              {confirmation.type === 'delete' && <div className="p-4 bg-rose-100 text-rose-600 rounded-2xl"><AlertTriangle className="w-8 h-8" /></div>}
              {confirmation.type === 'save' && <div className="p-4 bg-blue-100 text-blue-600 rounded-2xl"><Save className="w-8 h-8" /></div>}
              {confirmation.type === 'add' && <div className="p-4 bg-emerald-100 text-emerald-600 rounded-2xl"><Plus className="w-8 h-8" /></div>}
              {confirmation.type === 'discard' && <div className="p-4 bg-slate-100 text-slate-600 rounded-2xl"><RotateCcw className="w-8 h-8" /></div>}
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">{confirmation.title}</h3>
            </div>
            
            <p className="text-slate-500 font-medium mb-10 leading-relaxed">
              {confirmation.message}
            </p>

            <div className="flex gap-4">
              <button 
                onClick={() => setConfirmation(prev => ({ ...prev, isOpen: false }))}
                className="flex-1 py-4 rounded-2xl font-bold text-slate-400 hover:bg-slate-50 transition-colors uppercase text-xs tracking-widest"
              >
                No
              </button>
              <button 
                onClick={confirmation.onConfirm}
                className={`flex-[2] py-4 rounded-2xl font-black text-white shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 uppercase text-xs tracking-widest ${
                  confirmation.type === 'delete' ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/20' : 
                  confirmation.type === 'save' ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20' :
                  confirmation.type === 'discard' ? 'bg-slate-800 hover:bg-slate-900 shadow-slate-900/20' :
                  'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto bg-white/95 backdrop-blur-3xl rounded-[3rem] shadow-2xl overflow-hidden border border-white">
        
        {/* Header */}
        <div className="p-8 bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-500/30">
              <SettingsIcon className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-slate-800 tracking-tight">System Configuration</h2>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] opacity-70">Manage Organizations & Units</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 justify-center">
            {mode === 'edit' ? (
              <div className="flex gap-2">
                <button 
                  onClick={handleDiscardChanges}
                  className="flex items-center gap-2 px-6 py-3 bg-white text-slate-500 border border-slate-200 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all"
                >
                  <XCircle className="w-4 h-4" /> Discard
                </button>
                <button 
                  onClick={handleSaveAll}
                  disabled={!hasChanges}
                  className={`flex items-center gap-2 px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg transition-all ${
                    hasChanges ? 'bg-blue-600 text-white shadow-blue-500/30 hover:bg-blue-700' : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                  }`}
                >
                  <Save className="w-4 h-4" /> Save Changes
                </button>
              </div>
            ) : mode === 'delete' ? (
               <button 
                onClick={toggleDeleteMode}
                className="flex items-center gap-2 px-6 py-3 bg-rose-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-rose-500/30 hover:bg-rose-700 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" /> Exit Purge Mode
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => { setIsAdding(true); setMode('view'); }}
                  className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:bg-emerald-700 transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4" /> Add {activeTab === 'departments' ? 'Department' : 'Unit'}
                </button>
                <button
                  onClick={toggleEditMode}
                  className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-slate-800 transition-all active:scale-95"
                >
                  <Edit3 className="w-4 h-4" /> Edit Database
                </button>
                <button
                  onClick={toggleDeleteMode}
                  className="flex items-center gap-2 px-4 py-3 bg-rose-100 text-rose-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-200 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-50/30">
          <button
            onClick={() => { setActiveTab('departments'); setIsAdding(false); }}
            className={`flex-1 py-5 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'departments' ? 'bg-white text-blue-600 border-b-4 border-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Departments
          </button>
          <button
            onClick={() => { setActiveTab('lines'); setIsAdding(false); }}
            className={`flex-1 py-5 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'lines' ? 'bg-white text-blue-600 border-b-4 border-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Production Units
          </button>
        </div>

        {/* Content Area */}
        <div className="p-8">
          
          {/* Add Form */}
          {isAdding && (
            <div className="mb-10 bg-indigo-50/50 border border-indigo-100 p-8 rounded-3xl animate-in fade-in slide-in-from-top-4">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg"><Plus className="w-5 h-5" /></div>
                   <h3 className="font-black text-indigo-900 uppercase text-xs tracking-widest">Add New {activeTab === 'departments' ? 'Department' : 'Production Unit'}</h3>
                </div>
                <button onClick={() => setIsAdding(false)} className="p-2 text-indigo-300 hover:text-indigo-600"><X className="w-6 h-6" /></button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Display Name</label>
                  <input 
                    type="text" placeholder="Enter name..." className="w-full p-4 rounded-xl border border-indigo-100 bg-white outline-none focus:ring-4 focus:ring-indigo-100 transition-all font-bold"
                    value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Personnel Strength</label>
                  <input 
                    type="number" className="w-full p-4 rounded-xl border border-indigo-100 bg-white outline-none focus:ring-4 focus:ring-indigo-100 transition-all font-bold"
                    value={newItem.totalManpower}
                    onChange={e => setNewItem({...newItem, totalManpower: Number(e.target.value)})}
                  />
                </div>
                 <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Color Identity</label>
                  <select 
                    className="w-full p-4 rounded-xl border border-indigo-100 bg-white outline-none focus:ring-4 focus:ring-indigo-100 transition-all font-bold"
                    value={newItem.color}
                    onChange={e => setNewItem({...newItem, color: e.target.value})}
                  >
                    <option value="bg-blue-500">Corporate Blue</option>
                    <option value="bg-emerald-500">Eco Emerald</option>
                    <option value="bg-rose-500">Warning Rose</option>
                    <option value="bg-indigo-500">Tech Indigo</option>
                    <option value="bg-amber-500">Alert Amber</option>
                    <option value="bg-purple-500">Deep Purple</option>
                  </select>
                </div>
              </div>
              <div className="mt-8 flex justify-end">
                <button 
                  onClick={requestAdd}
                  className="px-10 py-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-200 font-black text-[10px] uppercase tracking-widest flex items-center gap-3 transition-all active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" /> Add to Database
                </button>
              </div>
            </div>
          )}

          {/* List */}
          <div className="space-y-6">
            {localItems.map((item) => (
              <div key={item.id} className={`flex flex-col md:flex-row items-stretch gap-6 p-6 rounded-[2rem] border transition-all duration-300 ${
                mode === 'edit' ? 'bg-amber-50/30 border-amber-200 shadow-xl ring-1 ring-amber-100' : 
                mode === 'delete' ? 'bg-rose-50/30 border-rose-200 shadow-xl' :
                'bg-white border-slate-50 shadow-sm'
              }`}>
                
                <div className="flex items-center justify-center">
                  {mode === 'delete' ? (
                    <button 
                      onClick={() => requestDelete(item.id)}
                      className="p-4 bg-rose-500 text-white rounded-2xl hover:bg-rose-600 shadow-lg shadow-rose-200 transition-all"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  ) : (
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black shadow-lg ${item.color}`}>
                       {item.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                </div>

                {mode === 'edit' ? (
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div className="col-span-full lg:col-span-2">
                       <label className="text-[9px] font-black text-amber-500 uppercase tracking-widest mb-1 block">Entity Name</label>
                       <input 
                        type="text" 
                        value={item.name} 
                        onChange={(e) => handleLocalEditChange(item.id, 'name', e.target.value)} 
                        className="w-full p-2.5 bg-white border border-amber-200 rounded-xl font-black text-slate-800 outline-none focus:ring-4 focus:ring-amber-100" 
                       />
                    </div>
                    
                    <div>
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Strength</label>
                      <input 
                        type="number" 
                        value={item.totalManpower} 
                        onChange={(e) => handleLocalEditChange(item.id, 'totalManpower', Number(e.target.value))} 
                        disabled={isStatsReadOnly}
                        className={`w-full p-2.5 border rounded-xl font-bold ${isStatsReadOnly ? 'bg-slate-100/50 text-slate-400 cursor-not-allowed border-slate-100' : 'bg-white border-amber-100 outline-none'}`} 
                      />
                    </div>
                    
                    <div>
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Present</label>
                      <input 
                        type="number" 
                        value={item.totalPresent} 
                        onChange={(e) => handleLocalEditChange(item.id, 'totalPresent', Number(e.target.value))} 
                        disabled={isStatsReadOnly}
                        className={`w-full p-2.5 border rounded-xl font-bold ${isStatsReadOnly ? 'bg-slate-100/50 text-slate-400 cursor-not-allowed border-slate-100' : 'bg-white border-amber-100 outline-none'}`}
                      />
                    </div>
                    
                    <div>
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Att. %</label>
                      <input 
                        type="number" 
                        value={item.attendanceRate} 
                        onChange={(e) => handleLocalEditChange(item.id, 'attendanceRate', Number(e.target.value))} 
                        disabled={isStatsReadOnly}
                        className={`w-full p-2.5 border rounded-xl font-bold ${isStatsReadOnly ? 'bg-slate-100/50 text-slate-400 cursor-not-allowed border-slate-100' : 'bg-white border-amber-100 outline-none'}`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 items-center">
                    <div className="col-span-2">
                      <h4 className="text-xl font-black text-slate-900 tracking-tight">{item.name}</h4>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{activeTab === 'departments' ? 'Organization Division' : 'Production Floor Unit'}</p>
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Strength</div>
                      <div className="font-black text-slate-800 text-lg">{item.totalManpower}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Present</div>
                      <div className="font-black text-emerald-600 text-lg">{item.totalPresent}</div>
                    </div>
                     <div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Attendance</div>
                      <div className="font-black text-blue-600 text-lg">{item.attendanceRate}%</div>
                    </div>
                     <div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Attrition</div>
                      <div className="font-black text-rose-500 text-lg">{item.attritionRate}%</div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsDashboard;
