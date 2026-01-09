export type RoleType = 'Admin' | 'User' | 'Guest';

export interface UserSession {
  username: string;
  userId: string;
  role: RoleType;
  isAuthenticated: boolean;
}

export interface DepartmentStats {
  id: string;
  name: string;
  totalManpower: number;
  totalPresent: number;
  totalAbsent: number;
  attendanceRate: number;
  attritionRate: number;
  color: string;
}

export interface Employee {
  id: string;
  name: string;
  empId: string;
  department: string;
  line: string;
  inTime: string;
  outTime: string;
  otTime: string;
  status: 'Present' | 'Absent';
  employmentStatus: 'Active' | 'Resigned';
}

export interface AttendanceRecord {
  id: string;
  date: string;
  empId: string;
  name: string;
  department: string;
  line: string;
  inTime: string;
  outTime: string;
  shift: 'A' | 'B';
  otHours: string;
  status: 'Present' | 'Absent';
}

export interface LeaveRequest {
  id: string;
  empId: string;
  name: string;
  type: 'Casual' | 'Sick' | 'Earned' | 'Emergency';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: 'Low' | 'Medium' | 'High';
  category: 'General' | 'Policy' | 'Safety' | 'Event';
  postedAt: string;
  author: string;
}

export interface AIInsight {
  id: string;
  title: string;
  description: string;
  impact: 'Positive' | 'Negative' | 'Neutral';
  suggestion: string;
}