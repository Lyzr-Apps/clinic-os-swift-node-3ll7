'use client'

import { useState, useCallback, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import {
  MdDashboard, MdPeople, MdCalendarToday, MdDescription, MdBarChart, MdSettings,
  MdAdd, MdSearch, MdCheckCircle, MdAccessTime, MdCancel, MdMessage,
  MdAutoAwesome, MdInsights, MdDownload, MdEdit, MdDelete, MdClose, MdMenu,
  MdTrendingUp, MdTrendingDown, MdCurrencyRupee, MdVerified, MdExpandMore,
  MdExpandLess, MdContentCopy, MdWhatsApp, MdLocalHospital, MdArrowBack
} from 'react-icons/md'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'

// ─── AGENT IDS ───────────────────────────────────────────────────────────────
const AGENT_IDS = {
  appointment: '699f690efb2644accb2d679a',
  caseSheet: '699f690e1dc006ed3c885e7a',
  revenue: '699f690e4b34ff0a9387f8bf',
  reminder: '699f690f07c8f438e2209485',
}

// ─── TYPES ───────────────────────────────────────────────────────────────────
interface Patient {
  id: string; name: string; age: number; gender: string;
  phone: string; address: string; complaint: string; lastVisit: string;
}
interface Appointment {
  id: string; patientId: string; patientName: string;
  date: string; time: string; status: 'Confirmed' | 'Pending' | 'Cancelled';
}
interface CaseSheet {
  id: string; patientId: string; patientName: string; date: string;
  symptoms: string; diagnosis: string; medicines: string[];
  followUp: string; notes: string;
}
interface RevenueEntry { date: string; revenue: number; patients: number; }
interface StaffMember { id: string; name: string; email: string; role: 'Doctor' | 'Staff'; }
interface SlotRecommendation { time: string; reason: string; suitability_score: number; }
interface MedicineRecommendation { name: string; dosage: string; duration: string; instructions: string; }
interface CaseSheetSuggestion {
  treatment_notes: string; medicines: MedicineRecommendation[];
  dietary_advice: string; lifestyle_recommendations: string;
  follow_up_plan: string; disclaimer: string;
}
interface RevenueTrend { metric: string; value: string; change: string; direction: string; }
interface RevenueRecommendation { title: string; description: string; priority: string; }
interface RevenueInsight {
  revenue_summary: string;
  trends: RevenueTrend[];
  recommendations: RevenueRecommendation[];
  key_metrics: { total_revenue: string; patient_count: string; avg_per_patient: string; peak_period: string; };
}
interface ReminderResult {
  tamil_message: string; english_translation: string;
  message_type: string; character_count: number;
}

type Screen = 'dashboard' | 'patients' | 'appointments' | 'casesheets' | 'reports' | 'settings'

// ─── INITIAL DATA ────────────────────────────────────────────────────────────
const INITIAL_PATIENTS: Patient[] = [
  { id: '1', name: 'Rajesh Kumar', age: 45, gender: 'Male', phone: '9876543210', address: 'Chennai', complaint: 'Joint pain', lastVisit: '2026-02-24' },
  { id: '2', name: 'Lakshmi Devi', age: 38, gender: 'Female', phone: '9876543211', address: 'Madurai', complaint: 'Digestive issues', lastVisit: '2026-02-23' },
  { id: '3', name: 'Murugan S', age: 52, gender: 'Male', phone: '9876543212', address: 'Coimbatore', complaint: 'Skin allergy', lastVisit: '2026-02-22' },
  { id: '4', name: 'Priya Natarajan', age: 29, gender: 'Female', phone: '9876543213', address: 'Salem', complaint: 'Headache & fatigue', lastVisit: '2026-02-21' },
  { id: '5', name: 'Karthik Rajan', age: 60, gender: 'Male', phone: '9876543214', address: 'Trichy', complaint: 'Diabetes management', lastVisit: '2026-02-20' },
  { id: '6', name: 'Anitha Balan', age: 34, gender: 'Female', phone: '9876543215', address: 'Erode', complaint: 'Back pain', lastVisit: '2026-02-19' },
]

const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: '1', patientId: '1', patientName: 'Rajesh Kumar', date: '2026-02-25', time: '09:00 AM', status: 'Confirmed' },
  { id: '2', patientId: '2', patientName: 'Lakshmi Devi', date: '2026-02-25', time: '10:00 AM', status: 'Pending' },
  { id: '3', patientId: '3', patientName: 'Murugan S', date: '2026-02-25', time: '11:30 AM', status: 'Confirmed' },
  { id: '4', patientId: '4', patientName: 'Priya Natarajan', date: '2026-02-25', time: '02:00 PM', status: 'Pending' },
  { id: '5', patientId: '5', patientName: 'Karthik Rajan', date: '2026-02-25', time: '03:30 PM', status: 'Confirmed' },
  { id: '6', patientId: '6', patientName: 'Anitha Balan', date: '2026-02-26', time: '09:30 AM', status: 'Pending' },
]

const INITIAL_CASESHEETS: CaseSheet[] = [
  { id: '1', patientId: '1', patientName: 'Rajesh Kumar', date: '2026-02-24', symptoms: 'Knee joint pain, morning stiffness, swelling', diagnosis: 'Vata imbalance - Joint inflammation', medicines: ['Nilavembu Kudineer', 'Ashwagandha Churnam'], followUp: '2026-03-01', notes: 'Apply warm sesame oil massage daily' },
  { id: '2', patientId: '2', patientName: 'Lakshmi Devi', date: '2026-02-23', symptoms: 'Bloating, acidity, loss of appetite', diagnosis: 'Pitta aggravation - Digestive disorder', medicines: ['Triphala Churnam', 'Amla Juice'], followUp: '2026-03-02', notes: 'Avoid spicy and oily food' },
]

const DAILY_REVENUE: RevenueEntry[] = [
  { date: 'Feb 19', revenue: 4500, patients: 12 },
  { date: 'Feb 20', revenue: 5200, patients: 15 },
  { date: 'Feb 21', revenue: 3800, patients: 10 },
  { date: 'Feb 22', revenue: 6100, patients: 18 },
  { date: 'Feb 23', revenue: 4900, patients: 14 },
  { date: 'Feb 24', revenue: 5500, patients: 16 },
  { date: 'Feb 25', revenue: 3200, patients: 9 },
]

const MONTHLY_REVENUE: RevenueEntry[] = [
  { date: 'Sep', revenue: 120000, patients: 340 },
  { date: 'Oct', revenue: 135000, patients: 380 },
  { date: 'Nov', revenue: 128000, patients: 360 },
  { date: 'Dec', revenue: 142000, patients: 400 },
  { date: 'Jan', revenue: 138000, patients: 390 },
  { date: 'Feb', revenue: 98000, patients: 280 },
]

const INITIAL_STAFF: StaffMember[] = [
  { id: '1', name: 'Dr. Senthil Kumar', email: 'senthil@maruthuvaos.com', role: 'Doctor' },
  { id: '2', name: 'Kavitha M', email: 'kavitha@maruthuvaos.com', role: 'Staff' },
]

// ─── STYLE CONSTANTS ─────────────────────────────────────────────────────────
const PRIMARY = 'hsl(220,90%,35%)'
const ACCENT_GREEN = 'hsl(130,70%,30%)'
const DESTRUCTIVE = 'hsl(0,85%,40%)'
const CHART_YELLOW = 'hsl(45,90%,40%)'
const CHART_PURPLE = 'hsl(280,70%,40%)'

// ─── HELPER: STATUS BADGE ────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  if (status === 'Confirmed') return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: ACCENT_GREEN }}>
      <MdCheckCircle className="w-4 h-4" /> Confirmed
    </span>
  )
  if (status === 'Pending') return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold text-black" style={{ backgroundColor: CHART_YELLOW }}>
      <MdAccessTime className="w-4 h-4" /> Pending
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: DESTRUCTIVE }}>
      <MdCancel className="w-4 h-4" /> Cancelled
    </span>
  )
}

// ─── HELPER: INLINE ALERT ────────────────────────────────────────────────────
function InlineAlert({ type, message, onClose }: { type: 'success' | 'error' | 'info'; message: string; onClose?: () => void }) {
  const styles = {
    success: { bg: 'bg-green-50', border: `border-[${ACCENT_GREEN}]`, text: 'text-green-900', Icon: MdCheckCircle },
    error: { bg: 'bg-red-50', border: `border-[${DESTRUCTIVE}]`, text: 'text-red-900', Icon: MdCancel },
    info: { bg: 'bg-blue-50', border: 'border-blue-700', text: 'text-blue-900', Icon: MdInsights },
  }
  const s = styles[type]
  return (
    <div className={`flex items-center gap-3 p-4 rounded-lg border-2 ${s.bg} ${s.text} mb-4`} style={{ borderColor: type === 'success' ? ACCENT_GREEN : type === 'error' ? DESTRUCTIVE : PRIMARY }}>
      <s.Icon className="w-5 h-5 flex-shrink-0" />
      <span className="flex-1 font-medium tracking-wide leading-relaxed">{message}</span>
      {onClose && <button onClick={onClose} className="p-1 hover:opacity-70" aria-label="Dismiss"><MdClose className="w-5 h-5" /></button>}
    </div>
  )
}

// ─── HELPER: LOADING SPINNER ─────────────────────────────────────────────────
function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 p-4">
      <div className="w-6 h-6 border-3 border-t-transparent rounded-full animate-spin" style={{ borderColor: PRIMARY, borderTopColor: 'transparent' }} />
      {label && <span className="text-black font-medium tracking-wide">{label}</span>}
    </div>
  )
}

