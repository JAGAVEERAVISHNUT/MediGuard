export type MedicineStatus = "Active" | "Paused" | "Completed"
export type DoseStatus = "Upcoming" | "Taken" | "Snoozed" | "Unconfirmed"
export type PageKey = "home" | "medicines" | "safety" | "schedule" | "care" | "smartBottle" | "profile" | "sideEffects" | "refills" | "reports" | "settings"

export interface Medicine {
  id: string
  name: string
  ingredient: string
  strength: string
  dosage: string
  frequency: string
  time: string
  secondTime?: string
  thirdTime?: string
  food: string
  duration: string
  startDate: string
  endDate?: string
  instructions: string
  doctor: string
  stock: number
  status: MedicineStatus
}

export interface Dose {
  id: string
  medicineId: string
  time: string
  status: DoseStatus
  confirmedAt?: string
}

export interface SideEffectReport {
  id: string
  medicine: string
  symptom: string
  dateTime: string
  severity: "Mild" | "Moderate" | "Severe"
  notes: string
}

export interface PrescriptionRecord {
  id: string
  title: string
  date: string
  doctor: string
  status: string
  fileName?: string
}

export interface AuditEvent {
  id: string
  label: string
  date: string
}

export interface AppData {
  profile: {
    firstName: string
    lastName: string
    dateOfBirth: string
    bloodType: string
    allergies: string
    conditions: string
    clinician: string
    clinicianPhone: string
    emergencyContact: string
    emergencyPhone: string
  }
  medicines: Medicine[]
  doses: Dose[]
  sideEffects: SideEffectReport[]
  prescriptions: PrescriptionRecord[]
  caregiver: {
    name: string
    relationship: string
    email: string
    consent: boolean
    shareDoses: boolean
    shareSafety: boolean
    escalation: boolean
  }
  notificationsEnabled: boolean
  notificationsRead: boolean
  soundEnabled: boolean
  soundStyle: "Soft chime" | "Bright chime"
  largeText: boolean
  language: "English"
  lastSafetyReview?: string
  audit: AuditEvent[]
}

export const seedData: AppData = {
  profile: { firstName: "Alex", lastName: "Morgan", dateOfBirth: "1968-04-16", bloodType: "", allergies: "Penicillin (synthetic demo profile)", conditions: "Type 2 diabetes and hypertension (synthetic demo profile)", clinician: "Dr. Priya Patel", clinicianPhone: "", emergencyContact: "Sarah Morgan", emergencyPhone: "" },
  medicines: [
    { id: "med-losartan", name: "Losartan", ingredient: "Losartan potassium", strength: "50 mg", dosage: "1 tablet", frequency: "Once daily", time: "8:00 AM", food: "With or without food", duration: "Ongoing", startDate: "2025-02-12", instructions: "", doctor: "Dr. Priya Patel", stock: 18, status: "Active" },
    { id: "med-metformin", name: "Metformin XR", ingredient: "Metformin hydrochloride", strength: "500 mg", dosage: "1 tablet", frequency: "Twice daily", time: "8:00 AM", secondTime: "6:00 PM", food: "With a meal", duration: "Ongoing", startDate: "2025-01-04", instructions: "", doctor: "Dr. Priya Patel", stock: 24, status: "Active" },
    { id: "med-vitamin-d", name: "Vitamin D3", ingredient: "Cholecalciferol", strength: "1,000 IU", dosage: "1 capsule", frequency: "Once daily", time: "1:00 PM", food: "With a meal", duration: "12 weeks", startDate: "2025-06-01", instructions: "", doctor: "Dr. Priya Patel", stock: 9, status: "Active" },
    { id: "med-atorvastatin", name: "Atorvastatin", ingredient: "Atorvastatin calcium", strength: "20 mg", dosage: "1 tablet", frequency: "Once daily", time: "8:00 PM", food: "With or without food", duration: "Ongoing", startDate: "2025-03-18", instructions: "", doctor: "Dr. Priya Patel", stock: 32, status: "Active" },
  ],
  doses: [
    { id: "dose-losartan-am", medicineId: "med-losartan", time: "8:00 AM", status: "Taken", confirmedAt: "8:06 AM" },
    { id: "dose-metformin-am", medicineId: "med-metformin", time: "8:00 AM", status: "Taken", confirmedAt: "8:08 AM" },
    { id: "dose-metformin-pm", medicineId: "med-metformin", time: "6:00 PM", status: "Upcoming" },
    { id: "dose-vitamin-d", medicineId: "med-vitamin-d", time: "1:00 PM", status: "Upcoming" },
    { id: "dose-atorvastatin", medicineId: "med-atorvastatin", time: "8:00 PM", status: "Upcoming" },
  ],
  sideEffects: [
    { id: "effect-demo-1", medicine: "Vitamin D3", symptom: "Mild stomach discomfort", dateTime: "2025-06-12 · 1:30 PM", severity: "Mild", notes: "Synthetic demo entry. This report does not establish a cause." },
  ],
  prescriptions: [
    { id: "rx-spring", title: "Spring medication review", date: "May 18, 2025", doctor: "Dr. Priya Patel", status: "Demo record · reviewed" },
    { id: "rx-current", title: "Current medication list", date: "June 1, 2025", doctor: "Dr. Priya Patel", status: "Demo record · verified by patient" },
  ],
  caregiver: { name: "Sarah Morgan", relationship: "Daughter", email: "", consent: false, shareDoses: true, shareSafety: false, escalation: false },
  notificationsEnabled: false,
  notificationsRead: false,
  soundEnabled: false,
  soundStyle: "Soft chime",
  largeText: false,
  language: "English",
  audit: [
    { id: "audit-1", label: "Demo medication profile created", date: "June 1, 2025" },
    { id: "audit-2", label: "Current medication list verified in demo", date: "June 1, 2025" },
  ],
  lastSafetyReview: undefined,
}

export const adherenceData = [
  { day: "Mon", taken: 92, unconfirmed: 8 },
  { day: "Tue", taken: 100, unconfirmed: 0 },
  { day: "Wed", taken: 84, unconfirmed: 16 },
  { day: "Thu", taken: 92, unconfirmed: 8 },
  { day: "Fri", taken: 100, unconfirmed: 0 },
  { day: "Sat", taken: 92, unconfirmed: 8 },
  { day: "Sun", taken: 100, unconfirmed: 0 },
]

export const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
