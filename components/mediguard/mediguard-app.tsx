"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Activity, Bell, CalendarClock, Check, ChevronDown, CircleHelp, FileText, HeartPulse, Home, Menu, MessageCircle, Pill, Plus, Radio, ScanLine, Search, Settings, ShieldCheck, Stethoscope, UsersRound, X } from "lucide-react"
import { useSafetySimulation } from "@/hooks/use-safety-simulation"
import { SmartBottleScreen } from "./smart-bottle"
import { MedicineIdentification } from "./medicine-identification"
import { useMediGuardData } from "@/hooks/use-mediguard-data"
import { makeId, seedData, type AppData, type DoseStatus, type Medicine, type PageKey, type SideEffectReport } from "@/lib/mediguard-data"
import { DashboardScreen } from "./dashboard"
import { MedicinesScreen } from "./medicines"
import { CareCircleScreen, SafetyScreen, ScheduleScreen } from "./care-screens"
import { ProfileScreen, RefillsScreen, ReportsScreen, SettingsScreen, SideEffectsScreen } from "./support-screens"
import { AssistantDialog, MedicineDialog, NotificationsDialog, ScanDialog, SymptomDialog } from "./dialogs"
import { DemoNotice } from "./common"
import { VideoPreview } from "./video-preview"

type ModalKey = "medicine" | "scan" | "identify" | "assistant" | "notifications" | "symptom" | null
const navItems: { key: PageKey; label: string; icon: typeof Home }[] = [
  { key: "home", label: "Home", icon: Home },
  { key: "medicines", label: "My medicines", icon: Pill },
  { key: "safety", label: "Safety center", icon: ShieldCheck },
  { key: "schedule", label: "Schedule & reminders", icon: CalendarClock },
  { key: "care", label: "Care circle", icon: UsersRound },
  { key: "smartBottle", label: "SmartBottle", icon: Radio },
]
const utilityItems: { key: PageKey; label: string; icon: typeof Home }[] = [
  { key: "profile", label: "My profile", icon: HeartPulse },
  { key: "sideEffects", label: "Side-effect tracker", icon: Activity },
  { key: "refills", label: "Refill planner", icon: FileText },
  { key: "reports", label: "Reports & progress", icon: Stethoscope },
  { key: "settings", label: "Settings", icon: Settings },
]

function pageName(page: PageKey) {
  return [...navItems, ...utilityItems].find((item) => item.key === page)?.label ?? "Home"
}

function localTime() {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date())
}

function playTone(style: AppData["soundStyle"]) {
  try {
    const AudioContextClass = window.AudioContext
    if (!AudioContextClass) return false
    const context = new AudioContextClass()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = "sine"
    oscillator.frequency.value = style === "Bright chime" ? 880 : 660
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.36)
    window.setTimeout(() => void context.close(), 500)
    return true
  } catch {
    return false
  }
}

