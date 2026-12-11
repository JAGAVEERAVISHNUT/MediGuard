"use client"

import { useEffect, useState } from "react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ArrowRight, BellRing, CalendarClock, Check, ChevronRight, CircleAlert, ClipboardPlus, HeartPulse, Pill, ScanLine, ShieldCheck, UsersRound } from "lucide-react"
import type { AppData, DoseStatus } from "@/lib/mediguard-data"
import { adherenceData } from "@/lib/mediguard-data"
import { DemoNotice, Panel, SectionTitle, StatusPill } from "./common"

interface DashboardProps {
  data: AppData
  onDose: (id: string, status: DoseStatus) => void
  onNavigate: (page: "medicines" | "safety" | "schedule" | "care" | "reports") => void
  onOpenAdd: () => void
  onOpenScan: () => void
}

const statTiles = [
  { label: "Active medicines", icon: Pill, tone: "teal" },
  { label: "Doses today", icon: CalendarClock, tone: "mint" },
  { label: "Safety notes", icon: ShieldCheck, tone: "mint" },
  { label: "Weekly adherence", icon: HeartPulse, tone: "teal" },
]

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export function DashboardScreen({ data, onDose, onNavigate, onOpenAdd, onOpenScan }: DashboardProps) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    const updateClock = () => setNow(new Date())
    updateClock()
    const interval = window.setInterval(updateClock, 60_000)
    document.addEventListener("visibilitychange", updateClock)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", updateClock)
    }
  }, [])

  const activeMedicines = data.medicines.filter((medicine) => medicine.status === "Active")
  const taken = data.doses.filter((dose) => dose.status === "Taken").length
  const remaining = data.doses.filter((dose) => dose.status === "Upcoming" || dose.status === "Unconfirmed").length
  const adherence = Math.round(adherenceData.reduce((total, day) => total + day.taken, 0) / adherenceData.length)
  const toMinutes = (time: string) => {
    const [clock, period] = time.split(" ")
    const [hours, minutes] = clock.split(":").map(Number)
    return ((hours % 12) + (period === "PM" ? 12 : 0)) * 60 + minutes
  }
  const doseRows = data.doses
    .map((dose) => ({ dose, medicine: data.medicines.find((medicine) => medicine.id === dose.medicineId) }))
    .filter((item) => item.medicine?.status === "Active")
    .sort((a, b) => toMinutes(a.dose.time) - toMinutes(b.dose.time))

  return (
    <div className="screen-stack">
      <DemoNotice />
      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="eyebrow">{now ? new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(now) : "\u00a0"}</span>
          <h1 className="font-serif">{now ? greetingForHour(now.getHours()) : "Hello"}, Alex.</h1>
          <p>A little clarity goes a long way. Here&apos;s your medication day, at a glance.</p>
          <div className="welcome-actions">
            <button className="button button-light" type="button" onClick={onOpenScan}><ScanLine aria-hidden="true" />Scan prescription</button>
            <button className="button button-ghost-light" type="button" onClick={() => onNavigate("schedule")}>Open today&apos;s schedule<ArrowRight aria-hidden="true" /></button>
          </div>
        </div>
        <div className="welcome-progress" aria-label={`${taken} of ${data.doses.length} doses confirmed today`}>
          <div className="progress-orbit" style={{ "--progress": `${data.doses.length ? (taken / data.doses.length) * 100 : 0}%` } as React.CSSProperties}>
            <div className="progress-center"><span>{taken}<small>of {data.doses.length}</small></span><span className="progress-label">confirmed</span></div>
          </div>
          <p>One step at a time</p>
        </div>
      </section>

      <div className="stat-grid">
        {statTiles.map(({ label, icon: Icon, tone }) => {
          const value = label === "Active medicines" ? activeMedicines.length : label === "Doses today" ? `${taken} / ${data.doses.length}` : label === "Safety notes" ? "3 demo" : `${adherence}%`
          const detail = label === "Active medicines" ? "In your current list" : label === "Doses today" ? `${remaining} still to confirm` : label === "Safety notes" ? "Synthetic examples only" : "Across the last 7 days"
          const action = label === "Safety notes" ? () => onNavigate("safety") : label === "Weekly adherence" ? () => onNavigate("reports") : label === "Active medicines" ? () => onNavigate("medicines") : () => onNavigate("schedule")
          return <button key={label} className="stat-card" type="button" onClick={action}><span className={`stat-icon ${tone}`}><Icon aria-hidden="true" /></span><span className="stat-copy"><span className="stat-label">{label}</span><strong>{value}</strong><span className="stat-detail">{detail}</span></span><ChevronRight className="stat-chevron" aria-hidden="true" /></button>
        })}
      </div>

      <div className="dashboard-grid">
        <Panel className="schedule-panel">
          <SectionTitle title="Today&apos;s rhythm" caption="Your confirmed and upcoming doses" action="Full schedule" onAction={() => onNavigate("schedule")} />
          <div className="dose-list">
            {doseRows.length ? doseRows.map(({ dose, medicine }) => (
              <div className={`dose-row ${dose.status === "Taken" ? "dose-is-taken" : ""}`} key={dose.id}>
                <div className="dose-time"><span className="timeline-dot" />{dose.time}</div>
                <div className="dose-avatar"><Pill aria-hidden="true" /></div>
                <div className="dose-info"><strong>{medicine?.name}</strong><span>{medicine?.strength} · {medicine?.dosage}</span><small>{medicine?.food}</small></div>
                <div className="dose-actions">
                  {dose.status === "Taken" ? <StatusPill tone="good"><Check aria-hidden="true" />Taken</StatusPill> : <><button className="button button-small" type="button" aria-label={`Mark ${medicine?.name} as taken`} onClick={() => onDose(dose.id, "Taken")}><Check aria-hidden="true" />Mark taken</button><button className="icon-action" type="button" title="Snooze dose" aria-label={`Snooze ${medicine?.name}`} onClick={() => onDose(dose.id, "Snoozed")}><BellRing aria-hidden="true" /></button></>}
                </div>
              </div>
            )) : <div className="inline-empty">No doses are scheduled today. Your schedule will appear here when you add a medicine.</div>}
          </div>
        </Panel>

        <Panel className="adherence-panel">
          <SectionTitle title="Your week" caption="Dose confirmations over 7 days" action="View reports" onAction={() => onNavigate("reports")} />
          <div className="chart-key"><span><i className="key-dot key-taken" />Confirmed</span><span><i className="key-dot key-open" />Unconfirmed</span></div>
          <div className="adherence-chart" role="img" aria-label="Area chart showing daily adherence percentages for the past week">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={adherenceData} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}>
                <defs><linearGradient id="takenArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.2} /><stop offset="95%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 14 }} dy={10} />
                <YAxis domain={[0, 100]} ticks={[0, 50, 100]} axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickFormatter={(value) => `${value}%`} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" }} formatter={(value) => [`${value}%`, "Confirmed"]} />
                <Area type="monotone" dataKey="taken" stroke="var(--primary)" strokeWidth={3} fill="url(#takenArea)" activeDot={{ r: 5, fill: "var(--primary)" }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="chart-footnote">Unconfirmed doses are not counted as missed. Demo history is illustrative.</p>
        </Panel>
      </div>

      <div className="bottom-grid">
        <Panel className="safety-preview">
          <SectionTitle title="Safety at a glance" caption="A review note is ready" action="Open safety center" onAction={() => onNavigate("safety")} />
          <div className="safety-teaser">
            <span className="safety-mark"><CircleAlert aria-hidden="true" /></span>
            <div><strong>One example to review</strong><p>A fictional interaction card shows how a safety note may be explained. It is not a clinical finding.</p></div>
          </div>
          <div className="safety-meta"><span>Last demo review</span><span>Today · 9:15 AM</span></div>
        </Panel>
        <Panel className="quick-actions-panel">
          <SectionTitle title="Quick actions" caption="Useful shortcuts for today" />
          <div className="quick-action-grid">
            <button className="quick-action" type="button" onClick={onOpenScan}><span className="quick-icon"><ScanLine aria-hidden="true" /></span><strong>Scan a prescription</strong><span>Review extracted details</span></button>
            <button className="quick-action" type="button" onClick={onOpenAdd}><span className="quick-icon"><ClipboardPlus aria-hidden="true" /></span><strong>Add medicine</strong><span>Update your list</span></button>
            <button className="quick-action" type="button" onClick={() => onNavigate("safety")}><span className="quick-icon"><ShieldCheck aria-hidden="true" /></span><strong>Check safety</strong><span>See demo notes</span></button>
            <button className="quick-action" type="button" onClick={() => onNavigate("care")}><span className="quick-icon"><UsersRound aria-hidden="true" /></span><strong>Care circle</strong><span>Manage sharing</span></button>
          </div>
        </Panel>
      </div>
      <div className="patient-safety-note"><HeartPulse aria-hidden="true" /><span>For questions about your medicines, contact your doctor or pharmacist. MediGuard AI is a prototype and does not provide medical advice.</span></div>
    </div>
  )
}
