
import React, { useState, useMemo, useEffect } from 'react';
import SplashScreen from './components/SplashScreen';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import LineDashboard from './components/LineDashboard';
import NavigationMenu from './components/NavigationMenu';
import SettingsDashboard from './components/SettingsDashboard';
import AttendanceScanner from './components/AttendanceScanner';
import ManpowerManagement from './components/ManpowerManagement';
import AttendanceReport from './components/AttendanceReport';
import PersonalDashboard from './components/PersonalDashboard';
import ManpowerDashboard from './components/ManpowerDashboard';
import DailyAttendance from './components/DailyAttendance';
import AttendanceInquiry from './components/AttendanceInquiry';
import FeedbackPage from './components/FeedbackPage';
import LeaveManagement from './components/LeaveManagement';
import AnnouncementHub from './components/AnnouncementHub';
import { UserSession, RoleType, DepartmentStats, Employee, AttendanceRecord } from './types';
import { DEPARTMENT_DATA, FATP_LINE_DATA, INITIAL_EMPLOYEES } from './constants';
import { subscribeToAttendance, getDatabaseMode } from './firebaseService';
import { ChevronLeft, Info, Cloud, HardDrive, Menu, X } from 'lucide-react';

const App: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [showSplash, setShowSplash] = useState(true);
  const [isSynced, setIsSynced] = useState(false);
  const [dbMode, setDbMode] = useState<'Cloud' | 'Local'>('Local');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const [deptList, setDeptList] = useState<DepartmentStats[]>(DEPARTMENT_DATA);
  const [lineList, setLineList] = useState<DepartmentStats[]>(FATP_LINE_DATA);
  
  const [selectedLine, setSelectedLine] = useState<string>('');
  const [session, setSession] = useState<UserSession>({ username: '', userId: '', role: 'Guest', isAuthenticated: false });
  const [currentView, setCurrentView] = useState<string>('dashboard');

  useEffect(() => {
    const splashTimer = setTimeout(() => setShowSplash(false), 2000);
    setDbMode(getDatabaseMode());
    const unsubscribe = subscribeToAttendance((records) => {
      setAttendanceRecords(records);
      setIsSynced(true);
    });
    return () => {
      clearTimeout(splashTimer);
      unsubscribe();
    };
  }, []);

  const dynamicDepartments = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayRecords = attendanceRecords.filter(r => r.date === todayStr);

    return deptList.map(dept => {
      const allDeptEmployees = employees.filter(e => e.department === dept.name);
      const activeDeptEmployees = allDeptEmployees.filter(e => e.employmentStatus === 'Active');
      const resignedCount = allDeptEmployees.filter(e => e.employmentStatus === 'Resigned').length;
      const presentCount = todayRecords.filter(r => 
        activeDeptEmployees.some(e => e.empId === r.empId) && r.status === 'Present'
      ).length;
      const totalActive = activeDeptEmployees.length;
      const totalOverall = allDeptEmployees.length;
      const absent = totalActive - presentCount;
      const attRate = totalActive > 0 ? (presentCount / totalActive) * 100 : 0;
      const attrition = totalOverall > 0 ? (resignedCount / totalOverall) * 100 : 0;
      return {
        ...dept,
        totalManpower: totalActive,
        totalPresent: presentCount,
        totalAbsent: absent,
        attendanceRate: parseFloat(attRate.toFixed(1)),
        attritionRate: parseFloat(attrition.toFixed(1))
      };
    });
  }, [employees, attendanceRecords, deptList]);

  const dynamicLines = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayRecords = attendanceRecords.filter(r => r.date === todayStr);
    return lineList.map(line => {
      const allLineEmployees = employees.filter(e => e.line === line.name);
      const activeLineEmployees = allLineEmployees.filter(e => e.line === line.name && e.employmentStatus === 'Active');
      const resignedCount = allLineEmployees.filter(e => e.line === line.name && e.employmentStatus === 'Resigned').length;
      const presentCount = todayRecords.filter(r => 
        activeLineEmployees.some(e => e.empId === r.empId) && r.status === 'Present'
      ).length;
      const totalActive = activeLineEmployees.length;
      const totalOverall = allLineEmployees.length;
      const absent = totalActive - presentCount;
      const attRate = totalActive > 0 ? (presentCount / totalActive) * 100 : 0;
      const attrition = totalOverall > 0 ? (resignedCount / totalOverall) * 100 : 0;
      return {
        ...line,
        totalManpower: totalActive,
        totalPresent: presentCount,
        totalAbsent: absent,
        attendanceRate: parseFloat(attRate.toFixed(1)),
        attritionRate: parseFloat(attrition.toFixed(1))
      };
    });
  }, [employees, attendanceRecords, lineList]);

  const handleLoginSuccess = (username: string, role: RoleType, userId: string) => {
    setSession({ username, userId, role, isAuthenticated: true });
    if (role === 'User') {
      setSelectedLine('General Terminal');
      setCurrentView('attendance_check');
    } else if (role === 'Guest') {
      setCurrentView('announcements');
    } else {
      setCurrentView('dashboard');
    }
  };

  const handleLogout = () => {
    setSession({ username: '', userId: '', role: 'Guest', isAuthenticated: false });
    setCurrentView('dashboard');
    setIsMenuOpen(false);
  };

  const handleNavigation = (view: string) => {
    const userRestricted = session.role === 'User' && !['scanner_view', 'attendance_check', 'leave_management', 'announcements', 'personal_dashboard', 'contact'].includes(view);
    const guestRestricted = session.role === 'Guest' && !['attendance_check', 'announcements', 'contact'].includes(view);
    if (userRestricted || guestRestricted) return;
    if (view === 'scanner_view' && !selectedLine) setSelectedLine('General Terminal');
    setCurrentView(view);
    setIsMenuOpen(false);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <AdminDashboard username={session.username} data={dynamicDepartments} onDepartmentClick={(d) => { if (session.role === 'Admin' && d === 'FATP') setCurrentView('fatp_details'); }} />;
      case 'leave_management':
        return <LeaveManagement session={session} employees={employees} />;
      case 'announcements':
        return <AnnouncementHub session={session} />;
      case 'manpower_dashboard':
        return <ManpowerDashboard employees={employees} records={attendanceRecords} departments={dynamicDepartments} lines={dynamicLines} />;
      case 'personal_dashboard':
        return <PersonalDashboard session={session} records={attendanceRecords} />;
      case 'daily_attendance':
        return <DailyAttendance records={attendanceRecords} departments={dynamicDepartments} />;
      case 'fatp_details':
        return <LineDashboard deptName="FATP" data={dynamicLines} onLineClick={() => { if (session.role === 'Admin') setCurrentView('daily_attendance'); }} />;
      case 'scanner_view':
        return <AttendanceScanner lineName={selectedLine} employees={employees} records={attendanceRecords} onUpdateRecords={setAttendanceRecords} />;
      case 'manpower':
        return <ManpowerManagement employees={employees} records={attendanceRecords} onUpdateEmployees={setEmployees} linesData={dynamicLines} onNavigateToAttendance={() => setCurrentView('attendance')} />;
      case 'attendance':
        return <AttendanceReport records={attendanceRecords} />;
      case 'attendance_check':
        return <AttendanceInquiry employees={employees} records={attendanceRecords} />;
      case 'settings':
        return <SettingsDashboard departments={dynamicDepartments} lines={dynamicLines} onUpdateDepartments={setDeptList} onUpdateLines={setLineList} />;
      case 'contact':
        return <FeedbackPage session={session} employees={employees} />;
      default:
        return <div className="p-10 text-white font-bold text-center">Unauthorized Access</div>;
    }
  };

  return (
    <div className="min-h-screen w-full relative flex flex-col bg-slate-900 overflow-x-hidden">
      {showSplash && <SplashScreen />}
      
      <div className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1470&q=80')" }}>
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[6px]"></div>
      </div>

      {session.isAuthenticated && !showSplash && (
        <>
          <NavigationMenu 
            onNavigate={handleNavigation} 
            currentView={currentView} 
            onLogout={handleLogout} 
            role={session.role} 
            username={session.username}
            isOpen={isMenuOpen}
            setIsOpen={setIsMenuOpen}
          />
          
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="fixed top-3 left-3 z-[60] lg:hidden p-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl shadow-lg text-white active:scale-95 transition-all"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <div className="fixed top-3 right-3 z-[60] flex items-center gap-2 px-3 py-1.5 bg-slate-900/50 backdrop-blur-xl border border-white/20 rounded-full shadow-lg">
            {dbMode === 'Cloud' ? (
              <Cloud className={`w-3 h-3 ${isSynced ? 'text-emerald-400' : 'text-amber-400 animate-pulse'}`} />
            ) : (
              <HardDrive className="w-3 h-3 text-indigo-400" />
            )}
            <span className="text-[8px] font-black text-white uppercase tracking-wider">{isSynced ? 'LIVE' : 'SYNC'} • {dbMode}</span>
          </div>
        </>
      )}

      <main className={`flex-1 relative z-10 w-full transition-all duration-300 ${session.isAuthenticated && !showSplash ? 'lg:pl-64' : ''}`}>
        {session.isAuthenticated && !showSplash && currentView !== 'dashboard' && session.role === 'Admin' && (
          <button 
            onClick={() => setCurrentView('dashboard')} 
            className="fixed bottom-4 right-4 z-[60] flex items-center gap-2 px-6 py-3 bg-white/95 backdrop-blur-xl border border-white/40 text-slate-900 font-black rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all uppercase text-[10px] tracking-widest"
          >
            <ChevronLeft className="w-4 h-4 text-blue-600" /> Admin
          </button>
        )}
        <div className="w-full min-h-screen">
          {!showSplash && (
            !session.isAuthenticated ? (
              <Login onLoginSuccess={handleLoginSuccess} employees={employees} />
            ) : (
              <div key={currentView} className="w-full animate-fade-in-up">
                {renderContent()}
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
