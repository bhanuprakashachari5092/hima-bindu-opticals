import React, { useState, useEffect } from 'react';
import { useAuth, UserRole } from '../context/AuthContext';
import { doc, setDoc, getDocs, collection, deleteDoc, serverTimestamp, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, firebaseConfig } from '../config/firebase';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import GlassLoader from '../components/GlassLoader';
import { 
  Settings, 
  UserCheck, 
  Mail, 
  User, 
  Trash2, 
  ShieldAlert, 
  Users, 
  Loader2, 
  Shield, 
  PlusCircle,
  Clock,
  ClipboardList,
  Calendar,
  Phone,
  Search,
  CheckCircle2,
  Trash,
  MapPin,
  Smartphone,
  Activity,
  Download,
  Edit,
  TrendingUp,
  UserPlus,
  FileText
} from 'lucide-react';

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwin877dfuTnQuvzaSifRtDBtkqbsUG7ULF2RxwJH9-t65AUOC9QAs_quXTgPdmncJW/exec";

const getLocalDateString = (d: Date = new Date()): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const normalizeDateToLocalYMD = (rawDate: any): string => {
  if (!rawDate) return '';
  const str = String(rawDate).trim();
  if (!str) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  if (str.includes('T')) {
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) return getLocalDateString(parsed);
    return str.split('T')[0];
  }
  const dmyMatch = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmyMatch) {
    const [, dd, mm, yyyy] = dmyMatch;
    return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
  }
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) return getLocalDateString(parsed);
  return str;
};

interface StaffUser {
  uid?: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  createdAt: any;
  docId?: string;
  docIds?: string[];
}

interface Patient {
  patientId: string;
  name: string;
  mobile: string;
  age: number | string;
  gender: string;
  date: string;
  createdAt?: any;
  [key: string]: any;
}