export function MediGuardApp() {
  const { data, setData, ready } = useMediGuardData()
  const simulation = useSafetySimulation()
  const [page, setPage] = useState<PageKey>("home")
  const [openVerification, setOpenVerification] = useState(false)
  const [modal, setModal] = useState<ModalKey>(null)
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null)
  const [pendingDoseId, setPendingDoseId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [toast, setToast] = useState("")
  const toastTimer = useRef<number | null>(null)

  useEffect(() => () => { if (toastTimer.current) window.clearTimeout(toastTimer.current) }, [])
  const notify = (message: string) => {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(""), 3600)
  }
  const go = (nextPage: PageKey) => { if (nextPage !== "medicines") setOpenVerification(false); setPage(nextPage); setProfileMenuOpen(false); setMobileNavOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }) }
  const updateData = (updater: (current: AppData) => AppData) => setData((current) => updater(current))
  const addAudit = (current: AppData, label: string): AppData["audit"] => [{ id: makeId(), label, date: new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date()) }, ...current.audit].slice(0, 30)

  const saveMedicine = (values: Omit<Medicine, "id" | "status">, id?: string) => {
    const currentMedicine = id ? data.medicines.find((item) => item.id === id) : undefined
    const medicine: Medicine = { ...values, id: id ?? makeId(), status: currentMedicine?.status ?? "Active" }
    const times = medicine.frequency === "Three times daily" ? [medicine.time, medicine.secondTime, medicine.thirdTime] : medicine.frequency === "Twice daily" ? [medicine.time, medicine.secondTime] : [medicine.time]
    const scheduleTimes = medicine.frequency === "As needed" || medicine.time === "As needed" ? [] : times.filter((time): time is string => Boolean(time))
    updateData((current) => {
      const previousDoses = current.doses.filter((dose) => dose.medicineId === medicine.id)
      const nextDoses = scheduleTimes.map((time, index) => previousDoses[index] ? { ...previousDoses[index], time } : { id: makeId(), medicineId: medicine.id, time, status: "Upcoming" as const })
      const preservedHistory = previousDoses.slice(scheduleTimes.length).filter((dose) => dose.status !== "Upcoming")
      return { ...current, medicines: id ? current.medicines.map((item) => item.id === id ? medicine : item) : [medicine, ...current.medicines], doses: [...current.doses.filter((dose) => dose.medicineId !== medicine.id), ...nextDoses, ...preservedHistory], lastSafetyReview: undefined, audit: addAudit(current, id ? `${medicine.name} details updated` : `${medicine.name} added to demo list`) }
    })
    setModal(null)
    setEditingMedicine(null)
    notify(id ? "Medicine details and scheduled times updated in the demo." : "Medicine and reminder schedule added to the demo list.")
  }
  const archiveMedicine = (medicine: Medicine) => {
    if (!window.confirm(`Move ${medicine.name} to medication history? This will not affect any real prescription.`)) return
    updateData((current) => ({ ...current, medicines: current.medicines.map((item) => item.id === medicine.id ? { ...item, status: "Completed" } : item), lastSafetyReview: undefined, audit: addAudit(current, `${medicine.name} moved to demo history`) }))
    notify(`${medicine.name} moved to history. Your list has been preserved.`)
  }
  const setDose = (id: string, status: DoseStatus) => {
    if (status === "Taken") {
      setPendingDoseId(id)
      return
    }
    updateData((current) => ({ ...current, doses: current.doses.map((dose) => dose.id === id ? { ...dose, status, confirmedAt: undefined } : dose) }))
  }
  const pendingDose = data.doses.find((dose) => dose.id === pendingDoseId)
  const pendingMedicine = data.medicines.find((medicine) => medicine.id === pendingDose?.medicineId)
  const confirmDose = () => {
    if (!pendingDose || !pendingMedicine || pendingDose.status === "Taken") return
    updateData((current) => ({ ...current, doses: current.doses.map((dose) => dose.id === pendingDose.id ? { ...dose, status: "Taken", confirmedAt: localTime() } : dose), audit: addAudit(current, "Dose confirmation recorded in demo") }))
    setPendingDoseId(null)
    notify("Dose marked as taken in this demo. The video was discarded.")
  }
  const updateProfile = (profile: AppData["profile"]) => updateData((current) => ({ ...current, profile, lastSafetyReview: undefined, audit: addAudit(current, "Demo profile updated") }))
  const updateCaregiver = (caregiver: AppData["caregiver"]) => updateData((current) => ({ ...current, caregiver }))
  const updateLargeText = (largeText: boolean) => updateData((current) => ({ ...current, largeText }))
  const updateSoundStyle = (soundStyle: AppData["soundStyle"]) => updateData((current) => ({ ...current, soundStyle }))
  const addSymptom = (report: SideEffectReport) => { updateData((current) => ({ ...current, sideEffects: [...current.sideEffects, report], audit: addAudit(current, "Symptom note added to demo log") })); setModal(null); notify("Symptom note saved locally in the demo.") }
  const addScannedSample = (fields: { name: string; ingredient: string; strength: string; dosage: string; frequency: string; time: string; food: string; duration: string; doctor: string }, _fileName: string) => {
    const now = new Date().toISOString().slice(0, 10)
    const values = { name: fields.name, ingredient: fields.ingredient, strength: fields.strength, dosage: fields.dosage, frequency: fields.frequency, time: fields.time, secondTime: "", thirdTime: "", food: fields.food, duration: fields.duration, startDate: now, endDate: "", instructions: "Fictional sample values · not extracted from the selected file.", doctor: fields.doctor, stock: 30 }
    const id = makeId()
    const medicine: Medicine = { ...values, id, status: "Active" }
    updateData((current) => ({ ...current, medicines: [medicine, ...current.medicines], doses: fields.frequency === "As needed" ? current.doses : [...current.doses, { id: makeId(), medicineId: id, time: fields.time, status: "Upcoming" }], lastSafetyReview: undefined, prescriptions: [{ id: makeId(), title: "Scanned prescription · demo", date: new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date()), doctor: fields.doctor, status: "Synthetic demo · not verified", fileName: "Local sample file · name not retained" }, ...current.prescriptions], audit: addAudit(current, "Synthetic prescription demo reviewed") }))
    setModal(null)
    notify("Fictional sample added to this demo. No real OCR or prescription record was created.")
  }
  const updateStock = (medicine: Medicine, amount: number) => updateData((current) => ({ ...current, medicines: current.medicines.map((item) => item.id === medicine.id ? { ...item, stock: Math.min(10000, amount) } : item), audit: addAudit(current, `Demo stock changed for ${medicine.name}`) }))
  const toggleNotifications = async () => {
    if (data.notificationsEnabled) { updateData((current) => ({ ...current, notificationsEnabled: false })); notify("Browser notifications turned off."); return }
    if (!("Notification" in window)) { notify("Browser notifications are not supported here."); return }
    const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission()
    if (permission === "granted") { updateData((current) => ({ ...current, notificationsEnabled: true })); notify("Browser notifications enabled while this page is open.") }
    else notify("Notification permission was not granted. You can change it in browser settings.")
  }
  const toggleSound = () => updateData((current) => ({ ...current, soundEnabled: !current.soundEnabled }))
  const testSound = () => { const played = playTone(data.soundStyle); if (!played) notify("Sound preview is unavailable in this browser.") }
  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), mode: "synthetic-demo", data }, null, 2)], { type: "application/json" }))
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "mediguard-demo-data.json"
    anchor.click()
    URL.revokeObjectURL(url)
    notify("Synthetic demo data downloaded as JSON.")
  }
  const resetDemo = () => {
    if (!window.confirm("Restore the original sample data? Your changes in this browser will be removed.")) return
    setData({ ...structuredClone(seedData) })
    go("home")
    notify("Original synthetic demo data restored.")
  }
  const handleSearchKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    if (event.key === "Enter") go("medicines")
  }
  const initials = `${data.profile.firstName.trim().slice(0, 1)}${data.profile.lastName.trim().slice(0, 1)}`.toUpperCase() || "AM"

  return (
    <div className={`app-shell${data.largeText ? " text-large" : ""}`}>
      <aside className={`sidebar${mobileNavOpen ? " mobile-open" : ""}`} aria-label="Main navigation">
        <div className="brand-lockup"><span className="brand-mark"><Stethoscope aria-hidden="true" /></span><span><strong>MediGuard<span>AI</span></strong><small>Medication, made clearer</small></span><button className="mobile-close icon-action" type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}><X aria-hidden="true" /></button></div>
        <DemoNotice compact />
        <nav className="primary-nav" aria-label="Primary"><span className="nav-label">YOUR CARE</span>{navItems.map(({ key, label, icon: Icon }) => <button key={key} type="button" className={`nav-item${page === key ? " active" : ""}`} aria-current={page === key ? "page" : undefined} onClick={() => go(key)}><Icon aria-hidden="true" /><span>{label}</span>{key === "safety" ? <i className="nav-indicator" aria-label="Three synthetic examples" /> : null}</button>)}</nav>
        <div className="sidebar-helper"><span className="helper-icon"><CircleHelp aria-hidden="true" /></span><div><strong>Need a hand?</strong><span>Ask the demo assistant</span><button type="button" onClick={() => setModal("assistant")}>Open assistant <span aria-hidden="true">→</span></button></div></div>
        <div className="sidebar-bottom"><button className="profile-switcher" type="button" aria-expanded={profileMenuOpen} onClick={() => setProfileMenuOpen(!profileMenuOpen)}><span className="profile-avatar">{initials}</span><span className="profile-switcher-copy"><strong>{data.profile.firstName} {data.profile.lastName}</strong><small>Patient profile · Demo</small></span><ChevronDown aria-hidden="true" /></button></div>
      </aside>
      {mobileNavOpen ? <button className="nav-scrim" type="button" aria-label="Close navigation menu" onClick={() => setMobileNavOpen(false)} /> : null}
      <div className="app-main">
        <header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-action" type="button" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><Menu aria-hidden="true" /></button><div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{pageName(page)}</strong></div></div><div className="topbar-actions"><label className="global-search"><Search aria-hidden="true" /><span className="sr-only">Search medicines</span><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} onKeyDown={handleSearchKey} placeholder="Search medicines" /><kbd>↵</kbd></label><button className="header-icon-button" type="button" aria-label={data.notificationsRead ? "Open notifications" : "Open notifications, 3 unread"} onClick={() => setModal("notifications")}><Bell aria-hidden="true" />{data.notificationsRead ? null : <i>3</i>}</button><button className="topbar-avatar" type="button" aria-label="Open profile menu" aria-expanded={profileMenuOpen} onClick={() => setProfileMenuOpen(!profileMenuOpen)}>{initials}</button></div>
          {profileMenuOpen ? <div className="profile-menu" role="menu" aria-label="Profile shortcuts"><div className="profile-menu-head"><span className="profile-avatar">{initials}</span><span><strong>{data.profile.firstName} {data.profile.lastName}</strong><small>Patient · Demo account</small></span></div>{utilityItems.map(({ key, label, icon: Icon }) => <button role="menuitem" key={key} type="button" onClick={() => go(key)}><Icon aria-hidden="true" />{label}</button>)}<Link role="menuitem" href="/account" className="account-menu-link"><ShieldCheck aria-hidden="true" />Account &amp; sign in</Link></div> : null}
        </header>
        <main className="main-content" onClick={() => profileMenuOpen && setProfileMenuOpen(false)}>
          {page === "home" ? <><div className="simulation-shortcuts"><button type="button" onClick={() => setModal("identify")}><ScanLine aria-hidden="true" /><span><strong>Identify medicine</strong><small>See a sample identification</small></span></button><button type="button" onClick={() => go("smartBottle")}><Radio aria-hidden="true" /><span><strong>SmartBottle</strong><small>{simulation.bottle.refillPending ? "Recalibration needed" : "Simulated bottle · " + simulation.bottle.id}</small></span></button><button type="button" onClick={() => { setOpenVerification(true); go("medicines") }}><Pill aria-hidden="true" /><span><strong>Dispensing verification</strong><small>{simulation.review}</small></span></button></div><DashboardScreen data={data} onDose={setDose} onNavigate={(next) => go(next)} onOpenAdd={() => { setEditingMedicine(null); setModal("medicine") }} onOpenScan={() => setModal("scan")} /></> : null}
          {page === "safety" && (simulation.events.some((event) => event.type !== "Expected removal") || new Set(simulation.doseLogs.map((entry) => entry.product)).size > 1) ? <div className="simulation-alert" role="status"><ShieldCheck aria-hidden="true" /><span><strong>Simulation alerts</strong><br />{simulation.events.filter((event) => event.type !== "Expected removal").length} unexpected or uncertain bottle events · {new Set(simulation.doseLogs.map((entry) => entry.product)).size > 1 ? "potential duplicate example ingredient" : "no duplicate example products"}. No clinical evaluation or message was sent.</span><button type="button" className="button button-quiet" onClick={() => go("smartBottle")}>View bottle</button></div> : null}
          {page === "schedule" && simulation.review === "Simulated approval" && simulation.comparison.tablets ? <div className="simulation-alert"><CalendarClock aria-hidden="true" /><span><strong>Simulated schedule preview only</strong><br />{simulation.comparison.tablets} × {simulation.dispensed.strengthMg} mg (= {simulation.prescribed.doseMg} mg prescribed dose). No real schedule is activated.</span></div> : null}
          {page === "medicines" ? <MedicinesScreen initialVerification={openVerification} simulation={simulation} data={data} searchQuery={searchQuery} onSearchChange={setSearchQuery} onAdd={() => { setEditingMedicine(null); setModal("medicine") }} onEdit={(medicine) => { setEditingMedicine(medicine); setModal("medicine") }} onArchive={archiveMedicine} onScan={() => setModal("scan")} notify={notify} /> : null}
          {page === "safety" ? <SafetyScreen data={data} onNavigate={(next) => go(next)} onReview={() => updateData((current) => ({ ...current, lastSafetyReview: new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date()), audit: addAudit(current, "Synthetic safety review acknowledged") }))} /> : null}
          {page === "schedule" ? <ScheduleScreen data={data} onDose={setDose} notificationsEnabled={data.notificationsEnabled} soundEnabled={data.soundEnabled} soundStyle={data.soundStyle} onNotificationToggle={toggleNotifications} onSoundToggle={toggleSound} onSoundStyleChange={updateSoundStyle} onSoundTest={testSound} notify={notify} /> : null}
          {page === "care" ? <CareCircleScreen data={data} onUpdate={updateCaregiver} notify={notify} /> : null}
          {page === "smartBottle" ? <SmartBottleScreen simulation={simulation} /> : null}
          {page === "profile" ? <ProfileScreen data={data} onUpdate={updateProfile} notify={notify} /> : null}
          {page === "sideEffects" ? <SideEffectsScreen data={data} onAdd={() => setModal("symptom")} notify={notify} /> : null}
          {page === "refills" ? <RefillsScreen data={data} onStock={updateStock} notify={notify} /> : null}
          {page === "reports" ? <ReportsScreen data={data} notify={notify} /> : null}
          {page === "settings" ? <SettingsScreen data={data} onReset={resetDemo} onExport={exportData} onNavigate={(next) => go(next)} onLargeTextChange={updateLargeText} notify={notify} /> : null}
          <footer className="app-footer"><div className="app-footer-disclaimer"><p>All information is subject to independent clinical assessment and correlation by the treating physician. No recommendation generated by this platform shall substitute professional medical judgement or independent clinical decision-making.</p><p>Information provided herein is for clinical correlation and continuity of patient care only and shall not be construed as a medico-legal document.</p></div><div className="app-footer-meta"><span>© 2026 MediGuard AI · Prototype</span><span><ShieldCheck aria-hidden="true" />Private demo · Synthetic data</span><button type="button" onClick={() => setModal("assistant")}><MessageCircle aria-hidden="true" />Help</button></div></footer>
        </main>
      </div>
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">{navItems.slice(0, 4).map(({ key, label, icon: Icon }) => <button type="button" key={key} className={page === key ? "active" : ""} aria-current={page === key ? "page" : undefined} onClick={() => go(key)}><Icon aria-hidden="true" /><span>{label === "My medicines" ? "Medicines" : label === "Schedule & reminders" ? "Schedule" : label === "Safety center" ? "Safety" : label}</span></button>)}</nav>
      <button className="assistant-fab" type="button" onClick={() => setModal("assistant")} aria-label="Ask the MediGuard demo assistant"><MessageCircle aria-hidden="true" /><span>Ask MediGuard</span></button>
      {toast ? <div className="toast-message" role="status" aria-live="polite"><Check aria-hidden="true" />{toast}</div> : null}
      {pendingDose && pendingMedicine && <VideoPreview medicine={pendingMedicine.name} time={pendingDose.time} onClose={() => setPendingDoseId(null)} onConfirm={confirmDose} />}
      <MedicineDialog key={editingMedicine?.id ?? "new"} open={modal === "medicine"} medicine={editingMedicine} onClose={() => { setModal(null); setEditingMedicine(null) }} onSave={saveMedicine} />
      <ScanDialog open={modal === "scan"} onClose={() => setModal(null)} onAdd={addScannedSample} />
      <MedicineIdentification open={modal === "identify"} onClose={() => setModal(null)} />
      <SymptomDialog open={modal === "symptom"} medicines={data.medicines} onClose={() => setModal(null)} onSave={addSymptom} />
      <AssistantDialog open={modal === "assistant"} onClose={() => setModal(null)} />
      <NotificationsDialog open={modal === "notifications"} onClose={() => setModal(null)} read={data.notificationsRead} onClear={() => { updateData((current) => ({ ...current, notificationsRead: true })); notify("All demo notifications marked as read.") }} />
    </div>
  )
}
