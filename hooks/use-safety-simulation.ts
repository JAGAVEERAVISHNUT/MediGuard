"use client"

import { useState } from "react"
import { compareMedication, detectRemoval, sampleDispensed, samplePrescription, type BottleSensorEvent, type DispensedMedication, type IngredientDoseLog, type PrescribedMedication, type ReviewStatus, type SensorScenario, type SmartBottle } from "@/lib/safety-simulation"

const id = () => globalThis.crypto.randomUUID()
export function useSafetySimulation() {
  const [prescribed, setPrescribed] = useState<PrescribedMedication>(samplePrescription)
  const [dispensed, setDispensed] = useState<DispensedMedication>(sampleDispensed)
  const [review, setReview] = useState<ReviewStatus>("Requires Verification")
  const [reviewComment, setReviewComment] = useState("")
  const [bottle, setBottle] = useState<SmartBottle>({ id: "SB-001", medicine: "Paracetamol 250 mg", weight: 20, previousWeight: 20, calibration: { tabletWeight: 0.5, verified: true }, tolerance: 0.15, capLock: false, refillPending: false })
  const [events, setEvents] = useState<BottleSensorEvent[]>([])
  const [doseLogs, setDoseLogs] = useState<IngredientDoseLog[]>([])
  const comparison = compareMedication(prescribed, dispensed)
  const expected = review === "Simulated approval" && comparison.tablets ? comparison.tablets : 2
  const updatePrescription = (patch: Partial<PrescribedMedication>) => { setPrescribed((value) => ({ ...value, ...patch })); setReview("Requires Verification") }
  const updateDispensed = (patch: Partial<DispensedMedication>) => { setDispensed((value) => ({ ...value, ...patch })); setReview("Requires Verification") }
  const simulate = (scenario: SensorScenario) => {
    const weight = bottle.calibration.tabletWeight
    const rawAmount = scenario === "expected" ? expected : scenario === "fewer" ? Math.max(1, expected - 1) : scenario === "more" ? expected + 1 : 1
    const reduction = scenario === "noise" ? weight * 0.48 : rawAmount * weight
    const valid = bottle.calibration.verified && !bottle.refillPending && scenario !== "noise"
    const detected = valid ? detectRemoval(reduction, weight, bottle.tolerance) : null
    const type = !valid || detected === null ? "Measurement uncertain" : scenario === "wrong" ? "Wrong bottle opened" : scenario === "unscheduled" ? "Unscheduled removal" : detected === expected ? "Expected removal" : detected < expected ? "Fewer tablets" : "Excess removal"
    const event: BottleSensorEvent = { id: id(), at: new Date().toISOString(), bottleId: scenario === "wrong" ? "SB-002" : bottle.id, medicine: scenario === "wrong" ? "Other example medicine" : bottle.medicine, expected, detected, reduction, type, patientConfirmed: false, caregiverNotification: "Not sent · simulation only", pharmacistReview: type === "Excess removal" }
    setEvents((current) => [event, ...current])
    if (valid && scenario !== "wrong") setBottle((current) => ({ ...current, previousWeight: current.weight, weight: Math.max(0, current.weight - reduction) }))
  }
  const confirmRemoval = (eventId: string) => setEvents((current) => current.map((event) => event.id === eventId ? { ...event, patientConfirmed: true } : event))
  const logDose = (product: string, strengthMg: number, tablets: number) => setDoseLogs((current) => [{ id: id(), at: new Date().toISOString(), ingredient: "Paracetamol", product, strengthMg, tablets }, ...current])
  return { prescribed, dispensed, review, reviewComment, bottle, events, doseLogs, comparison, expected, updatePrescription, updateDispensed, setReview, setReviewComment, setBottle, simulate, confirmRemoval, logDose }
}
export type SafetySimulation = ReturnType<typeof useSafetySimulation>
