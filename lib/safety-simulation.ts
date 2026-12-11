export type SensorScenario = "expected" | "fewer" | "more" | "unscheduled" | "wrong" | "noise"
export type ReviewStatus = "Awaiting Patient Confirmation" | "Awaiting Pharmacist Review" | "Simulated approval" | "Rejected" | "Requires Verification"

export interface MedicationDetails {
  name: string
  ingredient: string
  strengthMg: number
  form: string
  release: string
}
export interface PrescribedMedication extends MedicationDetails {
  doseMg: number
  frequency: string
  duration: string
  conflictingInstructions: boolean
}
export interface DispensedMedication extends MedicationDetails {
  pharmacy: string
  date: string
  verified: boolean
}
export interface BottleSensorEvent {
  id: string
  at: string
  bottleId: string
  medicine: string
  expected: number
  detected: number | null
  reduction: number | null
  type: string
  patientConfirmed: boolean
  caregiverNotification: string
  pharmacistReview: boolean
}
export interface IngredientDoseLog {
  id: string
  at: string
  ingredient: string
  product: string
  strengthMg: number
  tablets: number
}
export interface BottleCalibration { tabletWeight: number; verified: boolean }
export interface SmartBottle { id: string; medicine: string; weight: number; previousWeight: number; calibration: BottleCalibration; tolerance: number; capLock: boolean; refillPending: boolean }
export interface SubstitutionReview { status: ReviewStatus; comments: string }
export interface PatientDoseConfirmation { eventId: string; confirmedAt: string }

const normalize = (value: string) => value.trim().toLocaleLowerCase().replace(/\s+/g, " ")
export function compareMedication(rx: PrescribedMedication, dispensed: DispensedMedication) {
  const valid = [rx.name, rx.ingredient, rx.form, rx.release, dispensed.name, dispensed.ingredient, dispensed.form, dispensed.release].every((value) => value.trim()) && Number.isFinite(rx.doseMg) && rx.doseMg > 0 && Number.isFinite(rx.strengthMg) && rx.strengthMg > 0 && Number.isFinite(dispensed.strengthMg) && dispensed.strengthMg > 0
  if (!valid || !dispensed.verified || rx.conflictingInstructions) return { classification: "Requires Verification", tablets: null }
  if (normalize(rx.ingredient) !== normalize(dispensed.ingredient)) return { classification: "Ingredient Mismatch", tablets: null }
  if (normalize(rx.release) !== normalize(dispensed.release)) return { classification: "Release Type Mismatch", tablets: null }
  if (normalize(rx.form) !== normalize(dispensed.form)) return { classification: "Dosage Form Mismatch", tablets: null }
  if (normalize(rx.form) !== "tablet") return { classification: "Requires Verification", tablets: null }
  const ratio = rx.doseMg / dispensed.strengthMg
  const tablets = Number.isSafeInteger(ratio) && ratio > 0 ? ratio : null
  const classification = rx.strengthMg !== dispensed.strengthMg ? "Strength Substitution" : normalize(rx.name) !== normalize(dispensed.name) ? "Brand Substitution" : "Exact Match"
  return { classification, tablets }
}

export function detectRemoval(reduction: number, tabletWeight: number, tolerance: number): number | null {
  if (!Number.isFinite(reduction) || !Number.isFinite(tabletWeight) || !Number.isFinite(tolerance) || reduction <= 0 || tabletWeight <= 0 || tolerance < 0 || tolerance >= 0.5) return null
  const amount = reduction / tabletWeight
  const rounded = Math.round(amount)
  return rounded > 0 && Math.abs(amount - rounded) <= tolerance ? rounded : null
}

export const samplePrescription: PrescribedMedication = { name: "Paracetamol", ingredient: "Paracetamol", strengthMg: 500, form: "Tablet", release: "Immediate", doseMg: 500, frequency: "Once daily", duration: "Example only", conflictingInstructions: false }
export const sampleDispensed: DispensedMedication = { name: "Paracetamol", ingredient: "Paracetamol", strengthMg: 250, form: "Tablet", release: "Immediate", pharmacy: "Example pharmacy", date: "", verified: false }
