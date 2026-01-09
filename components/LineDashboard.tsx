
import React from 'react';
import { DepartmentStats } from '../types';
import DepartmentCard from './DepartmentCard';
import CreativeClock from './CreativeClock';
import { Layers } from 'lucide-react';

interface LineDashboardProps {
  deptName: string;
  data: DepartmentStats[];
  onLineClick: (lineName: string) => void;
}

const LineDashboard: React.FC<LineDashboardProps> = ({ deptName, data, onLineClick }) => {
  return (
    <div className="min-h-screen w-full p-4 md:p-8 overflow-y-auto pb-24">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto mb-8 bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-xl flex flex-col lg:flex-row justify-between items-center gap-6 border border-white/20">
        
        {/* Left: Branding */}
        <div className="flex items-center gap-5 w-full lg:w-auto">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-4 rounded-2xl text-white shadow-lg shadow-indigo-500/30">
            <Layers className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
              Line Attendance Summary
            </h1>
            <p className="text-slate-500 font-medium mt-1">
              Detailed Breakdown for <span className="text-indigo-600 font-bold">{deptName}</span>
            </p>
          </div>
        </div>
        
        {/* Right: Clock */}
        <div className="flex flex-col md:flex-row items-center gap-6 w-full lg:w-auto">
          <CreativeClock />
        </div>
      </div>

      {/* Grid Content */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {data.map((line) => (
          <DepartmentCard 
            key={line.id} 
            data={line} 
            onClick={() => onLineClick(line.name)}
          />
        ))}
      </div>
    </div>
  );
};

// Fixed: Added missing default export
export default LineDashboard;
