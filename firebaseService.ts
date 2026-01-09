
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getDatabase, ref, set, onValue, off, Database } from 'firebase/database';
import { AttendanceRecord } from './types';

// Validated Firebase Credentials
const firebaseConfig = {
  apiKey: "AIzaSyCvTn96YfhBANC4YEJQv2P5XdzvyFTTmXs",
  authDomain: "na-rid-atdc.firebaseapp.com",
  databaseURL: "https://na-rid-atdc-default-rtdb.firebaseio.com",
  projectId: "na-rid-atdc",
  storageBucket: "na-rid-atdc.firebasestorage.app",
  messagingSenderId: "231626773204",
  appId: "1:231626773204:web:c471ed3d360fc9c1f5a141",
  measurementId: "G-EMYZYNBP12"
};

let db: Database | null = null;
let useFallback = false;

// Initialize Firebase once with enhanced error handling
const initializeFirebase = () => {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    // Use the initialized app to get the database instance
    // Passing the app instance is the standard way to ensure the service is linked
    db = getDatabase(app);
    
    if (!db) {
      throw new Error("Database instance could not be created");
    }
  } catch (error) {
    console.warn("Firebase Cloud Database unavailable, switching to Local Mode:", error);
    useFallback = true;
    db = null;
  }
};

initializeFirebase();

/**
 * LocalStorage Fallback Helper
 */
const getLocalAttendance = (): AttendanceRecord[] => {
  try {
    const data = localStorage.getItem('na_rid_attendance_local');
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

const saveLocalAttendance = (records: AttendanceRecord[]) => {
  localStorage.setItem('na_rid_attendance_local', JSON.stringify(records));
};

/**
 * Saves a new attendance record or updates an existing one
 */
export const saveAttendanceRecord = async (record: AttendanceRecord) => {
  // If we are in fallback mode or DB failed to initialize, use LocalStorage
  if (useFallback || !db) {
    const records = getLocalAttendance();
    const index = records.findIndex(r => r.id === record.id);
    if (index !== -1) {
      records[index] = record;
    } else {
      records.push(record);
    }
    saveLocalAttendance(records);
    // Notify the app of the local change
    window.dispatchEvent(new CustomEvent('local-attendance-update', { detail: records }));
    return { success: true, mode: 'local' };
  }

  try {
    const attendanceRef = ref(db, 'attendance/' + record.id);
    await set(attendanceRef, record);
    return { success: true, mode: 'cloud' };
  } catch (error: any) {
    console.error("Firebase Save Error, falling back to local:", error);
    // On error, save locally as a safety measure
    const records = getLocalAttendance();
    const index = records.findIndex(r => r.id === record.id);
    if (index !== -1) records[index] = record;
    else records.push(record);
    saveLocalAttendance(records);
    window.dispatchEvent(new CustomEvent('local-attendance-update', { detail: records }));
    return { success: false, error, mode: 'local' };
  }
};

/**
 * Listens for real-time changes
 */
export const subscribeToAttendance = (callback: (records: AttendanceRecord[]) => void) => {
  // Always provide initial data from local storage to ensure UI is never empty while loading
  const localData = getLocalAttendance();
  callback(localData);

  if (useFallback || !db) {
    const handleLocalUpdate = (e: any) => callback(e.detail);
    window.addEventListener('local-attendance-update', handleLocalUpdate);
    return () => window.removeEventListener('local-attendance-update', handleLocalUpdate);
  }

  const attendanceRef = ref(db, 'attendance');
  const unsubscribe = onValue(attendanceRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const recordsArray = Object.values(data) as AttendanceRecord[];
      callback(recordsArray);
      // Sync local storage with latest cloud data
      saveLocalAttendance(recordsArray);
    } else {
      callback([]);
    }
  }, (error) => {
    console.warn("Cloud Sync interrupted, relying on local cache:", error);
    // If cloud listener fails, we already have local data from the initial call
  });

  return () => off(attendanceRef);
};

export const getDatabaseMode = () => (db && !useFallback) ? 'Cloud' : 'Local';