// ─── HELPER: MODAL WRAPPER ──────────────────────────────────────────────────
function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className={`bg-white border-2 border-black rounded-lg shadow-lg w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b-2 border-black">
          <h2 className="text-xl font-bold text-black tracking-wide">{title}</h2>
          <button onClick={onClose} className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg hover:bg-gray-100 focus:ring-2 focus:outline-none" style={{ focusRingColor: PRIMARY }} aria-label="Close dialog">
            <MdClose className="w-6 h-6" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

// ─── MAIN PAGE COMPONENT ─────────────────────────────────────────────────────
export default function Page() {
  // ── Navigation ──
  const [screen, setScreen] = useState<Screen>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [language, setLanguage] = useState<'en' | 'ta'>('en')

  // ── Data State ──
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS)
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS)
  const [caseSheets, setCaseSheets] = useState<CaseSheet[]>(INITIAL_CASESHEETS)
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  // ── UI State ──
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  // ── Patient Modal ──
  const [showPatientModal, setShowPatientModal] = useState(false)
  const [patientForm, setPatientForm] = useState({ name: '', age: '', gender: 'Male', phone: '', address: '', complaint: '' })

  // ── Appointment Modal ──
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [bookingForm, setBookingForm] = useState({ patientId: '', date: '2026-02-25', time: '09:00 AM' })
  const [selectedDate, setSelectedDate] = useState('2026-02-25')

  // ── Smart Schedule ──
  const [showSmartSchedule, setShowSmartSchedule] = useState(false)
  const [smartScheduleLoading, setSmartScheduleLoading] = useState(false)
  const [smartScheduleResult, setSmartScheduleResult] = useState<{ slots: SlotRecommendation[]; summary: string } | null>(null)

  // ── Reminder Composer ──
  const [showReminderModal, setShowReminderModal] = useState(false)
  const [reminderLoading, setReminderLoading] = useState(false)
  const [reminderResult, setReminderResult] = useState<ReminderResult | null>(null)
  const [reminderAppointment, setReminderAppointment] = useState<Appointment | null>(null)
  const [editedTamilMessage, setEditedTamilMessage] = useState('')

  // ── Case Sheet ──
  const [selectedPatientId, setSelectedPatientId] = useState('')
  const [csForm, setCsForm] = useState({ symptoms: '', diagnosis: '', medicines: [''], followUp: '', notes: '' })
  const [csAiLoading, setCsAiLoading] = useState(false)
  const [csSuggestion, setCsSuggestion] = useState<CaseSheetSuggestion | null>(null)
  const [expandedCaseSheet, setExpandedCaseSheet] = useState<string | null>(null)

  // ── Reports ──
  const [reportView, setReportView] = useState<'daily' | 'monthly'>('daily')
  const [insightsLoading, setInsightsLoading] = useState(false)
  const [revenueInsight, setRevenueInsight] = useState<RevenueInsight | null>(null)

  // ── Settings ──
  const [settingsTab, setSettingsTab] = useState<'clinic' | 'subscription' | 'team' | 'language'>('clinic')
  const [clinicInfo, setClinicInfo] = useState({ name: 'MaruthuvaOS Clinic', address: '12, Gandhi Road, Chennai', license: 'TN-SID-2024-0891', phone: '044-28175000', practice: 'Siddha' })
  const [showStaffModal, setShowStaffModal] = useState(false)
  const [staffForm, setStaffForm] = useState({ name: '', email: '', role: 'Staff' as 'Doctor' | 'Staff' })

  // ── Computed ──
  const todayAppointments = useMemo(() => appointments.filter(a => a.date === selectedDate), [appointments, selectedDate])
  const todayAllAppointments = useMemo(() => appointments.filter(a => a.date === '2026-02-25'), [appointments])
  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return patients
    const q = searchQuery.toLowerCase()
    return patients.filter(p => p.name.toLowerCase().includes(q) || p.phone.includes(q) || p.complaint.toLowerCase().includes(q))
  }, [patients, searchQuery])

  const todayRevenue = useMemo(() => DAILY_REVENUE[DAILY_REVENUE.length - 1]?.revenue || 0, [])
  const todayPatientCount = useMemo(() => DAILY_REVENUE[DAILY_REVENUE.length - 1]?.patients || 0, [])

  // ─── HANDLERS ──────────────────────────────────────────────────────────────

  const handleRegisterPatient = useCallback(() => {
    if (!patientForm.name.trim() || !patientForm.phone.trim()) {
      setAlert({ type: 'error', message: 'Name and Phone are required fields.' })
      return
    }
    const newPatient: Patient = {
      id: String(Date.now()),
      name: patientForm.name,
      age: parseInt(patientForm.age) || 0,
      gender: patientForm.gender,
      phone: patientForm.phone,
      address: patientForm.address,
      complaint: patientForm.complaint,
      lastVisit: '2026-02-25',
    }
    setPatients(prev => [newPatient, ...prev])
    setPatientForm({ name: '', age: '', gender: 'Male', phone: '', address: '', complaint: '' })
    setShowPatientModal(false)
    setAlert({ type: 'success', message: `Patient "${newPatient.name}" registered successfully.` })
  }, [patientForm])

  const handleBookAppointment = useCallback(() => {
    if (!bookingForm.patientId) {
      setAlert({ type: 'error', message: 'Please select a patient.' })
      return
    }
    const patient = patients.find(p => p.id === bookingForm.patientId)
    if (!patient) return
    const newAppt: Appointment = {
      id: String(Date.now()),
      patientId: bookingForm.patientId,
      patientName: patient.name,
      date: bookingForm.date,
      time: bookingForm.time,
      status: 'Pending',
    }
    setAppointments(prev => [...prev, newAppt])
    setBookingForm({ patientId: '', date: '2026-02-25', time: '09:00 AM' })
    setShowBookingModal(false)
    setAlert({ type: 'success', message: `Appointment booked for ${patient.name} on ${bookingForm.date} at ${bookingForm.time}.` })
  }, [bookingForm, patients])

  const handleSmartSchedule = useCallback(async () => {
    setShowSmartSchedule(true)
    setSmartScheduleLoading(true)
    setSmartScheduleResult(null)
    try {
      const scheduleData = JSON.stringify({
        existing_appointments: todayAppointments.map(a => ({ time: a.time, patient: a.patientName, status: a.status })),
        clinic_hours: '9:00 AM - 6:00 PM',
        consultation_duration: '20 minutes',
        date: selectedDate,
      })
      const result = await callAIAgent(
        `Suggest optimal appointment slots for today based on current schedule. Here is the context: ${scheduleData}`,
        AGENT_IDS.appointment
      )
      if (result.success) {
        const data = result.response?.result
        const slots = Array.isArray(data?.recommended_slots) ? data.recommended_slots : []
        const summary = data?.summary || ''
        setSmartScheduleResult({ slots, summary })
      } else {
        setAlert({ type: 'error', message: result.error || 'Smart Schedule failed. Please try again.' })
        setShowSmartSchedule(false)
      }
    } catch {
      setAlert({ type: 'error', message: 'Failed to connect to Smart Schedule agent.' })
      setShowSmartSchedule(false)
    } finally {
      setSmartScheduleLoading(false)
    }
  }, [todayAppointments, selectedDate])

  const handleComposeReminder = useCallback(async (appt: Appointment) => {
    setReminderAppointment(appt)
    setShowReminderModal(true)
    setReminderLoading(true)
    setReminderResult(null)
    try {
      const reminderData = JSON.stringify({
        patient_name: appt.patientName,
        appointment_date: appt.date,
        appointment_time: appt.time,
        doctor_name: 'Dr. Senthil Kumar',
        clinic_name: clinicInfo.name,
        clinic_address: clinicInfo.address,
      })
      const result = await callAIAgent(
        `Compose a personalized WhatsApp appointment reminder message in Tamil for: ${reminderData}`,
        AGENT_IDS.reminder
      )
      if (result.success) {
        const data = result.response?.result
        const reminder: ReminderResult = {
          tamil_message: data?.tamil_message || '',
          english_translation: data?.english_translation || '',
          message_type: data?.message_type || 'reminder',
          character_count: data?.character_count || 0,
        }
        setReminderResult(reminder)
        setEditedTamilMessage(reminder.tamil_message)
      } else {
        setAlert({ type: 'error', message: result.error || 'Reminder composition failed.' })
        setShowReminderModal(false)
      }
    } catch {
      setAlert({ type: 'error', message: 'Failed to connect to Reminder Composer agent.' })
      setShowReminderModal(false)
    } finally {
      setReminderLoading(false)
    }
  }, [clinicInfo])

  const handleCaseSheetAI = useCallback(async () => {
    if (!selectedPatientId) {
      setAlert({ type: 'error', message: 'Please select a patient first.' })
      return
    }
    if (!csForm.symptoms.trim()) {
      setAlert({ type: 'error', message: 'Please enter symptoms before requesting AI assistance.' })
      return
    }
    setCsAiLoading(true)
    setCsSuggestion(null)
    try {
      const patient = patients.find(p => p.id === selectedPatientId)
      const caseData = JSON.stringify({
        patient_name: patient?.name || '',
        age: patient?.age || 0,
        gender: patient?.gender || '',
        symptoms: csForm.symptoms,
        diagnosis: csForm.diagnosis,
        medical_history: patient?.complaint || 'No prior history available',
        practice_type: clinicInfo.practice,
        language: language === 'ta' ? 'Tamil' : 'English',
      })
      const result = await callAIAgent(
        `Suggest treatment notes, medicines, and follow-up plan for this patient case: ${caseData}`,
        AGENT_IDS.caseSheet
      )
      if (result.success) {
        const data = result.response?.result
        const suggestion: CaseSheetSuggestion = {
          treatment_notes: data?.treatment_notes || '',
          medicines: Array.isArray(data?.medicines) ? data.medicines : [],
          dietary_advice: data?.dietary_advice || '',
          lifestyle_recommendations: data?.lifestyle_recommendations || '',
          follow_up_plan: data?.follow_up_plan || '',
          disclaimer: data?.disclaimer || '',
        }
        setCsSuggestion(suggestion)
      } else {
        setAlert({ type: 'error', message: result.error || 'AI Assist failed.' })
      }
    } catch {
      setAlert({ type: 'error', message: 'Failed to connect to Case Sheet Assistant agent.' })
    } finally {
      setCsAiLoading(false)
    }
  }, [selectedPatientId, csForm, patients, clinicInfo, language])

  const handleAcceptSuggestions = useCallback(() => {
    if (!csSuggestion) return
    setCsForm(prev => ({
      ...prev,
      diagnosis: prev.diagnosis || csSuggestion.treatment_notes,
      medicines: csSuggestion.medicines.map(m => m.name),
      notes: `${prev.notes}\n\nDietary Advice: ${csSuggestion.dietary_advice}\nLifestyle: ${csSuggestion.lifestyle_recommendations}\nFollow-up Plan: ${csSuggestion.follow_up_plan}`.trim(),
    }))
    setAlert({ type: 'success', message: 'AI suggestions applied to the form.' })
  }, [csSuggestion])

  const handleSaveCaseSheet = useCallback(() => {
    if (!selectedPatientId || !csForm.symptoms.trim()) {
      setAlert({ type: 'error', message: 'Patient and symptoms are required.' })
      return
    }
    const patient = patients.find(p => p.id === selectedPatientId)
    const newCS: CaseSheet = {
      id: String(Date.now()),
      patientId: selectedPatientId,
      patientName: patient?.name || '',
      date: '2026-02-25',
      symptoms: csForm.symptoms,
      diagnosis: csForm.diagnosis,
      medicines: csForm.medicines.filter(m => m.trim()),
      followUp: csForm.followUp,
      notes: csForm.notes,
    }
    setCaseSheets(prev => [newCS, ...prev])
    setCsForm({ symptoms: '', diagnosis: '', medicines: [''], followUp: '', notes: '' })
    setCsSuggestion(null)
    setAlert({ type: 'success', message: 'Case sheet saved successfully.' })
  }, [selectedPatientId, csForm, patients])

  const handleGenerateInsights = useCallback(async () => {
    setInsightsLoading(true)
    setRevenueInsight(null)
    try {
      const revenueData = reportView === 'daily' ? DAILY_REVENUE : MONTHLY_REVENUE
      const payload = JSON.stringify({
        period: reportView,
        revenue_data: revenueData,
        date_range: reportView === 'daily' ? 'February 19-25, 2026' : 'September 2025 - February 2026',
        currency: 'INR',
      })
      const result = await callAIAgent(
        `Analyze the following clinic revenue data and provide insights, trends, and recommendations: ${payload}`,
        AGENT_IDS.revenue
      )
      if (result.success) {
        const data = result.response?.result
        const insight: RevenueInsight = {
          revenue_summary: data?.revenue_summary || '',
          trends: Array.isArray(data?.trends) ? data.trends : [],
          recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
          key_metrics: {
            total_revenue: data?.key_metrics?.total_revenue || '',
            patient_count: data?.key_metrics?.patient_count || '',
            avg_per_patient: data?.key_metrics?.avg_per_patient || '',
            peak_period: data?.key_metrics?.peak_period || '',
          },
        }
        setRevenueInsight(insight)
      } else {
        setAlert({ type: 'error', message: result.error || 'Revenue insights generation failed.' })
      }
    } catch {
      setAlert({ type: 'error', message: 'Failed to connect to Revenue Insights agent.' })
    } finally {
      setInsightsLoading(false)
    }
  }, [reportView])

  const handleAddStaff = useCallback(() => {
    if (!staffForm.name.trim() || !staffForm.email.trim()) {
      setAlert({ type: 'error', message: 'Name and email are required.' })
      return
    }
    const newStaff: StaffMember = { id: String(Date.now()), ...staffForm }
    setStaff(prev => [...prev, newStaff])
    setStaffForm({ name: '', email: '', role: 'Staff' })
    setShowStaffModal(false)
    setAlert({ type: 'success', message: `${staffForm.name} added to the team.` })
  }, [staffForm])

  const handleExportCSV = useCallback(() => {
    const data = reportView === 'daily' ? DAILY_REVENUE : MONTHLY_REVENUE
    const csv = ['Date,Revenue (INR),Patients', ...data.map(r => `${r.date},${r.revenue},${r.patients}`)].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `revenue_${reportView}_report.csv`
    a.click()
    URL.revokeObjectURL(url)
    setAlert({ type: 'success', message: 'CSV exported successfully.' })
  }, [reportView])

  const handleDeletePatient = useCallback((id: string) => {
    setPatients(prev => prev.filter(p => p.id !== id))
    setAlert({ type: 'success', message: 'Patient record removed.' })
  }, [])

  const handleCancelAppointment = useCallback((id: string) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Cancelled' as const } : a))
  }, [])

  // ─── NAV ITEMS ─────────────────────────────────────────────────────────────
  const navItems: { id: Screen; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: language === 'ta' ? 'முகப்பு' : 'Dashboard', icon: <MdDashboard className="w-6 h-6" /> },
    { id: 'patients', label: language === 'ta' ? 'நோயாளிகள்' : 'Patients', icon: <MdPeople className="w-6 h-6" /> },
    { id: 'appointments', label: language === 'ta' ? 'சந்திப்புகள்' : 'Appointments', icon: <MdCalendarToday className="w-6 h-6" /> },
    { id: 'casesheets', label: language === 'ta' ? 'மருத்துவ பதிவு' : 'Case Sheets', icon: <MdDescription className="w-6 h-6" /> },
    { id: 'reports', label: language === 'ta' ? 'அறிக்கைகள்' : 'Reports', icon: <MdBarChart className="w-6 h-6" /> },
    { id: 'settings', label: language === 'ta' ? 'அமைப்புகள்' : 'Settings', icon: <MdSettings className="w-6 h-6" /> },
  ]

  // ─── TIME SLOTS ────────────────────────────────────────────────────────────
  const timeSlots = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM']

  // ─── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen bg-white overflow-hidden font-sans">
      {/* ── SIDEBAR ── */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'} transition-all duration-300 border-r-2 border-black flex-shrink-0 flex flex-col`} style={{ backgroundColor: 'hsl(0,0%,96%)' }}>
        {/* Logo */}
        <div className="p-5 border-b-2 border-black">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: PRIMARY }}>
              <MdLocalHospital className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-black tracking-wide">MaruthuvaOS</h1>
              <p className="text-xs text-gray-600 font-medium">{language === 'ta' ? 'பாரம்பரிய மருத்துவம்' : 'Traditional Medicine'}</p>
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left font-semibold tracking-wide transition-colors focus:ring-2 focus:outline-none min-h-[48px] ${
                screen === item.id ? 'text-white' : 'text-black hover:bg-[hsl(0,0%,90%)]'
              }`}
              style={screen === item.id ? { backgroundColor: PRIMARY, color: 'white' } : {}}
              aria-label={item.label}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Language Toggle */}
        <div className="p-4 border-t-2 border-black">
          <label className="text-xs font-bold text-black tracking-wide block mb-2">
            {language === 'ta' ? 'மொழி' : 'Language'}
          </label>
          <div className="flex border-2 border-black rounded-lg overflow-hidden">
            <button onClick={() => setLanguage('en')} className={`flex-1 py-2 text-sm font-semibold transition-colors min-h-[40px] ${language === 'en' ? 'text-white' : 'text-black'}`} style={language === 'en' ? { backgroundColor: PRIMARY } : {}}>
              English
            </button>
            <button onClick={() => setLanguage('ta')} className={`flex-1 py-2 text-sm font-semibold transition-colors min-h-[40px] ${language === 'ta' ? 'text-white' : 'text-black'}`} style={language === 'ta' ? { backgroundColor: PRIMARY } : {}}>
              தமிழ்
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b-2 border-black bg-white">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg hover:bg-gray-100 focus:ring-2 focus:outline-none" aria-label="Toggle sidebar">
              <MdMenu className="w-6 h-6 text-black" />
            </button>
            <h2 className="text-xl font-bold text-black tracking-wide">
              {navItems.find(n => n.id === screen)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: PRIMARY }}>
              <MdVerified className="w-4 h-4" /> Doctor
            </span>
          </div>
        </header>

        {/* Alert */}
        <div className="px-6 pt-4">
          {alert && <InlineAlert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
        </div>

        {/* Screen Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">

          {/* ═══════════════════════════════════════════════════════════════════
              DASHBOARD
              ═══════════════════════════════════════════════════════════════════ */}
          {screen === 'dashboard' && (
            <div className="space-y-6 pt-2">
              {/* Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: language === 'ta' ? 'இன்றைய நோயாளிகள்' : "Today's Patients", value: todayPatientCount, icon: <MdPeople className="w-7 h-7" />, trend: '+3', up: true },
                  { label: language === 'ta' ? 'இன்றைய வருவாய்' : "Today's Revenue", value: `₹${todayRevenue.toLocaleString()}`, icon: <MdCurrencyRupee className="w-7 h-7" />, trend: '+12%', up: true },
                  { label: language === 'ta' ? 'வரவிருக்கும் சந்திப்புகள்' : 'Upcoming Appointments', value: todayAllAppointments.filter(a => a.status !== 'Cancelled').length, icon: <MdCalendarToday className="w-7 h-7" />, trend: '5 today', up: true },
                  { label: language === 'ta' ? 'திட்ட நிலை' : 'Plan Status', value: language === 'ta' ? 'செயலில்' : 'Active', icon: <MdVerified className="w-7 h-7" />, trend: 'Pro Plan', up: true },
                ].map((card, i) => (
                  <div key={i} className="border-2 border-black rounded-lg p-5 bg-white">
                    <div className="flex items-start justify-between mb-3">
                      <div className="p-2 rounded-lg" style={{ backgroundColor: 'hsl(0,0%,92%)' }}>
                        {card.icon}
                      </div>
                      <span className={`inline-flex items-center gap-1 text-sm font-semibold ${card.up ? 'text-green-700' : 'text-red-700'}`}>
                        {card.up ? <MdTrendingUp className="w-4 h-4" /> : <MdTrendingDown className="w-4 h-4" />}
                        {card.trend}
                      </span>
                    </div>
                    <div className="text-3xl font-bold text-black tracking-wide">{card.value}</div>
                    <div className="text-sm font-medium text-gray-600 mt-1 tracking-wide">{card.label}</div>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-3">
                <button onClick={() => { setScreen('patients'); setShowPatientModal(true) }} className="inline-flex items-center gap-2 px-6 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none transition-colors" style={{ backgroundColor: PRIMARY }}>
                  <MdAdd className="w-5 h-5" /> {language === 'ta' ? 'புதிய நோயாளி' : 'New Patient'}
                </button>
                <button onClick={() => { setScreen('appointments'); setShowBookingModal(true) }} className="inline-flex items-center gap-2 px-6 rounded-full border-2 border-black text-black font-bold tracking-wide min-h-[52px] hover:bg-gray-100 focus:ring-2 focus:outline-none transition-colors">
                  <MdCalendarToday className="w-5 h-5" /> {language === 'ta' ? 'சந்திப்பு முன்பதிவு' : 'Book Appointment'}
                </button>
              </div>

              {/* Two Column: Appointments + Recent Patients */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Today's Appointments */}
                <div className="border-2 border-black rounded-lg overflow-hidden">
                  <div className="px-5 py-4 border-b-2 border-black bg-white">
                    <h3 className="font-bold text-black tracking-wide">{language === 'ta' ? 'இன்றைய சந்திப்புகள்' : "Today's Appointments"}</h3>
                  </div>
                  <div className="divide-y-2 divide-black">
                    {todayAllAppointments.length === 0 ? (
                      <div className="p-6 text-center text-gray-600 font-medium">
                        <MdCalendarToday className="w-10 h-10 mx-auto mb-2 text-gray-400" />
                        {language === 'ta' ? 'இன்று சந்திப்புகள் இல்லை' : 'No appointments today'}
                      </div>
                    ) : todayAllAppointments.map(appt => (
                      <div key={appt.id} className="flex items-center justify-between px-5 py-3">
                        <div>
                          <span className="font-bold text-black tracking-wide">{appt.time}</span>
                          <span className="mx-2 text-gray-400">|</span>
                          <span className="font-medium text-black">{appt.patientName}</span>
                        </div>
                        <StatusBadge status={appt.status} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Patients */}
                <div className="border-2 border-black rounded-lg overflow-hidden">
                  <div className="px-5 py-4 border-b-2 border-black bg-white">
                    <h3 className="font-bold text-black tracking-wide">{language === 'ta' ? 'சமீபத்திய நோயாளிகள்' : 'Recent Patients'}</h3>
                  </div>
                  <div className="divide-y-2 divide-black">
                    {patients.slice(0, 5).map(p => (
                      <div key={p.id} className="flex items-center justify-between px-5 py-3">
                        <div>
                          <span className="font-bold text-black tracking-wide">{p.name}</span>
                          <span className="text-sm text-gray-600 ml-2">({p.age}, {p.gender})</span>
                        </div>
                        <span className="text-sm font-medium text-gray-600">{p.lastVisit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              PATIENTS
              ═══════════════════════════════════════════════════════════════════ */}
          {screen === 'patients' && (
            <div className="space-y-4 pt-2">
              {/* Top Bar */}
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="relative flex-1 max-w-md w-full">
                  <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="text" placeholder={language === 'ta' ? 'நோயாளி தேடு...' : 'Search patients...'}
                    value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 min-h-[48px] border-2 border-black rounded-lg text-black font-medium tracking-wide focus:ring-2 focus:outline-none" style={{ '--tw-ring-color': PRIMARY } as React.CSSProperties}
                  />
                </div>
                <button onClick={() => setShowPatientModal(true)} className="inline-flex items-center gap-2 px-6 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none" style={{ backgroundColor: PRIMARY }}>
                  <MdAdd className="w-5 h-5" /> {language === 'ta' ? 'நோயாளி பதிவு' : 'Register Patient'}
                </button>
              </div>

              {/* Patient Table */}
              <div className="border-2 border-black rounded-lg overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-black" style={{ backgroundColor: 'hsl(0,0%,92%)' }}>
                      {[language === 'ta' ? 'பெயர்' : 'Name', language === 'ta' ? 'வயது' : 'Age', language === 'ta' ? 'தொலைபேசி' : 'Phone', language === 'ta' ? 'புகார்' : 'Complaint', language === 'ta' ? 'கடைசி வருகை' : 'Last Visit', language === 'ta' ? 'செயல்கள்' : 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-bold text-black tracking-wide text-sm">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPatients.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-600 font-medium">
                        <MdPeople className="w-10 h-10 mx-auto mb-2 text-gray-400" />
                        {language === 'ta' ? 'நோயாளிகள் இல்லை — முதல் நோயாளியை பதிவு செய்யுங்கள்' : 'No patients found — Register your first patient'}
                      </td></tr>
                    ) : filteredPatients.map((p, i) => (
                      <tr key={p.id} className={`border-b border-gray-200 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                        <td className="px-4 py-3 font-semibold text-black tracking-wide">{p.name}</td>
                        <td className="px-4 py-3 font-medium text-black">{p.age}</td>
                        <td className="px-4 py-3 font-medium text-black">{p.phone}</td>
                        <td className="px-4 py-3 font-medium text-gray-700">{p.complaint}</td>
                        <td className="px-4 py-3 font-medium text-gray-600">{p.lastVisit}</td>
                        <td className="px-4 py-3">
                          <button onClick={() => handleDeletePatient(p.id)} className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg hover:bg-red-50 text-red-700 focus:ring-2 focus:outline-none" aria-label={`Delete ${p.name}`}>
                            <MdDelete className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              APPOINTMENTS
              ═══════════════════════════════════════════════════════════════════ */}
          {screen === 'appointments' && (
            <div className="space-y-4 pt-2">
              {/* Top Controls */}
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex items-center gap-3">
                  <label className="font-bold text-black tracking-wide text-sm">{language === 'ta' ? 'தேதி:' : 'Date:'}</label>
                  <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" />
                </div>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => setShowBookingModal(true)} className="inline-flex items-center gap-2 px-6 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none" style={{ backgroundColor: PRIMARY }}>
                    <MdAdd className="w-5 h-5" /> {language === 'ta' ? 'சந்திப்பு முன்பதிவு' : 'Book Appointment'}
                  </button>
                  <button onClick={handleSmartSchedule} className="inline-flex items-center gap-2 px-6 rounded-full border-2 border-black text-black font-bold tracking-wide min-h-[52px] hover:bg-gray-100 focus:ring-2 focus:outline-none">
                    <MdAutoAwesome className="w-5 h-5" /> {language === 'ta' ? 'ஸ்மார்ட் அட்டவணை' : 'Smart Schedule'}
                  </button>
                </div>
              </div>

              {/* Appointments Table */}
              <div className="border-2 border-black rounded-lg overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-black" style={{ backgroundColor: 'hsl(0,0%,92%)' }}>
                      {[language === 'ta' ? 'நேரம்' : 'Time', language === 'ta' ? 'நோயாளி' : 'Patient', language === 'ta' ? 'நிலை' : 'Status', language === 'ta' ? 'செயல்கள்' : 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-bold text-black tracking-wide text-sm">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {todayAppointments.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-600 font-medium">
                        <MdCalendarToday className="w-10 h-10 mx-auto mb-2 text-gray-400" />
                        {language === 'ta' ? 'இந்த தேதியில் சந்திப்புகள் இல்லை' : 'No appointments for this date'}
                      </td></tr>
                    ) : todayAppointments.map((a, i) => (
                      <tr key={a.id} className={`border-b border-gray-200 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                        <td className="px-4 py-3 font-bold text-black tracking-wide">{a.time}</td>
                        <td className="px-4 py-3 font-semibold text-black">{a.patientName}</td>
                        <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button onClick={() => handleComposeReminder(a)} className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg hover:bg-blue-50 focus:ring-2 focus:outline-none" style={{ color: PRIMARY }} aria-label={`Compose reminder for ${a.patientName}`}>
                              <MdMessage className="w-5 h-5" />
                            </button>
                            {a.status !== 'Cancelled' && (
                              <button onClick={() => handleCancelAppointment(a.id)} className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg hover:bg-red-50 text-red-700 focus:ring-2 focus:outline-none" aria-label={`Cancel appointment for ${a.patientName}`}>
                                <MdCancel className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              CASE SHEETS
              ═══════════════════════════════════════════════════════════════════ */}
          {screen === 'casesheets' && (
            <div className="space-y-6 pt-2">
              {/* Patient Selector */}
              <div>
                <label className="block text-sm font-bold text-black tracking-wide mb-2">{language === 'ta' ? 'நோயாளி தேர்வு' : 'Select Patient'}</label>
                <select value={selectedPatientId} onChange={e => setSelectedPatientId(e.target.value)} className="w-full max-w-md min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none">
                  <option value="">{language === 'ta' ? '-- நோயாளியை தேர்ந்தெடுக்கவும் --' : '-- Select a patient --'}</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.age}, {p.gender})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Case Sheet Form */}
                <div className="border-2 border-black rounded-lg p-5 space-y-4">
                  <h3 className="font-bold text-black tracking-wide text-lg">{language === 'ta' ? 'மருத்துவ பதிவு படிவம்' : 'Case Sheet Form'}</h3>

                  <div>
                    <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'அறிகுறிகள்' : 'Symptoms'}</label>
                    <textarea value={csForm.symptoms} onChange={e => setCsForm(prev => ({ ...prev, symptoms: e.target.value }))} rows={3} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 py-3 font-medium text-black focus:ring-2 focus:outline-none leading-relaxed tracking-wide" placeholder={language === 'ta' ? 'அறிகுறிகளை உள்ளிடவும்...' : 'Enter symptoms...'} />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'நோயறிதல்' : 'Diagnosis'}</label>
                    <textarea value={csForm.diagnosis} onChange={e => setCsForm(prev => ({ ...prev, diagnosis: e.target.value }))} rows={3} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 py-3 font-medium text-black focus:ring-2 focus:outline-none leading-relaxed tracking-wide" placeholder={language === 'ta' ? 'நோயறிதலை உள்ளிடவும்...' : 'Enter diagnosis...'} />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'மருந்துகள் / மூலிகைகள்' : 'Medicines / Herbs'}</label>
                    {csForm.medicines.map((med, idx) => (
                      <div key={idx} className="flex gap-2 mb-2">
                        <input type="text" value={med} onChange={e => { const m = [...csForm.medicines]; m[idx] = e.target.value; setCsForm(prev => ({ ...prev, medicines: m })) }} className="flex-1 min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" placeholder={`Medicine ${idx + 1}`} />
                        {csForm.medicines.length > 1 && (
                          <button onClick={() => setCsForm(prev => ({ ...prev, medicines: prev.medicines.filter((_, i) => i !== idx) }))} className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg hover:bg-red-50 text-red-700" aria-label="Remove medicine">
                            <MdClose className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button onClick={() => setCsForm(prev => ({ ...prev, medicines: [...prev.medicines, ''] }))} className="inline-flex items-center gap-1 text-sm font-semibold min-h-[40px] px-3 rounded-lg hover:bg-gray-100" style={{ color: PRIMARY }}>
                      <MdAdd className="w-4 h-4" /> {language === 'ta' ? 'மருந்து சேர்' : 'Add Medicine'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'தொடர் சிகிச்சை தேதி' : 'Follow-up Date'}</label>
                      <input type="date" value={csForm.followUp} onChange={e => setCsForm(prev => ({ ...prev, followUp: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'குறிப்புகள்' : 'Notes'}</label>
                    <textarea value={csForm.notes} onChange={e => setCsForm(prev => ({ ...prev, notes: e.target.value }))} rows={2} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 py-3 font-medium text-black focus:ring-2 focus:outline-none leading-relaxed tracking-wide" placeholder={language === 'ta' ? 'கூடுதல் குறிப்புகள்...' : 'Additional notes...'} />
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button onClick={handleCaseSheetAI} disabled={csAiLoading} className="inline-flex items-center gap-2 px-6 rounded-full border-2 border-black text-black font-bold tracking-wide min-h-[52px] hover:bg-gray-100 focus:ring-2 focus:outline-none disabled:opacity-50">
                      <MdAutoAwesome className="w-5 h-5" /> {csAiLoading ? (language === 'ta' ? 'பகுப்பாய்வு...' : 'Analyzing...') : (language === 'ta' ? 'AI உதவி' : 'AI Assist')}
                    </button>
                    <button onClick={handleSaveCaseSheet} className="inline-flex items-center gap-2 px-6 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none" style={{ backgroundColor: PRIMARY }}>
                      <MdCheckCircle className="w-5 h-5" /> {language === 'ta' ? 'பதிவு சேமி' : 'Save Case Sheet'}
                    </button>
                  </div>
                </div>

                {/* AI Suggestions Panel */}
                <div className="space-y-4">
                  {csAiLoading && (
                    <div className="border-2 border-black rounded-lg p-5">
                      <Spinner label={language === 'ta' ? 'AI பரிந்துரைகளை உருவாக்குகிறது...' : 'Generating AI suggestions...'} />
                    </div>
                  )}
                  {csSuggestion && !csAiLoading && (
                    <div className="border-2 border-black rounded-lg p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-black tracking-wide flex items-center gap-2">
                          <MdAutoAwesome className="w-5 h-5" style={{ color: PRIMARY }} />
                          {language === 'ta' ? 'AI பரிந்துரைகள்' : 'AI Suggestions'}
                        </h3>
                        <button onClick={handleAcceptSuggestions} className="inline-flex items-center gap-1 px-4 rounded-full text-white font-bold tracking-wide min-h-[40px] text-sm" style={{ backgroundColor: ACCENT_GREEN }}>
                          <MdCheckCircle className="w-4 h-4" /> {language === 'ta' ? 'ஏற்கவும்' : 'Accept'}
                        </button>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'சிகிச்சை குறிப்புகள்' : 'Treatment Notes'}</h4>
                        <p className="text-sm font-medium text-gray-800 leading-relaxed">{csSuggestion.treatment_notes}</p>
                      </div>

                      {Array.isArray(csSuggestion.medicines) && csSuggestion.medicines.length > 0 && (
                        <div>
                          <h4 className="text-sm font-bold text-black tracking-wide mb-2">{language === 'ta' ? 'மருந்து பரிந்துரைகள்' : 'Medicine Recommendations'}</h4>
                          <div className="border-2 border-black rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-b-2 border-black" style={{ backgroundColor: 'hsl(0,0%,92%)' }}>
                                  <th className="px-3 py-2 text-left font-bold">{language === 'ta' ? 'மருந்து' : 'Medicine'}</th>
                                  <th className="px-3 py-2 text-left font-bold">{language === 'ta' ? 'அளவு' : 'Dosage'}</th>
                                  <th className="px-3 py-2 text-left font-bold">{language === 'ta' ? 'காலம்' : 'Duration'}</th>
                                </tr>
                              </thead>
                              <tbody>
                                {csSuggestion.medicines.map((m, i) => (
                                  <tr key={i} className={`border-b border-gray-200 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                                    <td className="px-3 py-2 font-semibold">{m.name}</td>
                                    <td className="px-3 py-2">{m.dosage}</td>
                                    <td className="px-3 py-2">{m.duration}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      <div>
                        <h4 className="text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'உணவு ஆலோசனை' : 'Dietary Advice'}</h4>
                        <p className="text-sm font-medium text-gray-800 leading-relaxed">{csSuggestion.dietary_advice}</p>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'வாழ்க்கை முறை பரிந்துரைகள்' : 'Lifestyle Recommendations'}</h4>
                        <p className="text-sm font-medium text-gray-800 leading-relaxed">{csSuggestion.lifestyle_recommendations}</p>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'தொடர் சிகிச்சை திட்டம்' : 'Follow-up Plan'}</h4>
                        <p className="text-sm font-medium text-gray-800 leading-relaxed">{csSuggestion.follow_up_plan}</p>
                      </div>

                      {csSuggestion.disclaimer && (
                        <div className="p-3 rounded-lg border-2 text-sm font-medium text-gray-600 leading-relaxed" style={{ backgroundColor: 'hsl(0,0%,92%)', borderColor: 'hsl(0,0%,70%)' }}>
                          {csSuggestion.disclaimer}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Case Sheet History */}
              <div className="border-2 border-black rounded-lg overflow-hidden">
                <div className="px-5 py-4 border-b-2 border-black">
                  <h3 className="font-bold text-black tracking-wide">{language === 'ta' ? 'பதிவு வரலாறு' : 'Case Sheet History'}</h3>
                </div>
                {caseSheets.length === 0 ? (
                  <div className="p-6 text-center text-gray-600 font-medium">
                    <MdDescription className="w-10 h-10 mx-auto mb-2 text-gray-400" />
                    {language === 'ta' ? 'பதிவுகள் இல்லை' : 'No case sheets yet'}
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {caseSheets.filter(cs => !selectedPatientId || cs.patientId === selectedPatientId).map(cs => (
                      <div key={cs.id} className="px-5 py-3">
                        <button onClick={() => setExpandedCaseSheet(expandedCaseSheet === cs.id ? null : cs.id)} className="w-full flex items-center justify-between min-h-[48px] focus:outline-none">
                          <div className="text-left">
                            <span className="font-bold text-black tracking-wide">{cs.patientName}</span>
                            <span className="text-sm text-gray-600 ml-3">{cs.date}</span>
                            <span className="text-sm text-gray-500 ml-3">{cs.diagnosis.substring(0, 50)}...</span>
                          </div>
                          {expandedCaseSheet === cs.id ? <MdExpandLess className="w-5 h-5" /> : <MdExpandMore className="w-5 h-5" />}
                        </button>
                        {expandedCaseSheet === cs.id && (
                          <div className="mt-3 p-4 rounded-lg space-y-2" style={{ backgroundColor: 'hsl(0,0%,96%)' }}>
                            <p className="text-sm"><span className="font-bold">{language === 'ta' ? 'அறிகுறிகள்:' : 'Symptoms:'}</span> {cs.symptoms}</p>
                            <p className="text-sm"><span className="font-bold">{language === 'ta' ? 'நோயறிதல்:' : 'Diagnosis:'}</span> {cs.diagnosis}</p>
                            <p className="text-sm"><span className="font-bold">{language === 'ta' ? 'மருந்துகள்:' : 'Medicines:'}</span> {cs.medicines.join(', ')}</p>
                            <p className="text-sm"><span className="font-bold">{language === 'ta' ? 'தொடர் சிகிச்சை:' : 'Follow-up:'}</span> {cs.followUp}</p>
                            {cs.notes && <p className="text-sm"><span className="font-bold">{language === 'ta' ? 'குறிப்புகள்:' : 'Notes:'}</span> {cs.notes}</p>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              REPORTS
              ═══════════════════════════════════════════════════════════════════ */}
          {screen === 'reports' && (
            <div className="space-y-6 pt-2">
              {/* View Toggle */}
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex border-2 border-black rounded-lg overflow-hidden">
                  <button onClick={() => { setReportView('daily'); setRevenueInsight(null) }} className={`px-6 min-h-[48px] font-bold tracking-wide text-sm transition-colors ${reportView === 'daily' ? 'text-white' : 'text-black'}`} style={reportView === 'daily' ? { backgroundColor: PRIMARY } : {}}>
                    {language === 'ta' ? 'தினசரி' : 'Daily'}
                  </button>
                  <button onClick={() => { setReportView('monthly'); setRevenueInsight(null) }} className={`px-6 min-h-[48px] font-bold tracking-wide text-sm transition-colors ${reportView === 'monthly' ? 'text-white' : 'text-black'}`} style={reportView === 'monthly' ? { backgroundColor: PRIMARY } : {}}>
                    {language === 'ta' ? 'மாதாந்திர' : 'Monthly'}
                  </button>
                </div>
                <div className="flex gap-3">
                  <button onClick={handleGenerateInsights} disabled={insightsLoading} className="inline-flex items-center gap-2 px-6 rounded-full border-2 border-black text-black font-bold tracking-wide min-h-[52px] hover:bg-gray-100 focus:ring-2 focus:outline-none disabled:opacity-50">
                    <MdInsights className="w-5 h-5" /> {insightsLoading ? (language === 'ta' ? 'பகுப்பாய்வு...' : 'Analyzing...') : (language === 'ta' ? 'நுண்ணறிவுகள்' : 'Generate Insights')}
                  </button>
                  <button onClick={handleExportCSV} className="inline-flex items-center gap-2 px-6 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none" style={{ backgroundColor: ACCENT_GREEN }}>
                    <MdDownload className="w-5 h-5" /> {language === 'ta' ? 'CSV ஏற்றுமதி' : 'Export CSV'}
                  </button>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(() => {
                  const data = reportView === 'daily' ? DAILY_REVENUE : MONTHLY_REVENUE
                  const totalRev = data.reduce((s, d) => s + d.revenue, 0)
                  const totalPat = data.reduce((s, d) => s + d.patients, 0)
                  return [
                    { label: language === 'ta' ? 'மொத்த வருவாய்' : 'Total Revenue', value: `₹${totalRev.toLocaleString()}` },
                    { label: language === 'ta' ? 'நோயாளி எண்ணிக்கை' : 'Patient Count', value: totalPat },
                    { label: language === 'ta' ? 'சராசரி / நோயாளி' : 'Avg per Patient', value: `₹${totalPat > 0 ? Math.round(totalRev / totalPat).toLocaleString() : 0}` },
                  ].map((c, i) => (
                    <div key={i} className="border-2 border-black rounded-lg p-5">
                      <div className="text-3xl font-bold text-black tracking-wide">{c.value}</div>
                      <div className="text-sm font-medium text-gray-600 mt-1 tracking-wide">{c.label}</div>
                    </div>
                  ))
                })()}
              </div>

              {/* Chart */}
              <div className="border-2 border-black rounded-lg p-5">
                <h3 className="font-bold text-black tracking-wide mb-4">{language === 'ta' ? 'வருவாய் விளக்கப்படம்' : 'Revenue Chart'}</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportView === 'daily' ? DAILY_REVENUE : MONTHLY_REVENUE}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,88%)" />
                      <XAxis dataKey="date" tick={{ fill: 'black', fontWeight: 600 }} />
                      <YAxis tick={{ fill: 'black', fontWeight: 600 }} />
                      <Tooltip contentStyle={{ border: '2px solid black', borderRadius: '0.5rem', fontWeight: 600 }} />
                      <Bar dataKey="revenue" fill={PRIMARY} radius={[4, 4, 0, 0]} name="Revenue (₹)" />
                      <Bar dataKey="patients" fill={ACCENT_GREEN} radius={[4, 4, 0, 0]} name="Patients" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* AI Insights */}
              {insightsLoading && (
                <div className="border-2 border-black rounded-lg p-5">
                  <Spinner label={language === 'ta' ? 'வருவாய் நுண்ணறிவுகளை உருவாக்குகிறது...' : 'Generating revenue insights...'} />
                </div>
              )}
              {revenueInsight && !insightsLoading && (
                <div className="border-2 border-black rounded-lg p-5 space-y-5">
                  <h3 className="font-bold text-black tracking-wide flex items-center gap-2">
                    <MdInsights className="w-5 h-5" style={{ color: PRIMARY }} />
                    {language === 'ta' ? 'AI வருவாய் நுண்ணறிவுகள்' : 'AI Revenue Insights'}
                  </h3>

                  <div>
                    <h4 className="text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'சுருக்கம்' : 'Summary'}</h4>
                    <p className="text-sm font-medium text-gray-800 leading-relaxed">{revenueInsight.revenue_summary}</p>
                  </div>

                  {/* Key Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: language === 'ta' ? 'மொத்த வருவாய்' : 'Total Revenue', value: revenueInsight.key_metrics.total_revenue },
                      { label: language === 'ta' ? 'நோயாளி எண்ணிக்கை' : 'Patient Count', value: revenueInsight.key_metrics.patient_count },
                      { label: language === 'ta' ? 'சராசரி / நோயாளி' : 'Avg / Patient', value: revenueInsight.key_metrics.avg_per_patient },
                      { label: language === 'ta' ? 'உச்ச காலம்' : 'Peak Period', value: revenueInsight.key_metrics.peak_period },
                    ].map((m, i) => (
                      <div key={i} className="p-3 rounded-lg border-2 border-gray-300">
                        <div className="text-lg font-bold text-black">{m.value}</div>
                        <div className="text-xs font-medium text-gray-600">{m.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Trends */}
                  {Array.isArray(revenueInsight.trends) && revenueInsight.trends.length > 0 && (
                    <div>
                      <h4 className="text-sm font-bold text-black tracking-wide mb-2">{language === 'ta' ? 'போக்குகள்' : 'Trends'}</h4>
                      <div className="border-2 border-black rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b-2 border-black" style={{ backgroundColor: 'hsl(0,0%,92%)' }}>
                              <th className="px-3 py-2 text-left font-bold">{language === 'ta' ? 'அளவீடு' : 'Metric'}</th>
                              <th className="px-3 py-2 text-left font-bold">{language === 'ta' ? 'மதிப்பு' : 'Value'}</th>
                              <th className="px-3 py-2 text-left font-bold">{language === 'ta' ? 'மாற்றம்' : 'Change'}</th>
                              <th className="px-3 py-2 text-left font-bold">{language === 'ta' ? 'திசை' : 'Direction'}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {revenueInsight.trends.map((t, i) => (
                              <tr key={i} className={`border-b border-gray-200 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                                <td className="px-3 py-2 font-semibold">{t.metric}</td>
                                <td className="px-3 py-2">{t.value}</td>
                                <td className="px-3 py-2">{t.change}</td>
                                <td className="px-3 py-2">
                                  <span className={`inline-flex items-center gap-1 font-semibold ${t.direction === 'up' ? 'text-green-700' : t.direction === 'down' ? 'text-red-700' : 'text-gray-700'}`}>
                                    {t.direction === 'up' ? <MdTrendingUp className="w-4 h-4" /> : t.direction === 'down' ? <MdTrendingDown className="w-4 h-4" /> : null}
                                    {t.direction}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Recommendations */}
                  {Array.isArray(revenueInsight.recommendations) && revenueInsight.recommendations.length > 0 && (
                    <div>
                      <h4 className="text-sm font-bold text-black tracking-wide mb-2">{language === 'ta' ? 'பரிந்துரைகள்' : 'Recommendations'}</h4>
                      <div className="space-y-2">
                        {revenueInsight.recommendations.map((r, i) => (
                          <div key={i} className="p-3 rounded-lg border-2 border-gray-300">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-black text-sm">{r.title}</span>
                              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.priority === 'high' ? 'bg-red-100 text-red-800' : r.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                {r.priority}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-gray-700 leading-relaxed">{r.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════
              SETTINGS
              ═══════════════════════════════════════════════════════════════════ */}
          {screen === 'settings' && (
            <div className="space-y-4 pt-2">
              {/* Tabs */}
              <div className="flex border-2 border-black rounded-lg overflow-hidden w-fit">
                {[
                  { id: 'clinic' as const, label: language === 'ta' ? 'மருத்துவமனை' : 'Clinic Info' },
                  { id: 'subscription' as const, label: language === 'ta' ? 'சந்தா' : 'Subscription' },
                  { id: 'team' as const, label: language === 'ta' ? 'குழு' : 'Team' },
                  { id: 'language' as const, label: language === 'ta' ? 'மொழி' : 'Language' },
                ].map(tab => (
                  <button key={tab.id} onClick={() => setSettingsTab(tab.id)} className={`px-5 min-h-[48px] font-bold tracking-wide text-sm transition-colors ${settingsTab === tab.id ? 'text-white' : 'text-black hover:bg-gray-100'}`} style={settingsTab === tab.id ? { backgroundColor: PRIMARY } : {}}>
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Clinic Info */}
              {settingsTab === 'clinic' && (
                <div className="border-2 border-black rounded-lg p-5 max-w-2xl space-y-4">
                  <h3 className="font-bold text-black tracking-wide text-lg">{language === 'ta' ? 'மருத்துவமனை தகவல்' : 'Clinic Information'}</h3>
                  {[
                    { label: language === 'ta' ? 'பெயர்' : 'Clinic Name', key: 'name' as const },
                    { label: language === 'ta' ? 'முகவரி' : 'Address', key: 'address' as const },
                    { label: language === 'ta' ? 'உரிமம்' : 'License Number', key: 'license' as const },
                    { label: language === 'ta' ? 'தொலைபேசி' : 'Phone', key: 'phone' as const },
                  ].map(field => (
                    <div key={field.key}>
                      <label className="block text-sm font-bold text-black tracking-wide mb-1">{field.label}</label>
                      <input type="text" value={clinicInfo[field.key]} onChange={e => setClinicInfo(prev => ({ ...prev, [field.key]: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" />
                    </div>
                  ))}
                  <div>
                    <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'பயிற்சி வகை' : 'Practice Type'}</label>
                    <select value={clinicInfo.practice} onChange={e => setClinicInfo(prev => ({ ...prev, practice: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none">
                      <option value="Siddha">Siddha</option>
                      <option value="Ayurveda">Ayurveda</option>
                      <option value="Homeopathy">Homeopathy</option>
                    </select>
                  </div>
                  <button onClick={() => setAlert({ type: 'success', message: language === 'ta' ? 'மருத்துவமனை தகவல் புதுப்பிக்கப்பட்டது.' : 'Clinic information updated.' })} className="inline-flex items-center gap-2 px-6 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none" style={{ backgroundColor: PRIMARY }}>
                    <MdCheckCircle className="w-5 h-5" /> {language === 'ta' ? 'சேமி' : 'Save Changes'}
                  </button>
                </div>
              )}

              {/* Subscription */}
              {settingsTab === 'subscription' && (
                <div className="space-y-4 max-w-3xl">
                  <div className="border-2 border-black rounded-lg p-5 space-y-4">
                    <h3 className="font-bold text-black tracking-wide text-lg">{language === 'ta' ? 'தற்போதைய திட்டம்' : 'Current Plan'}</h3>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-black">Pro Plan</span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: ACCENT_GREEN }}>
                        <MdCheckCircle className="w-4 h-4" /> {language === 'ta' ? 'செயலில்' : 'Active'}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-black tracking-wide">{language === 'ta' ? 'இன்றைய நோயாளிகள்' : 'Patients Today'}</span>
                        <span className="text-sm font-bold text-black">{todayPatientCount} / 50</span>
                      </div>
                      <div className="w-full h-4 border-2 border-black rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${(todayPatientCount / 50) * 100}%`, backgroundColor: PRIMARY }} />
                      </div>
                    </div>

                    <div className="text-sm font-medium text-gray-700 space-y-1 leading-relaxed">
                      <p className="flex items-center gap-2"><MdCheckCircle className="w-4 h-4 text-green-700" /> {language === 'ta' ? 'நாளுக்கு 50 நோயாளிகள்' : 'Up to 50 patients per day'}</p>
                      <p className="flex items-center gap-2"><MdCheckCircle className="w-4 h-4 text-green-700" /> {language === 'ta' ? 'AI உதவி' : 'AI-powered assistance'}</p>
                      <p className="flex items-center gap-2"><MdCheckCircle className="w-4 h-4 text-green-700" /> {language === 'ta' ? 'WhatsApp நினைவூட்டல்கள்' : 'WhatsApp reminders'}</p>
                      <p className="flex items-center gap-2"><MdCheckCircle className="w-4 h-4 text-green-700" /> {language === 'ta' ? 'வருவாய் அறிக்கைகள்' : 'Revenue reports & insights'}</p>
                      <p className="flex items-center gap-2"><MdCheckCircle className="w-4 h-4 text-green-700" /> {language === 'ta' ? '5 பணியாளர் கணக்குகள்' : '5 staff accounts'}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { name: 'Starter', price: '₹999/mo', features: ['20 patients/day', 'Basic case sheets', 'Email support'], current: false },
                      { name: 'Enterprise', price: '₹4,999/mo', features: ['Unlimited patients', 'All AI features', 'Priority support', 'Custom branding', 'API access'], current: false },
                    ].map(plan => (
                      <div key={plan.name} className="border-2 border-black rounded-lg p-5 space-y-3">
                        <h4 className="text-lg font-bold text-black">{plan.name}</h4>
                        <div className="text-2xl font-bold" style={{ color: PRIMARY }}>{plan.price}</div>
                        <ul className="space-y-1">
                          {plan.features.map(f => (
                            <li key={f} className="flex items-center gap-2 text-sm font-medium text-gray-700">
                              <MdCheckCircle className="w-4 h-4 text-green-700" /> {f}
                            </li>
                          ))}
                        </ul>
                        <button className="w-full inline-flex items-center justify-center gap-2 px-6 rounded-full border-2 border-black text-black font-bold tracking-wide min-h-[52px] hover:bg-gray-100 focus:ring-2 focus:outline-none">
                          {language === 'ta' ? 'மேம்படுத்து' : 'Upgrade'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Team */}
              {settingsTab === 'team' && (
                <div className="space-y-4 max-w-2xl">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-black tracking-wide text-lg">{language === 'ta' ? 'குழு உறுப்பினர்கள்' : 'Team Members'}</h3>
                    <button onClick={() => setShowStaffModal(true)} className="inline-flex items-center gap-2 px-6 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none" style={{ backgroundColor: PRIMARY }}>
                      <MdAdd className="w-5 h-5" /> {language === 'ta' ? 'பணியாளர் சேர்' : 'Add Staff'}
                    </button>
                  </div>
                  <div className="border-2 border-black rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-black" style={{ backgroundColor: 'hsl(0,0%,92%)' }}>
                          <th className="px-4 py-3 text-left font-bold text-black tracking-wide text-sm">{language === 'ta' ? 'பெயர்' : 'Name'}</th>
                          <th className="px-4 py-3 text-left font-bold text-black tracking-wide text-sm">{language === 'ta' ? 'மின்னஞ்சல்' : 'Email'}</th>
                          <th className="px-4 py-3 text-left font-bold text-black tracking-wide text-sm">{language === 'ta' ? 'பங்கு' : 'Role'}</th>
                          <th className="px-4 py-3 text-left font-bold text-black tracking-wide text-sm">{language === 'ta' ? 'செயல்கள்' : 'Actions'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {staff.map((s, i) => (
                          <tr key={s.id} className={`border-b border-gray-200 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                            <td className="px-4 py-3 font-semibold text-black">{s.name}</td>
                            <td className="px-4 py-3 font-medium text-gray-700">{s.email}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold text-white`} style={{ backgroundColor: s.role === 'Doctor' ? PRIMARY : ACCENT_GREEN }}>
                                {s.role === 'Doctor' ? <MdVerified className="w-4 h-4" /> : <MdPeople className="w-4 h-4" />}
                                {s.role}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <button onClick={() => setStaff(prev => prev.filter(st => st.id !== s.id))} className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg hover:bg-red-50 text-red-700" aria-label={`Remove ${s.name}`}>
                                <MdDelete className="w-5 h-5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Language */}
              {settingsTab === 'language' && (
                <div className="border-2 border-black rounded-lg p-5 max-w-md space-y-4">
                  <h3 className="font-bold text-black tracking-wide text-lg">{language === 'ta' ? 'மொழி விருப்பம்' : 'Language Preference'}</h3>
                  <p className="text-sm font-medium text-gray-700 leading-relaxed">
                    {language === 'ta' ? 'உங்கள் விருப்பமான மொழியை தேர்ந்தெடுக்கவும். அனைத்து திரைகளிலும் பயன்படுத்தப்படும்.' : 'Select your preferred language. This will be applied across all screens.'}
                  </p>
                  <div className="flex border-2 border-black rounded-lg overflow-hidden w-fit">
                    <button onClick={() => setLanguage('en')} className={`px-8 min-h-[52px] font-bold tracking-wide transition-colors ${language === 'en' ? 'text-white' : 'text-black'}`} style={language === 'en' ? { backgroundColor: PRIMARY } : {}}>
                      English
                    </button>
                    <button onClick={() => setLanguage('ta')} className={`px-8 min-h-[52px] font-bold tracking-wide transition-colors ${language === 'ta' ? 'text-white' : 'text-black'}`} style={language === 'ta' ? { backgroundColor: PRIMARY } : {}}>
                      தமிழ்
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* ═══════════════════════════════════════════════════════════════════════
          MODALS
          ═══════════════════════════════════════════════════════════════════════ */}

      {/* Register Patient Modal */}
      <Modal open={showPatientModal} onClose={() => setShowPatientModal(false)} title={language === 'ta' ? 'நோயாளி பதிவு' : 'Register Patient'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'பெயர்' : 'Name'} *</label>
            <input type="text" value={patientForm.name} onChange={e => setPatientForm(p => ({ ...p, name: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" placeholder={language === 'ta' ? 'நோயாளி பெயர்' : 'Patient name'} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'வயது' : 'Age'}</label>
              <input type="number" value={patientForm.age} onChange={e => setPatientForm(p => ({ ...p, age: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'பாலினம்' : 'Gender'}</label>
              <div className="flex gap-4 min-h-[48px] items-center">
                {['Male', 'Female', 'Other'].map(g => (
                  <label key={g} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="gender" value={g} checked={patientForm.gender === g} onChange={e => setPatientForm(p => ({ ...p, gender: e.target.value }))} className="w-5 h-5 accent-blue-700" />
                    <span className="font-medium text-black text-sm">{g}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'தொலைபேசி' : 'Phone'} *</label>
            <input type="tel" value={patientForm.phone} onChange={e => setPatientForm(p => ({ ...p, phone: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" placeholder="9876543210" />
          </div>
          <div>
            <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'முகவரி' : 'Address'}</label>
            <input type="text" value={patientForm.address} onChange={e => setPatientForm(p => ({ ...p, address: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'முக்கிய புகார்' : 'Chief Complaint'}</label>
            <textarea value={patientForm.complaint} onChange={e => setPatientForm(p => ({ ...p, complaint: e.target.value }))} rows={3} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 py-3 font-medium text-black focus:ring-2 focus:outline-none leading-relaxed" placeholder={language === 'ta' ? 'முக்கிய புகாரை உள்ளிடவும்...' : 'Enter chief complaint...'} />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleRegisterPatient} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none" style={{ backgroundColor: PRIMARY }}>
              <MdCheckCircle className="w-5 h-5" /> {language === 'ta' ? 'பதிவு செய்' : 'Register'}
            </button>
            <button onClick={() => setShowPatientModal(false)} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-black text-black font-bold tracking-wide min-h-[52px] hover:bg-gray-100 focus:ring-2 focus:outline-none">
              {language === 'ta' ? 'ரத்து' : 'Cancel'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Book Appointment Modal */}
      <Modal open={showBookingModal} onClose={() => setShowBookingModal(false)} title={language === 'ta' ? 'சந்திப்பு முன்பதிவு' : 'Book Appointment'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'நோயாளி' : 'Patient'} *</label>
            <select value={bookingForm.patientId} onChange={e => setBookingForm(b => ({ ...b, patientId: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none">
              <option value="">{language === 'ta' ? '-- நோயாளியை தேர்ந்தெடுக்கவும் --' : '-- Select patient --'}</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'தேதி' : 'Date'}</label>
            <input type="date" value={bookingForm.date} onChange={e => setBookingForm(b => ({ ...b, date: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'நேரம்' : 'Time Slot'}</label>
            <select value={bookingForm.time} onChange={e => setBookingForm(b => ({ ...b, time: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none">
              {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleBookAppointment} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none" style={{ backgroundColor: PRIMARY }}>
              <MdCheckCircle className="w-5 h-5" /> {language === 'ta' ? 'முன்பதிவு' : 'Book'}
            </button>
            <button onClick={() => setShowBookingModal(false)} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-black text-black font-bold tracking-wide min-h-[52px] hover:bg-gray-100 focus:ring-2 focus:outline-none">
              {language === 'ta' ? 'ரத்து' : 'Cancel'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Smart Schedule Modal */}
      <Modal open={showSmartSchedule} onClose={() => setShowSmartSchedule(false)} title={language === 'ta' ? 'ஸ்மார்ட் அட்டவணை - AI பரிந்துரைகள்' : 'Smart Schedule - AI Recommendations'} wide>
        {smartScheduleLoading ? (
          <Spinner label={language === 'ta' ? 'சிறந்த நேரத்தை பகுப்பாய்வு செய்கிறது...' : 'Analyzing optimal time slots...'} />
        ) : smartScheduleResult ? (
          <div className="space-y-4">
            <p className="text-sm font-medium text-gray-700 leading-relaxed">{smartScheduleResult.summary}</p>
            {Array.isArray(smartScheduleResult.slots) && smartScheduleResult.slots.length > 0 ? (
              <div className="space-y-3">
                {smartScheduleResult.slots.map((slot, i) => (
                  <div key={i} className="border-2 border-black rounded-lg p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-black tracking-wide">{slot.time}</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold text-white" style={{ backgroundColor: slot.suitability_score >= 8 ? ACCENT_GREEN : slot.suitability_score >= 5 ? CHART_YELLOW : DESTRUCTIVE }}>
                          {slot.suitability_score}/10
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-600 mt-1 leading-relaxed">{slot.reason}</p>
                    </div>
                    <button onClick={() => { setBookingForm(b => ({ ...b, time: slot.time })); setShowSmartSchedule(false); setShowBookingModal(true) }} className="ml-4 inline-flex items-center gap-1 px-4 rounded-full text-white font-bold tracking-wide min-h-[40px] text-sm focus:ring-2 focus:outline-none" style={{ backgroundColor: PRIMARY }}>
                      <MdAdd className="w-4 h-4" /> {language === 'ta' ? 'தேர்வு' : 'Select'}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 font-medium">{language === 'ta' ? 'பரிந்துரைகள் இல்லை' : 'No recommendations available.'}</p>
            )}
          </div>
        ) : null}
      </Modal>

      {/* Reminder Composer Modal */}
      <Modal open={showReminderModal} onClose={() => setShowReminderModal(false)} title={language === 'ta' ? 'WhatsApp நினைவூட்டல்' : 'WhatsApp Reminder'} wide>
        {reminderLoading ? (
          <Spinner label={language === 'ta' ? 'தமிழ் நினைவூட்டல் உருவாக்குகிறது...' : 'Composing Tamil reminder message...'} />
        ) : reminderResult ? (
          <div className="space-y-4">
            {reminderAppointment && (
              <div className="p-3 rounded-lg text-sm font-medium" style={{ backgroundColor: 'hsl(0,0%,92%)' }}>
                <span className="font-bold">{language === 'ta' ? 'நோயாளி:' : 'Patient:'}</span> {reminderAppointment.patientName} | <span className="font-bold">{language === 'ta' ? 'தேதி:' : 'Date:'}</span> {reminderAppointment.date} | <span className="font-bold">{language === 'ta' ? 'நேரம்:' : 'Time:'}</span> {reminderAppointment.time}
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'தமிழ் செய்தி (திருத்தக்கூடியது)' : 'Tamil Message (editable)'}</label>
              <textarea value={editedTamilMessage} onChange={e => setEditedTamilMessage(e.target.value)} rows={5} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 py-3 font-medium text-black focus:ring-2 focus:outline-none leading-relaxed" />
              <div className="text-xs font-medium text-gray-500 mt-1">{editedTamilMessage.length} / 500 {language === 'ta' ? 'எழுத்துகள்' : 'characters'}</div>
            </div>

            <div>
              <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'ஆங்கில மொழிபெயர்ப்பு (குறிப்பு)' : 'English Translation (reference)'}</label>
              <div className="p-3 rounded-lg text-sm font-medium text-gray-700 leading-relaxed" style={{ backgroundColor: 'hsl(0,0%,96%)' }}>
                {reminderResult.english_translation}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button onClick={() => { setAlert({ type: 'success', message: language === 'ta' ? 'WhatsApp செய்தி அனுப்பப்பட்டது!' : 'WhatsApp message sent successfully!' }); setShowReminderModal(false) }} className="inline-flex items-center gap-2 px-6 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none" style={{ backgroundColor: ACCENT_GREEN }}>
                <MdWhatsApp className="w-5 h-5" /> {language === 'ta' ? 'WhatsApp வழியாக அனுப்பு' : 'Send via WhatsApp'}
              </button>
              <button onClick={() => { navigator.clipboard.writeText(editedTamilMessage); setAlert({ type: 'success', message: language === 'ta' ? 'செய்தி நகலெடுக்கப்பட்டது!' : 'Message copied to clipboard!' }) }} className="inline-flex items-center gap-2 px-6 rounded-full border-2 border-black text-black font-bold tracking-wide min-h-[52px] hover:bg-gray-100 focus:ring-2 focus:outline-none">
                <MdContentCopy className="w-5 h-5" /> {language === 'ta' ? 'நகலெடு' : 'Copy'}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Add Staff Modal */}
      <Modal open={showStaffModal} onClose={() => setShowStaffModal(false)} title={language === 'ta' ? 'பணியாளர் சேர்' : 'Add Staff Member'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'பெயர்' : 'Name'} *</label>
            <input type="text" value={staffForm.name} onChange={e => setStaffForm(s => ({ ...s, name: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'மின்னஞ்சல்' : 'Email'} *</label>
            <input type="email" value={staffForm.email} onChange={e => setStaffForm(s => ({ ...s, email: e.target.value }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-bold text-black tracking-wide mb-1">{language === 'ta' ? 'பங்கு' : 'Role'}</label>
            <select value={staffForm.role} onChange={e => setStaffForm(s => ({ ...s, role: e.target.value as 'Doctor' | 'Staff' }))} className="w-full min-h-[48px] border-2 border-black rounded-lg px-4 font-medium text-black focus:ring-2 focus:outline-none">
              <option value="Staff">{language === 'ta' ? 'பணியாளர்' : 'Staff'}</option>
              <option value="Doctor">{language === 'ta' ? 'மருத்துவர்' : 'Doctor'}</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleAddStaff} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full text-white font-bold tracking-wide min-h-[52px] focus:ring-2 focus:outline-none" style={{ backgroundColor: PRIMARY }}>
              <MdAdd className="w-5 h-5" /> {language === 'ta' ? 'சேர்' : 'Add'}
            </button>
            <button onClick={() => setShowStaffModal(false)} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-black text-black font-bold tracking-wide min-h-[52px] hover:bg-gray-100 focus:ring-2 focus:outline-none">
              {language === 'ta' ? 'ரத்து' : 'Cancel'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