export default function AdminSettings() {
  const { isDemoMode, userProfile, updateActiveProfile } = useAuth();
  
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('receptionist');
  
  // App States
  const [staffList, setStaffList] = useState<StaffUser[]>([]);
  const [patientsList, setPatientsList] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [patientSearch, setPatientSearch] = useState('');
  const [loginLogs, setLoginLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [recentFilter, setRecentFilter] = useState<'today' | 'all'>('today');
  const [analyticsRange, setAnalyticsRange] = useState<7 | 30 | 90>(7);

  // Clinic schedule & status state
  const [morningStart, setMorningStart] = useState('09:00');
  const [morningEnd, setMorningEnd] = useState('14:00');
  const [eveningStart, setEveningStart] = useState('16:00');
  const [eveningEnd, setEveningEnd] = useState('21:00');
  const [clinicStatus, setClinicStatus] = useState<'open' | 'half-day' | 'closed'>('open');
  const [customNotice, setCustomNotice] = useState('');
  const [scheduleSuccessMsg, setScheduleSuccessMsg] = useState<string | null>(null);

  // Fetch all user session audit logs in Real-Time
  useEffect(() => {
    let unsubscribe: () => void;

    if (isDemoMode) {
      const stored = localStorage.getItem('hb_demo_login_logs') || '[]';
      setLoginLogs(JSON.parse(stored));
      setLoadingLogs(false);
      
      // To simulate realtime across tabs in demo mode, listen to storage events
      const handleStorage = (e: StorageEvent) => {
        if (e.key === 'hb_demo_login_logs' && e.newValue) {
          setLoginLogs(JSON.parse(e.newValue));
        }
      };
      window.addEventListener('storage', handleStorage);
      return () => window.removeEventListener('storage', handleStorage);
    } else {
      try {
        const q = query(collection(db, 'login_logs'), orderBy('loginTime', 'desc'), limit(50));
        unsubscribe = onSnapshot(q, (querySnap) => {
          const list = querySnap.docs.map(doc => doc.data());
          setLoginLogs(list);
          setLoadingLogs(false);
        }, (err) => {
          console.error("Failed loading session logs real-time:", err);
          setLoadingLogs(false);
        });
      } catch (err) {
        console.error("Error setting up real-time session logs:", err);
        setLoadingLogs(false);
      }
      return () => {
        if (unsubscribe) unsubscribe();
      };
    }
  }, [isDemoMode]);

  // Fetch all provisioned staff accounts
  const loadStaffRegistry = async () => {
    setLoading(true);
    setSuccessMsg(null);

    if (isDemoMode) {
      const stored = localStorage.getItem('hb_demo_users');
      if (stored) {
        setStaffList(JSON.parse(stored));
      } else {
        // Bootstrap standard dummy staff for visuals
        const initialStaff: StaffUser[] = [
          { uid: 'demo-uid-admin', name: 'Himabindhu', email: 'kh2kgaming@gmail.com', role: 'admin', createdAt: new Date().toISOString() },
          { uid: 'demo-uid-doctor', name: 'S. K. Prasad', email: 'prasad@himabindhueye.com', role: 'doctor', createdAt: new Date().toISOString() },
          { uid: 'demo-uid-receptionist', name: 'Venkata Laxmi', email: 'laxmi@himabindhueye.com', role: 'receptionist', createdAt: new Date().toISOString() }
        ];
        localStorage.setItem('hb_demo_users', JSON.stringify(initialStaff));
        setStaffList(initialStaff);
      }
      setLoading(false);
      return;
    }

    try {
      const querySnap = await getDocs(collection(db, 'users')).catch(err => 
        handleFirestoreError(err, OperationType.LIST, 'users')
      );
      if (querySnap) {
        const list = querySnap.docs.map(doc => ({
          ...(doc.data() as StaffUser),
          docId: doc.id
        }));

        // Deduplicate and group by email
        const uniqueMap = new Map<string, StaffUser & { docIds: string[] }>();
        list.forEach(u => {
          const emailKey = u.email.toLowerCase();
          const existing = uniqueMap.get(emailKey);
          if (!existing) {
            uniqueMap.set(emailKey, {
              ...u,
              docIds: [u.docId]
            });
          } else {
            // Keep the non-temp one as the primary representation if it exists
            const isExistingTemp = existing.docId?.startsWith('temp_');
            const isCurrentTemp = u.docId.startsWith('temp_');
            const preferCurrent = isExistingTemp && !isCurrentTemp;
            
            uniqueMap.set(emailKey, {
              ...(preferCurrent ? u : existing),
              docIds: [...existing.docIds, u.docId]
            });
          }
        });

        setStaffList(Array.from(uniqueMap.values()));
      }
    } catch (e) {
      console.error("Failed loading staff registry database", e);
    } finally {
      setLoading(false);
    }
  };

  // Fetch registered patients ("receptionlist") to monitor receptionist activities
  const loadReceptionList = async () => {
    setLoadingPatients(true);
    try {
      const response = await fetch(`${APPS_SCRIPT_URL}?action=getPatients`);
      const rawData = await response.json();
      
      const mapped = rawData.map((item: any) => ({
        patientId: item['Patient ID'] || '',
        name: item['Patient Name'] || '',
        mobile: item['Mobile'] || '',
        age: item['Age'] || '',
        gender: item['Gender'] || '',
        date: normalizeDateToLocalYMD(item['Date'] || item.date || ''),
        ...item
      }));
      
      setPatientsList(mapped.sort((a: any, b: any) => String(b.patientId).localeCompare(String(a.patientId))));
    } catch (err) {
      console.error("Failed loading receptionist patient logs:", err);
      const stored = localStorage.getItem('hb_demo_patients');
      if (stored) {
        try {
          const parsed = JSON.parse(stored).map((p: any) => ({
            ...p,
            date: normalizeDateToLocalYMD(p.date)
          }));
          setPatientsList(parsed.sort((a: any, b: any) => String(b.patientId).localeCompare(String(a.patientId))));
        } catch (e) {}
      }
    } finally {
      setLoadingPatients(false);
    }
  };

  const handleDownloadExcel = () => {
    if (patientsList.length === 0) {
      alert("No patient data available to download.");
      return;
    }
    
    const exportHeaders = [
      "Date", "Patient ID", "Prescription ID", "Patient Name", "Mobile", "Age", "Gender",
      "RE SPH", "RE CYL", "RE AXIS", "RE Vision", "RE Near Vision", "RE Add",
      "LE SPH", "LE CYL", "LE AXIS", "LE Vision", "LE Near Vision", "LE Add",
      "PD", "Advice", "Notes", "Frame Name", "Lens Type", "Actual Cost", 
      "Received Amount", "Balance Amount", "Payment Status", "Delivery Status"
    ];

    let csvContent = exportHeaders.join(",") + "\n";

    patientsList.forEach((patient: any) => {
      const row = exportHeaders.map(header => {
        let cellData = patient[header] !== undefined && patient[header] !== null ? String(patient[header]) : "";
        cellData = cellData.replace(/"/g, '""');
        return `"${cellData}"`;
      });
      csvContent += row.join(",") + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Patients_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    loadStaffRegistry();
    loadReceptionList();

    // Load clinic schedule & status
    const savedSchedule = localStorage.getItem('hb_clinic_schedule');
    if (savedSchedule) {
      try {
        const parsed = JSON.parse(savedSchedule);
        if (parsed.morningStart) setMorningStart(parsed.morningStart);
        if (parsed.morningEnd) setMorningEnd(parsed.morningEnd);
        if (parsed.eveningStart) setEveningStart(parsed.eveningStart);
        if (parsed.eveningEnd) setEveningEnd(parsed.eveningEnd);
        if (parsed.status) setClinicStatus(parsed.status);
        if (parsed.customNotice !== undefined) setCustomNotice(parsed.customNotice);
      } catch (e) {
        console.error("Failed to parse clinic schedule", e);
      }
    }
  }, [isDemoMode]);

  const formatTimeRange = (start: string, end: string) => {
    const formatSingle = (timeStr: string) => {
      if (!timeStr) return "";
      let [h, m] = timeStr.split(':');
      let hr = parseInt(h);
      let ampm = hr >= 12 ? 'p.m.' : 'a.m.';
      if (hr > 12) hr -= 12;
      if (hr === 0) hr = 12;
      return `${hr}:${m} ${ampm}`;
    };
    return `${formatSingle(start)} to ${formatSingle(end)}`;
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const schedule = {
      morningStart,
      morningEnd,
      eveningStart,
      eveningEnd,
      morningHours: formatTimeRange(morningStart, morningEnd),
      eveningHours: formatTimeRange(eveningStart, eveningEnd),
      status: clinicStatus,
      customNotice: customNotice.trim()
    };
    localStorage.setItem('hb_clinic_schedule', JSON.stringify(schedule));
    
    // Dispatch a storage event to let other parts of the app know immediately
    window.dispatchEvent(new Event('storage'));
    
    setScheduleSuccessMsg("Clinic consulting schedule and status updated successfully!");
    setTimeout(() => {
      setScheduleSuccessMsg(null);
    }, 4000);
  };

  const handleProvisionStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      alert("Name and email are mandatory.");
      return;
    }

    setIsSubmitting(true);
    setSuccessMsg(null);

    const checkEmail = email.trim().toLowerCase();
    
    // Check if email is already listed
    if (staffList.find(s => s.email.toLowerCase() === checkEmail)) {
      alert("This staff email is already provisioned in the database.");
      setIsSubmitting(false);
      return;
    }

    const newStaff: StaffUser = {
      name: name.trim(),
      email: checkEmail,
      role: role,
      password: password.trim(),
      createdAt: new Date().toISOString()
    };

    if (isDemoMode) {
      const storedList = [...staffList, newStaff];
      localStorage.setItem('hb_demo_users', JSON.stringify(storedList));
      setSuccessMsg(`Clinical authorization granted for ${newStaff.name} as ${newStaff.role}.`);
      setName('');
      setEmail('');
      setPassword('');
      await loadStaffRegistry();
      setIsSubmitting(false);
      return;
    }

    try {
      // 1. Initialize secondary Firebase App to create user in Auth without signing out current admin
      const secondaryApp = initializeApp(firebaseConfig, `temp_provision_${Date.now()}`);
      const secondaryAuth = getAuth(secondaryApp);
      
      // 2. Create the user in Firebase Auth
      const authCredential = await createUserWithEmailAndPassword(secondaryAuth, checkEmail, password.trim());
      const newUid = authCredential.user.uid;
      
      // 3. Clean up secondary app to prevent resource/credentials leaks
      await deleteApp(secondaryApp);

      // 4. Create profile document directly with the real Auth UID as the document key
      const userDocRef = doc(db, 'users', newUid);
      
      await setDoc(userDocRef, {
        ...newStaff,
        uid: newUid,
        createdAt: serverTimestamp()
      }).catch(err => {
        handleFirestoreError(err, OperationType.CREATE, `users/${newUid}`);
      });

      setSuccessMsg(`Clinical authorization and Firebase Auth account provisioned successfully for ${newStaff.name} (${newStaff.role}).`);
      setName('');
      setEmail('');
      setPassword('');
      await loadStaffRegistry();
    } catch (err: any) {
      console.error(err);
      alert(`Account provisioning failed: ${err.message || String(err)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Rename Staff Account
  const handleRenameStaff = async (staff: StaffUser) => {
    const newName = window.prompt(`Enter new name for ${staff.name} (${staff.email}):`, staff.name);
    if (!newName || newName.trim() === '' || newName.trim() === staff.name) {
      return; // cancelled or unchanged
    }

    if (isDemoMode) {
      const updated = staffList.map(s => 
        s.email === staff.email ? { ...s, name: newName.trim() } : s
      );
      localStorage.setItem('hb_demo_users', JSON.stringify(updated));
      if (staff.email === userProfile?.email) {
        updateActiveProfile({ name: newName.trim() });
      }
      await loadStaffRegistry();
      alert(`Staff name updated to ${newName.trim()}.`);
      return;
    }

    try {
      const idsToUpdate = staff.docIds || (staff.uid ? [staff.uid] : []);
      if (idsToUpdate.length === 0) {
        const targetId = `temp_${staff.email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}`;
        idsToUpdate.push(targetId);
      }

      for (const docId of idsToUpdate) {
        await setDoc(doc(db, 'users', docId), { name: newName.trim() }, { merge: true }).catch(err => {
          handleFirestoreError(err, OperationType.UPDATE, `users/${docId}`);
        });
      }
      
      if (staff.email === userProfile?.email) {
        updateActiveProfile({ name: newName.trim() });
      }

      alert(`Staff name updated to ${newName.trim()}.`);
      await loadStaffRegistry();
    } catch (err) {
      console.error(err);
      alert("Rename failed. Check your network or permissions.");
    }
  };

  // Revoke/Delete Staff accounts
  const handleRevokeStaff = async (staff: StaffUser) => {
    if (staff.email === userProfile?.email) {
      alert("Safety Block: You cannot revoke authorization from your own active session account.");
      return;
    }

    const confirmRevoke = window.confirm(`Are you certain you wish to revoke all access permissions for ${staff.name} (${staff.email})? They will be locked out immediately.`);
    if (!confirmRevoke) return;

    if (isDemoMode) {
      const updated = staffList.filter(s => s.email !== staff.email);
      localStorage.setItem('hb_demo_users', JSON.stringify(updated));
      await loadStaffRegistry();
      return;
    }

    try {
      const idsToDelete = staff.docIds || (staff.uid ? [staff.uid] : []);
      if (idsToDelete.length === 0) {
        const targetId = `temp_${staff.email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}`;
        idsToDelete.push(targetId);
      }

      for (const docId of idsToDelete) {
        await deleteDoc(doc(db, 'users', docId)).catch(err => {
          handleFirestoreError(err, OperationType.DELETE, `users/${docId}`);
        });
      }
      
      alert(`Access revoked for ${staff.name}.`);
      await loadStaffRegistry();
    } catch (err) {
      console.error(err);
      alert("Revocation failed. Access controlled via security rules.");
    }
  };

  // Admin bypass to delete fake or erroneous patient registries from receptionist list
  const handleDeletePatientIntake = async (patient: Patient) => {
    const confirmDelete = window.confirm(`Administrative Override: Are you sure you wish to delete the patient file for ${patient.name} (${patient.patientId})? This action cannot be undone.`);
    if (!confirmDelete) return;

    try {
      const stored = localStorage.getItem('hb_demo_patients') || '[]';
      const parsed = JSON.parse(stored) as Patient[];
      const updated = parsed.filter(p => p.patientId !== patient.patientId);
      localStorage.setItem('hb_demo_patients', JSON.stringify(updated));

      // Also clean up patient prescriptions from local storage
      const storedRx = localStorage.getItem('hb_demo_prescriptions') || '[]';
      const parsedRx = JSON.parse(storedRx) as any[];
      const updatedRx = parsedRx.filter(rx => rx.patientId !== patient.patientId);
      localStorage.setItem('hb_demo_prescriptions', JSON.stringify(updatedRx));

      await loadReceptionList();
      alert(`Patient entry ${patient.patientId} has been administratively deleted.`);
    } catch (err) {
      console.error("Override deletion failed", err);
      alert("Failed to override patient entry.");
    }
  };

  const filteredPatients = patientsList.filter(p => {
    const searchLower = (patientSearch || '').toLowerCase();
    const pName = (p.name || '').toLowerCase();
    const pId = (p.patientId || '').toLowerCase();
    const pMobile = String(p.mobile || '');
    
    return pName.includes(searchLower) || 
           pId.includes(searchLower) || 
           pMobile.includes(patientSearch);
  });

  // Filter only receptionist logs
  const receptionistLogs = loginLogs.filter(log => log.role?.toLowerCase() === 'receptionist');

  // Today's Checkup & Registration Summary for Admin
  const todayYmd = getLocalDateString();
  const localRxList: any[] = (() => {
    try {
      return JSON.parse(localStorage.getItem('hb_demo_prescriptions') || '[]');
    } catch {
      return [];
    }
  })();

  const todayRegisteredPatients = (() => {
    const seen = new Set<string>();
    return patientsList.filter((p) => {
      if (normalizeDateToLocalYMD(p.date) !== todayYmd) return false;
      if (p.patientId && seen.has(p.patientId)) return false;
      if (p.patientId) seen.add(p.patientId);
      return true;
    });
  })();

  const isPatientChecked = (p: Patient): boolean => {
    const hasSheetRxData = Boolean(
      (p['RE SPH'] && String(p['RE SPH']).trim() !== '') ||
      (p['LE SPH'] && String(p['LE SPH']).trim() !== '') ||
      (p['RE CYL'] && String(p['RE CYL']).trim() !== '') ||
      (p['LE CYL'] && String(p['LE CYL']).trim() !== '') ||
      (p['RE Vision'] && String(p['RE Vision']).trim() !== '') ||
      (p['LE Vision'] && String(p['LE Vision']).trim() !== '') ||
      (p['PD'] && String(p['PD']).trim() !== '') ||
      (p['Advice'] && String(p['Advice']).trim() !== '')
    );
    if (hasSheetRxData) return true;
    return localRxList.some(
      (rx) => rx.patientId === p.patientId && !rx.isPlaceholder && normalizeDateToLocalYMD(rx.date) === todayYmd
    );
  };

  const todayCheckedPatients = todayRegisteredPatients.filter(isPatientChecked);
  const todayPendingCount = Math.max(0, todayRegisteredPatients.length - todayCheckedPatients.length);

  // Recent Checkups list (Today or All)
  const recentDisplayPatients = (recentFilter === 'today' ? todayRegisteredPatients : patientsList).slice(0, 6);

  // Dynamic Patient Analytics Bar Chart Data
  const analyticsBars = (() => {
    const daysCount = analyticsRange === 7 ? 7 : analyticsRange === 30 ? 6 : 6;
    const stepDays = analyticsRange === 7 ? 1 : analyticsRange === 30 ? 5 : 15;
    const result: { label: string; count: number }[] = [];
    const now = new Date();
    for (let i = daysCount - 1; i >= 0; i--) {
      const end = new Date(now);
      end.setDate(now.getDate() - i * stepDays);
      const start = new Date(end);
      start.setDate(end.getDate() - (stepDays - 1));
      const startYmd = getLocalDateString(start);
      const endYmd = getLocalDateString(end);
      const count = patientsList.filter((p) => {
        const d = normalizeDateToLocalYMD(p.date);
        return d >= startYmd && d <= endYmd;
      }).length;
      const label =
        analyticsRange === 7
          ? end.toLocaleDateString('en-IN', { weekday: 'short' })
          : end.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      result.push({ label, count });
    }
    return result;
  })();
  const maxBarCount = Math.max(1, ...analyticsBars.map((b) => b.count));

  const scrollToPanel = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-7 font-sans pt-2 pb-12">
      {/* Executive Dashboard Header (Reference Screenshot Layout) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Welcome back! Here&apos;s what&apos;s happening in your eye clinic today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => scrollToPanel('clinic-schedule-customizer')}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold shadow-2xs transition flex items-center gap-2 cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-slate-500" />
            View Schedule
          </button>
          <button
            type="button"
            onClick={handleDownloadExcel}
            className="px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold shadow-sm transition flex items-center gap-2 cursor-pointer"
          >
            <TrendingUp className="w-4 h-4" />
            Export Excel
          </button>
        </div>
      </div>

      {/* 4-Column KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" id="admin-today-checkups">
        {/* Card 1: Total Patients */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Total Patients</h3>
              <p className="text-xs text-slate-500">Active registered records</p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">
              {loadingPatients ? '...' : patientsList.length}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              ↑ Live
            </span>
          </div>
        </div>

        {/* Card 2: Checked Today */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Checked Today</h3>
              <p className="text-xs text-slate-500">Completed eye exams ({todayYmd})</p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">
              {loadingPatients ? '...' : todayCheckedPatients.length}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              ↑ Today
            </span>
          </div>
        </div>

        {/* Card 3: Active Staff */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Active Staff</h3>
              <p className="text-xs text-slate-500">Authorized clinical team</p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">
              {loading ? '...' : staffList.length}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              Active
            </span>
          </div>
        </div>

        {/* Card 4: Pending Checkups */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Pending Checkups</h3>
              <p className="text-xs text-slate-500">Waiting in today&apos;s queue</p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">
              {loadingPatients ? '...' : todayPendingCount}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
              Queue
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Bento Split: Recent Checkups (Left) + Quick Actions & Patient Analytics (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recent Checkups */}
        <div className="lg:col-span-7 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-slate-900">Recent Checkups</h2>
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setRecentFilter('today')}
                className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                  recentFilter === 'today' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Today ({todayRegisteredPatients.length})
              </button>
              <button
                type="button"
                onClick={() => setRecentFilter('all')}
                className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                  recentFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                All
              </button>
            </div>
          </div>

          <div className="space-y-2.5 flex-1">
            {loadingPatients ? (
              <GlassLoader variant="inline" title="Loading Recent Checkups..." subtitle="" rows={4} />
            ) : recentDisplayPatients.length === 0 ? (
              <div className="py-14 text-center text-slate-400 text-xs font-semibold">
                No patient checkups recorded for {recentFilter === 'today' ? 'today' : 'this clinic'} yet.
              </div>
            ) : (
              recentDisplayPatients.map((p) => {
                const checked = isPatientChecked(p);
                const delivery = p['Delivery Status'] || p.orderStatus || '';
                const statusLabel = delivery === 'Ready' ? 'Ready' : checked ? 'Completed' : 'Pending';
                const statusStyle =
                  statusLabel === 'Completed'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : statusLabel === 'Ready'
                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200';
                return (
                  <div
                    key={p.patientId}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white px-4 py-3 flex items-center justify-between gap-3 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {p.patientId} • {p.date} • {p.mobile}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="hidden sm:inline text-xs text-slate-500 font-medium">
                        {p['Frame Name'] ? p['Frame Name'] : checked ? 'Eye Exam' : 'Walk-in'}
                      </span>
                      <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${statusStyle}`}>
                        {statusLabel}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Quick Actions + Patient Analytics */}
        <div className="lg:col-span-5 space-y-6 flex flex-col">
          {/* Quick Actions */}
          <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
            <div className="space-y-2.5">
              {[
                { icon: UserPlus, label: 'Add Clinical Staff (RBAC)', actionLabel: 'Add', target: 'admin-rbac' },
                { icon: Calendar, label: 'Update Clinic Schedule', actionLabel: 'Edit', target: 'clinic-schedule-customizer' },
                { icon: ClipboardList, label: 'View Reception Registry', actionLabel: 'View', target: 'admin-reception-list' },
                { icon: FileText, label: 'Staff Session Audit Logs', actionLabel: 'View', target: 'admin-login-audit-logs' },
              ].map((qa) => {
                const QaIcon = qa.icon;
                return (
                  <div
                    key={qa.label}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <QaIcon className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="text-xs sm:text-sm font-medium text-slate-800 truncate">{qa.label}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToPanel(qa.target)}
                      className="px-3 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition cursor-pointer shrink-0"
                    >
                      {qa.actionLabel}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Patient Analytics */}
          <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-5">
              <h2 className="text-lg font-bold text-slate-900">Patient Analytics</h2>
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 text-[11px] font-semibold">
                {([7, 30, 90] as const).map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setAnalyticsRange(days)}
                    className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                      analyticsRange === days ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>

            <div className="h-40 flex items-end justify-between gap-2.5 pt-4 px-1">
              {analyticsBars.map((bar) => {
                const heightPct = Math.max(12, Math.round((bar.count / maxBarCount) * 100));
                return (
                  <div key={bar.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] font-bold text-slate-500">{bar.count}</span>
                    <div className="w-full bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden">
                      <div
                        className="w-full bg-indigo-600/85 hover:bg-indigo-700 rounded-t-lg transition-all duration-500"
                        style={{ height: `${heightPct}%` }}
                        title={`${bar.label}: ${bar.count} patients`}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-slate-500 truncate max-w-full">{bar.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      
      {/* Clinicians & RBAC controls */}
      {userProfile?.role === 'admin' && (
        <div id="admin-rbac" className="grid grid-cols-1 lg:grid-cols-3 gap-8 scroll-mt-24">
          {/* Account Provisioning form */}
          <div className="lg:col-span-2 glass-card-strong rounded-3xl overflow-hidden">
            <div className="p-5 bg-slate-950/85 backdrop-blur-xl text-white flex items-center justify-between border-b border-white/15">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-sky-500/20 border border-sky-400/30 text-sky-300">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Clinical Auth Manager (RBAC)</h3>
                  <p className="text-[11px] text-slate-300 mt-0.5">Provision and authorize clinical staff credentials</p>
                </div>
              </div>
              <span className="text-[9px] uppercase font-mono bg-white/10 border border-white/15 px-2.5 py-1 rounded-full text-amber-300 font-bold">
                Root Secure Desk
              </span>
            </div>

            {successMsg && (
              <div className="mx-6 mt-6 p-4 bg-emerald-500/12 border border-emerald-400/30 rounded-2xl flex items-start gap-2.5 backdrop-blur-md">
                <UserCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-900">
                  <p className="font-bold">{successMsg}</p>
                  <p className="mt-0.5 font-medium text-slate-600">The authorized staff member may now sign on inside the secure gate.</p>
                </div>
              </div>
            )}

            <div className="mx-6 mt-6 p-4 bg-sky-500/8 border border-sky-400/25 rounded-2xl text-xs text-slate-800 flex gap-3 backdrop-blur-md">
              <ShieldAlert className="w-5 h-5 shrink-0 text-sky-700 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Anti-Intrusion Rule Active</p>
                <p className="mt-0.5 text-slate-600 leading-normal font-medium">
                  Self-registration is deactivated. Receptionists, welcome clerks, and optometrists must be pre-authorized under this secure panel first.
                </p>
              </div>
            </div>

            <form onSubmit={handleProvisionStaff} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Staff Full Name
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="e.g., S. K. Prasad"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 font-bold focus:outline-hidden transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Staff Gmail / Google Account
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      placeholder="e.g., prasad@google_account.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 font-bold focus:outline-hidden transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Staff Login Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <PlusCircle className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      placeholder="Enter login password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 font-bold focus:outline-hidden transition"
                    />
                  </div>
                </div>

              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-700 hover:shadow-lg hover:shadow-amber-500/10 transition cursor-pointer flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authorizing...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-4 h-4" />
                      <span>Provision Credentials</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Staff roster directory */}
          <div className="glass-card-strong rounded-3xl p-5 self-start">
            <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-200/70">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-600" />
                <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">Authorized Clinicians</h4>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-500 bg-white/70 px-2 py-0.5 rounded-full border border-white">
                {staffList.length}
              </span>
            </div>

            {loading ? (
              <GlassLoader
                variant="inline"
                title="Fetching Clinician Registry..."
                subtitle="Syncing authorized staff"
                rows={2}
              />
            ) : staffList.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                Roster empty. Provision new accounts on the left.
              </p>
            ) : (
              <div className="space-y-3 max-h-90 overflow-y-auto pr-1">
                {staffList.map((staff) => {
                  const isClaimed = staff.docIds ? staff.docIds.some((id: string) => !id.startsWith('temp_')) : (staff.uid && !staff.uid.startsWith('temp_'));
                  return (
                    <div 
                      key={staff.email} 
                      className="p-3 bg-white/65 hover:bg-white/90 border border-white/85 rounded-2xl relative group flex justify-between items-center transition shadow-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {staff.role === 'admin' ? (
                            <Shield className="w-3.5 h-3.5 text-amber-600" />
                          ) : (
                            <User className="w-3.5 h-3.5 text-slate-600" />
                          )}
                          <h5 className="font-bold text-slate-800 text-xs truncate">{staff.name}</h5>
                        </div>
                        <p className="text-[9px] text-slate-450 mt-1 font-mono break-all font-semibold select-all">{staff.email}</p>
                        
                        <div className="flex items-center gap-2 mt-2">
                          <span className="inline-block text-[8px] uppercase font-black tracking-widest text-amber-600 bg-amber-50/25 border border-amber-200 px-1.5 py-0.5 rounded">
                            {staff.role}
                          </span>
                          {isDemoMode ? null : isClaimed ? (
                            <span className="inline-block text-[8px] uppercase font-black tracking-widest text-emerald-600 bg-emerald-50/25 border border-emerald-200 px-1.5 py-0.5 rounded">
                              Active
                            </span>
                          ) : (
                            <span className="inline-block text-[8px] uppercase font-black tracking-widest text-orange-600 bg-orange-50/25 border border-orange-200 px-1.5 py-0.5 rounded animate-pulse">
                              Pending Setup
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 pl-2">
                        <button
                          onClick={() => handleRenameStaff(staff)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition opacity-60 hover:opacity-100 cursor-pointer"
                          title="Rename staff member"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRevokeStaff(staff)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 hover:text-rose-700 rounded-lg transition opacity-60 hover:opacity-100 cursor-pointer"
                          title="De-authorize clinician immediately"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CLINIC CONSULTING SCHEDULE & STATUS CUSTOMIZER */}
      <div className="glass-card-strong rounded-3xl overflow-hidden relative scroll-mt-24" id="clinic-schedule-customizer">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/3"></div>
        <div className="p-5 sm:p-6 bg-slate-950/85 backdrop-blur-xl text-white flex items-center justify-between border-b border-white/15 relative overflow-hidden">
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-[inset_0_1px_3px_rgba(255,255,255,0.6)] shadow-amber-500/30">
              <Clock className="w-6 h-6 text-amber-950" />
            </div>
            <div>
              <h3 className="font-black text-slate-100 text-base md:text-lg uppercase tracking-wider">Clinic Consulting Schedule & Status</h3>
              <p className="text-[11px] text-amber-400/80 font-bold uppercase tracking-widest mt-1">Live Configuration Desk</p>
            </div>
          </div>
        </div>

        {scheduleSuccessMsg && (
          <div className="mx-6 md:mx-8 mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 shadow-inner">
            <div className="p-2 bg-emerald-500 rounded-xl text-white shadow-sm">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="text-xs text-emerald-800 font-extrabold tracking-wide uppercase">
              {scheduleSuccessMsg}
            </div>
          </div>
        )}

        <form onSubmit={handleSaveSchedule} className="p-6 md:p-8 space-y-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Morning hours */}
            <div className="group">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 group-focus-within:text-amber-600 transition-colors">
                Morning Session Hours
              </label>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <input
                    type="time"
                    value={morningStart}
                    onChange={(e) => setMorningStart(e.target.value)}
                    required
                    className="w-full border-2 border-slate-100 bg-slate-50/50 focus:bg-white rounded-2xl px-4 py-3.5 text-sm text-slate-800 font-extrabold focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:outline-hidden transition-all shadow-sm hover:border-slate-200"
                  />
                </div>
                <span className="text-slate-400 font-extrabold text-xs uppercase">To</span>
                <div className="relative flex-1">
                  <input
                    type="time"
                    value={morningEnd}
                    onChange={(e) => setMorningEnd(e.target.value)}
                    required
                    className="w-full border-2 border-slate-100 bg-slate-50/50 focus:bg-white rounded-2xl px-4 py-3.5 text-sm text-slate-800 font-extrabold focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:outline-hidden transition-all shadow-sm hover:border-slate-200"
                  />
                </div>
              </div>
            </div>

            {/* Evening hours */}
            <div className="group">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 group-focus-within:text-amber-600 transition-colors">
                Evening Session Hours
              </label>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <input
                    type="time"
                    value={eveningStart}
                    onChange={(e) => setEveningStart(e.target.value)}
                    required
                    className="w-full border-2 border-slate-100 bg-slate-50/50 focus:bg-white rounded-2xl px-4 py-3.5 text-sm text-slate-800 font-extrabold focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:outline-hidden transition-all shadow-sm hover:border-slate-200"
                  />
                </div>
                <span className="text-slate-400 font-extrabold text-xs uppercase">To</span>
                <div className="relative flex-1">
                  <input
                    type="time"
                    value={eveningEnd}
                    onChange={(e) => setEveningEnd(e.target.value)}
                    required
                    className="w-full border-2 border-slate-100 bg-slate-50/50 focus:bg-white rounded-2xl px-4 py-3.5 text-sm text-slate-800 font-extrabold focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:outline-hidden transition-all shadow-sm hover:border-slate-200"
                  />
                </div>
              </div>
            </div>

            {/* Status options */}
            <div className="md:col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">
                Today's Clinic Status (Display on Homepage)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* OPEN STATUS */}
                <button
                  type="button"
                  onClick={() => setClinicStatus('open')}
                  className={`relative flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer overflow-hidden ${
                    clinicStatus === 'open' 
                      ? 'bg-emerald-50/50 border-emerald-500 text-emerald-800 shadow-[0_4px_20px_rgba(16,185,129,0.15)] scale-[1.02]' 
                      : 'bg-white border-slate-100 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${clinicStatus === 'open' ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                    <span className={`w-3.5 h-3.5 rounded-full ${clinicStatus === 'open' ? 'bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.6)]' : 'bg-slate-300'}`}></span>
                  </div>
                  <span className="font-extrabold text-xs uppercase tracking-wider">Fully Open (Active)</span>
                </button>

                {/* HALF DAY STATUS */}
                <button
                  type="button"
                  onClick={() => setClinicStatus('half-day')}
                  className={`relative flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer overflow-hidden ${
                    clinicStatus === 'half-day' 
                      ? 'bg-amber-50/50 border-amber-500 text-amber-800 shadow-[0_4px_20px_rgba(245,158,11,0.15)] scale-[1.02]' 
                      : 'bg-white border-slate-100 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${clinicStatus === 'half-day' ? 'bg-amber-100' : 'bg-slate-100'}`}>
                    <span className={`w-3.5 h-3.5 rounded-full ${clinicStatus === 'half-day' ? 'bg-amber-500 animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.6)]' : 'bg-slate-300'}`}></span>
                  </div>
                  <span className="font-extrabold text-xs uppercase tracking-wider">Half Working Day</span>
                </button>

                {/* CLOSED / HOLIDAY STATUS */}
                <button
                  type="button"
                  onClick={() => setClinicStatus('closed')}
                  className={`relative flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer overflow-hidden ${
                    clinicStatus === 'closed' 
                      ? 'bg-rose-50/50 border-rose-500 text-rose-800 shadow-[0_4px_20px_rgba(225,29,72,0.15)] scale-[1.02]' 
                      : 'bg-white border-slate-100 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${clinicStatus === 'closed' ? 'bg-rose-100' : 'bg-slate-100'}`}>
                    <span className={`w-3.5 h-3.5 rounded-full ${clinicStatus === 'closed' ? 'bg-rose-500 animate-pulse shadow-[0_0_10px_rgba(225,29,72,0.6)]' : 'bg-slate-300'}`}></span>
                  </div>
                  <span className="font-extrabold text-xs uppercase tracking-wider">Holiday / Closed</span>
                </button>

              </div>
            </div>

            {/* Custom Notice message */}
            <div className="md:col-span-2 group">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 group-focus-within:text-amber-600 transition-colors">
                Custom Status Notice / Announcement (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g., Clinic closed due to festival holiday. Emergency services call 9010408092."
                value={customNotice}
                onChange={(e) => setCustomNotice(e.target.value)}
                className="w-full border-2 border-slate-100 bg-slate-50/50 focus:bg-white rounded-2xl p-4 text-sm text-slate-800 font-extrabold focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:outline-hidden transition-all shadow-sm hover:border-slate-200 resize-y leading-relaxed"
              />
            </div>

          </div>

          <div className="pt-8 mt-2 border-t-2 border-slate-100 flex justify-end">
            <button
              type="submit"
              className="group px-8 py-3.5 bg-linear-to-r from-slate-900 to-slate-800 hover:from-slate-850 hover:to-slate-750 text-white rounded-2xl font-black uppercase tracking-wider text-xs transition-all shadow-[0_4px_20px_rgba(0,0,0,0.2)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.3)] hover:-translate-y-1 cursor-pointer flex items-center gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
              <span>Update Clinic Status & Hours</span>
            </button>
          </div>
        </form>
      </div>

      {/* RECEPTION LIST SECTION ADDED DIRECTLY TO ADMIN PAGE AS REQUESTED */}
      <div className="glass-card-strong rounded-3xl overflow-hidden scroll-mt-24" id="admin-reception-list">
        <div className="p-5 bg-slate-950/85 backdrop-blur-xl border-b border-white/15 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/20 border border-amber-400/30 rounded-xl text-amber-300">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-white">Welcome Desk Registry (Reception List)</h3>
              <p className="text-[11px] text-slate-300 mt-0.5 font-medium">Administrative monitoring of all patients registered at the welcome desk.</p>
            </div>
          </div>
          
          {/* Active Search Filter inside Admin reception list */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search name, ID, mobile..."
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                className="w-full bg-white/10 border border-white/15 focus:bg-white text-white focus:text-slate-900 placeholder-slate-400 rounded-xl pl-9 pr-3 py-2 text-xs font-bold focus:outline-hidden transition"
              />
            </div>
            
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to delete all local patient data? Note: You must also delete rows from your Google Sheet!")) {
                  localStorage.removeItem('hb_demo_patients');
                  localStorage.removeItem('hb_demo_prescriptions');
                  setPatientsList([]);
                  alert("Local database wiped successfully! Please clear Google Sheets manually.");
                  window.location.reload();
                }
              }}
              className="px-4 py-2 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 hover:text-white rounded-xl transition-colors border border-rose-400/30 text-[11px] font-black uppercase tracking-wider cursor-pointer shrink-0"
            >
              Clear Local Data
            </button>
          </div>
        </div>

        {loadingPatients ? (
          <GlassLoader
            variant="inline"
            title="Syncing Reception Records..."
            subtitle="Fetching welcome desk patient registry"
            rows={3}
          />
        ) : filteredPatients.length === 0 ? (
          <div className="p-16 text-center text-slate-450 font-bold">
            <p className="text-xs uppercase tracking-wider">The Reception logs directory is empty</p>
            <p className="text-[11px] text-slate-400 mt-1 italic font-normal">No registered patients are matching current administrative parameters.</p>
          </div>
        ) : (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-900/5 border-b border-slate-200/70 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                    <th className="py-3.5 px-6">Patient ID</th>
                    <th className="py-3.5 px-6">Patient Name</th>
                    <th className="py-3.5 px-6">Contact / Mobile</th>
                    <th className="py-3.5 px-6">Age / Gender</th>
                    <th className="py-3.5 px-6">Registration Date</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 text-slate-700 font-semibold font-sans">
                  {filteredPatients.map((patient) => (
                    <tr key={patient.patientId} className="hover:bg-white/75 transition">
                      <td className="py-4 px-6">
                        <span className="font-mono font-bold text-xs text-amber-800 bg-amber-500/12 border border-amber-400/30 px-2.5 py-1 rounded-lg">
                          {patient.patientId}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-900 font-bold">{patient.name}</td>
                      <td className="py-4 px-6 font-mono text-slate-600">{patient.mobile}</td>
                      <td className="py-4 px-6 text-slate-600">{patient.age} Yrs / {patient.gender}</td>
                      <td className="py-4 px-6 font-mono text-slate-500">{patient.date}</td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleDeletePatientIntake(patient)}
                          className="p-1.5 text-rose-600 hover:bg-rose-500/10 rounded-lg transition inline-flex items-center gap-1 cursor-pointer"
                          title="Administrative force delete patient"
                        >
                          <Trash className="w-4 h-4" />
                          <span className="text-[10px] font-bold">Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Excel Download Footer */}
            <div className="flex justify-between items-center px-6 py-4 bg-white/40 border-t border-white/70">
              <span className="text-[11px] font-bold text-slate-500">
                Showing {filteredPatients.length} patient record{filteredPatients.length === 1 ? '' : 's'}
              </span>
              <button
                onClick={handleDownloadExcel}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-linear-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md cursor-pointer shrink-0"
                title="Download full patient registry to Excel"
              >
                <Download className="w-4 h-4" />
                <span>Download Excel Data</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* STAFF SESSION AUDIT LOGS SECTION */}
      <div className="glass-card-strong rounded-3xl overflow-hidden scroll-mt-24" id="admin-login-audit-logs">
        <div className="p-5 bg-slate-950/85 backdrop-blur-xl border-b border-white/15 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-teal-600 rounded-lg text-white">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-white">Staff Session Audit Logs</h3>
              <p className="text-[11px] text-slate-400 mt-0.5 font-medium">Real-time session monitoring tracking exactly when and where staff members sign on to the clinic console.</p>
            </div>
          </div>
          <button 
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-teal-400 font-bold border border-slate-700/60 rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm opacity-80 cursor-default"
            title="Real-time sync enabled"
          >
            <Clock className="w-3.5 h-3.5 text-teal-400" />
            <span>Live Sync On</span>
          </button>
        </div>

        {loadingLogs ? (
          <GlassLoader
            variant="inline"
            title="Loading Login Audit Trail..."
            subtitle="Fetching live staff session logs"
            rows={3}
          />
        ) : loginLogs.length === 0 ? (
          <div className="p-16 text-center text-slate-450 font-bold">
            <p className="text-xs uppercase tracking-wider">No receptionist login sessions recorded</p>
            <p className="text-[11px] text-slate-400 mt-1 italic font-normal">Session logs will begin populating automatically as receptionists authenticate.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-150 text-[10px] text-slate-450 font-bold uppercase tracking-widest">
                  <th className="py-3.5 px-6">Login Time</th>
                  <th className="py-3.5 px-6">Staff Name</th>
                  <th className="py-3.5 px-6">Role</th>
                  <th className="py-3.5 px-6">IP Address</th>
                  <th className="py-3.5 px-6">Location</th>
                  <th className="py-3.5 px-6">Device Console</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loginLogs.map((log: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 px-6 text-slate-500 font-mono text-[11px]">
                        {new Date(log.loginTime).toLocaleString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                          hour12: true
                        })}
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-slate-900 font-bold">{log.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono font-medium">{log.email}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-block text-[8.5px] uppercase font-black tracking-wider border px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-600 border-teal-500/20">
                          {log.role}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-mono text-slate-550 text-xs">{log.ip}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span className="font-semibold">{log.location}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[10px]">
                          <Smartphone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{log.device}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
