"use client"

import { useMemo, useState } from "react"
import { ArrowDownUp, ArrowRight, Check, ClipboardList, FileText, History, MoreHorizontal, Pill, Plus, ScanLine, Search, ShieldAlert, Sparkles } from "lucide-react"
import type { AppData, Medicine, MedicineStatus } from "@/lib/mediguard-data"
import { DemoNotice, EmptyState, Panel, SectionTitle, StatusPill } from "./common"
import type { SafetySimulation } from "@/hooks/use-safety-simulation"
import { DispensingVerification } from "./dispensing-verification"

interface MedicinesProps {
  initialVerification?: boolean
  simulation: SafetySimulation
  data: AppData
  searchQuery: string
  onSearchChange: (value: string) => void
  onAdd: () => void
  onEdit: (medicine: Medicine) => void
  onArchive: (medicine: Medicine) => void
  onScan: () => void
  notify: (message: string) => void
}

type TabKey = "current" | "prescriptions" | "history" | "compare" | "verification"
const tabs: { key: TabKey; label: string; icon: typeof Pill }[] = [
  { key: "current", label: "Current medicines", icon: Pill },
  { key: "prescriptions", label: "Prescriptions", icon: FileText },
  { key: "history", label: "History", icon: History },
  { key: "compare", label: "Compare", icon: ArrowDownUp },
  { key: "verification", label: "Dispensing verification", icon: ClipboardList },
]

function MedicineCard({ medicine, onEdit, onArchive, onSource }: { medicine: Medicine; onEdit: () => void; onArchive: () => void; onSource: () => void }) {
  return (
    <article className="medicine-card">
      <div className="medicine-card-top">
        <div className="medicine-symbol"><Pill aria-hidden="true" /></div>
        <div className="medicine-title"><h3>{medicine.name}</h3><p>{medicine.ingredient}</p></div>
        <StatusPill tone={medicine.status === "Active" ? "good" : "neutral"}>{medicine.status}</StatusPill>
      </div>
      <div className="medicine-facts"><div><span>Strength</span><strong>{medicine.strength}</strong></div><div><span>Take</span><strong>{medicine.dosage} · {medicine.frequency}</strong></div><div><span>Time</span><strong>{medicine.time}</strong></div></div>
      <div className="medicine-instruction"><span>{medicine.food}</span><span>{medicine.duration}</span></div>
      <div className="medicine-card-footer"><span>Prescribed by {medicine.doctor || "Not recorded"}</span><div className="medicine-actions"><button className="button button-quiet" type="button" onClick={onSource}>Source</button><button className="button button-quiet" type="button" onClick={onEdit}>Edit</button>{medicine.status === "Active" ? <button className="button button-quiet" type="button" onClick={onArchive}>Remove</button> : null}</div></div>
    </article>
  )
}

function PrescriptionPanel({ data, onScan, notify }: { data: AppData; onScan: () => void; notify: (message: string) => void }) {
  return (
    <div className="screen-stack">
      <div className="upload-banner"><div className="upload-banner-icon"><ScanLine aria-hidden="true" /></div><div><strong>Keep prescriptions close</strong><p>Upload an image or PDF, then check every extracted field before it enters your list.</p></div><button className="button button-primary" type="button" onClick={onScan}><Plus aria-hidden="true" />Scan document</button></div>
      <div className="prescription-list">{data.prescriptions.map((prescription) => <article className="prescription-card" key={prescription.id}><div className="prescription-icon"><FileText aria-hidden="true" /></div><div className="prescription-copy"><strong>{prescription.title}</strong><span>{prescription.date} · {prescription.doctor}</span><small>{prescription.fileName ? `File: ${prescription.fileName}` : prescription.status}</small></div><StatusPill tone="neutral">{prescription.status.includes("review") ? "Needs review" : "Demo record"}</StatusPill><button className="icon-action" type="button" aria-label={`Review ${prescription.title}`} onClick={() => notify("Prescription details are available in this demo record.")}><MoreHorizontal aria-hidden="true" /></button></article>)}</div>
      <p className="quiet-disclaimer">Files stay in this browser demo. There is no OCR service connected and no document is uploaded.</p>
    </div>
  )
}

