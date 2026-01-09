
import { DepartmentStats, RoleType, Employee } from './types';

export const CREDENTIALS = {
  Admin: { username: 'Adminnaresh', password: 'naresh@123' },
  User: { username: 'User', password: '123456' },
  Guest: { username: 'Guest', password: '123456' }
};

export const DEPARTMENT_DATA: DepartmentStats[] = [
  { id: '1', name: 'FATP', totalManpower: 0, totalPresent: 0, totalAbsent: 0, attendanceRate: 0, attritionRate: 0, color: 'bg-blue-500' },
  { id: '2', name: 'MI', totalManpower: 0, totalPresent: 0, totalAbsent: 0, attendanceRate: 0, attritionRate: 0, color: 'bg-emerald-500' },
  { id: '3', name: 'SMT', totalManpower: 0, totalPresent: 0, totalAbsent: 0, attendanceRate: 0, attritionRate: 0, color: 'bg-purple-500' },
  { id: '4', name: 'AI', totalManpower: 0, totalPresent: 0, totalAbsent: 0, attendanceRate: 0, attritionRate: 0, color: 'bg-rose-500' }
];

export const FATP_LINE_DATA: DepartmentStats[] = [
  { id: 'l1', name: 'SET Top Box', totalManpower: 0, totalPresent: 0, totalAbsent: 0, attendanceRate: 0, attritionRate: 0, color: 'bg-indigo-500' },
  { id: 'l2', name: 'I-Triangle', totalManpower: 0, totalPresent: 0, totalAbsent: 0, attendanceRate: 0, attritionRate: 0, color: 'bg-cyan-500' },
  { id: 'l3', name: 'ONT Hisense', totalManpower: 0, totalPresent: 0, totalAbsent: 0, attendanceRate: 0, attritionRate: 0, color: 'bg-sky-500' },
  { id: 'l4', name: 'Tejas PAM', totalManpower: 0, totalPresent: 0, totalAbsent: 0, attendanceRate: 0, attritionRate: 0, color: 'bg-blue-600' }
];

export const INITIAL_EMPLOYEES: Employee[] = [
  { id: '1', name: 'GAUTAM', empId: 'K001', department: 'FATP', line: 'SET Top Box', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '2', name: 'PAWAN', empId: 'K002', department: 'FATP', line: 'SET Top Box', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '3', name: 'JITENDRA', empId: 'K003', department: 'FATP', line: 'SET Top Box', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '4', name: 'SACHIN', empId: 'K004', department: 'FATP', line: 'SET Top Box', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '5', name: 'SHIVAJEET', empId: 'K005', department: 'FATP', line: 'I-Triangle', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '6', name: 'RAMLAKHAN', empId: 'K006', department: 'FATP', line: 'I-Triangle', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '7', name: 'ANIL KUMAR', empId: 'K007', department: 'FATP', line: 'I-Triangle', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '8', name: 'PARVENDRA', empId: 'K008', department: 'FATP', line: 'I-Triangle', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '9', name: 'PAWAN', empId: 'K009', department: 'FATP', line: 'I-Triangle', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '10', name: 'PIYUSH', empId: 'K010', department: 'FATP', line: 'Tejas PAM', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '11', name: 'NIKHIL', empId: 'K011', department: 'FATP', line: 'Tejas PAM', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '12', name: 'GOPAL', empId: 'K012', department: 'FATP', line: 'Tejas PAM', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '13', name: 'PRANAV', empId: 'K013', department: 'FATP', line: 'Tejas PAM', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '14', name: 'SHUBHAM', empId: 'K014', department: 'FATP', line: 'Tejas PAM', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '15', name: 'VIJAY', empId: 'K015', department: 'FATP', line: 'ONT Hisense', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '16', name: 'MUKESH', empId: 'K016', department: 'FATP', line: 'ONT Hisense', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '17', name: 'BRIJESH', empId: 'K017', department: 'FATP', line: 'ONT Hisense', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '18', name: 'DHRAM SINGH', empId: 'K018', department: 'FATP', line: 'ONT Hisense', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
  { id: '19', name: 'SANDEEP', empId: 'K019', department: 'FATP', line: 'ONT Hisense', inTime: '', outTime: '', otTime: '', status: 'Absent', employmentStatus: 'Active' },
];

export const ROLES: RoleType[] = ['Admin', 'User', 'Guest'];