function ComparePanel({ data, notify }: { data: AppData; notify: (message: string) => void }) {
  const [older, setOlder] = useState(data.prescriptions[0]?.id ?? "")
  const [newer, setNewer] = useState(data.prescriptions[1]?.id ?? data.prescriptions[0]?.id ?? "")
  const [reviewed, setReviewed] = useState(false)
  const olderLabel = data.prescriptions.find((item) => item.id === older)?.title ?? "Previous list"
  const newerLabel = data.prescriptions.find((item) => item.id === newer)?.title ?? "Current list"
  return (
    <div className="screen-stack">
      <Panel className="compare-controls"><div><span className="eyebrow">PRESCRIPTION RECONCILIATION</span><h3>See what changed</h3><p>Compare two saved demo records. Missing medicines are not treated as discontinued.</p></div><div className="compare-selects"><label>Previous record<select value={older} onChange={(event) => { setOlder(event.target.value); setReviewed(false) }}>{data.prescriptions.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><ArrowRight aria-hidden="true" /><label>New record<select value={newer} onChange={(event) => { setNewer(event.target.value); setReviewed(false) }}>{data.prescriptions.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label></div></Panel>
      <div className="compare-summary-grid"><div><strong>1</strong><span>Example change</span></div><div><strong>0</strong><span>New items</span></div><div><strong>1</strong><span>Needs review</span></div><div><strong>0</strong><span>Auto-discontinued</span></div></div>
      <Panel className="compare-table-panel"><div className="compare-table-heading"><div><span className="eyebrow">SIDE-BY-SIDE REVIEW</span><h3>{olderLabel} <ArrowRight aria-hidden="true" /> {newerLabel}</h3></div><StatusPill tone="attention">Example only</StatusPill></div><div className="table-scroll"><table className="data-table"><thead><tr><th>Medicine</th><th>Previous record</th><th>New record</th><th>What to do</th></tr></thead><tbody><tr><td><strong>Vitamin D3</strong></td><td>Not listed</td><td>1,000 IU · daily</td><td><StatusPill tone="attention">Confirm with clinician</StatusPill></td></tr><tr><td><strong>Other medicines</strong></td><td colSpan={2}>No verified changes available in these demo records.</td><td><StatusPill>Unchanged</StatusPill></td></tr></tbody></table></div><div className="compare-caution"><ShieldAlert aria-hidden="true" /><p>A medicine missing from a later record is <strong>not automatically marked discontinued</strong>. Confirm each change with your prescriber or pharmacist.</p></div><button className="button button-primary" type="button" onClick={() => { setReviewed(true); notify("Review noted. Your medication list was not changed.") }}>{reviewed ? <Check aria-hidden="true" /> : <ClipboardList aria-hidden="true" />}{reviewed ? "Review noted" : "Review changes"}</button></Panel>
      <div className="synthetic-footnote"><Sparkles aria-hidden="true" /><span>Reconciliation is illustrative. No medication records are modified by this comparison.</span></div>
    </div>
  )
}

export function MedicinesScreen({ initialVerification = false, simulation, data, searchQuery, onSearchChange, onAdd, onEdit, onArchive, onScan, notify }: MedicinesProps) {
  const [tab, setTab] = useState<TabKey>(initialVerification ? "verification" : "current")
  const [sortByName, setSortByName] = useState(false)
  const medicines = useMemo(() => data.medicines.filter((medicine) => `${medicine.name} ${medicine.ingredient} ${medicine.strength}`.toLowerCase().includes(searchQuery.toLowerCase())).sort((a, b) => sortByName ? a.name.localeCompare(b.name) : a.time.localeCompare(b.time)), [data.medicines, searchQuery, sortByName])
  const current = medicines.filter((medicine) => medicine.status !== "Completed")
  const history = medicines.filter((medicine) => medicine.status === "Completed")

  return (
    <div className="screen-stack">
      <DemoNotice />
      <div className="page-heading-row"><div><span className="eyebrow">YOUR MEDICATION RECORD</span><h1>My medicines</h1><p>One clear place for your current list and prescription history.</p></div><button className="button button-primary" type="button" onClick={onAdd}><Plus aria-hidden="true" />Add medicine</button></div>
      <div className="tab-bar" role="tablist" aria-label="Medicine sections">{tabs.map(({ key, label, icon: Icon }) => <button key={key} type="button" role="tab" aria-selected={tab === key} className={`tab-button${tab === key ? " active" : ""}`} onClick={() => setTab(key)}><Icon aria-hidden="true" />{label}{key === "current" ? <span>{data.medicines.filter((m) => m.status === "Active").length}</span> : null}</button>)}</div>
      {tab === "current" ? <>
        <div className="medicine-toolbar"><label className="search-field"><Search aria-hidden="true" /><span className="sr-only">Filter medicines</span><input value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search by name or ingredient" /></label><button className="button button-quiet" type="button" onClick={() => setSortByName(!sortByName)}><ArrowDownUp aria-hidden="true" />Sort: {sortByName ? "A–Z" : "Schedule"}</button><span className="toolbar-count">{current.length} current</span></div>
        {current.length ? <div className="medicine-grid">{current.map((medicine) => <MedicineCard key={medicine.id} medicine={medicine} onEdit={() => onEdit(medicine)} onArchive={() => onArchive(medicine)} onSource={() => setTab("prescriptions")} />)}</div> : <Panel><EmptyState title="No medicines match" description="Try another search, or add a medicine to your list." action="Add medicine" onAction={onAdd} /></Panel>}
      </> : null}
      {tab === "prescriptions" ? <PrescriptionPanel data={data} onScan={onScan} notify={notify} /> : null}
      {tab === "history" ? <Panel><SectionTitle title="Medication history" caption="Completed records stay here for reference." />{history.length ? <div className="history-list">{history.map((medicine) => <div key={medicine.id} className="history-row"><div className="medicine-symbol"><Pill aria-hidden="true" /></div><div><strong>{medicine.name}</strong><span>{medicine.strength} · {medicine.frequency}</span></div><span className="history-date">Started {medicine.startDate}</span><StatusPill>{medicine.status}</StatusPill></div>)}</div> : <EmptyState title="Your history is clear" description="When a medicine is completed, it will remain here for future reference." />}</Panel> : null}
      {tab === "compare" ? <ComparePanel data={data} notify={notify} /> : null}
      {tab === "verification" ? <DispensingVerification simulation={simulation} /> : null}
    </div>
  )
}
