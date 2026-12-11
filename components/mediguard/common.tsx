import type { ReactNode } from "react"
import { ArrowUpRight, ShieldCheck } from "lucide-react"

export function DemoNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`demo-notice${compact ? " demo-notice-compact" : ""}`} role="note">
      <ShieldCheck aria-hidden="true" />
      <span><strong>DEMO MODE</strong>{compact ? " · Synthetic sample data" : " · Synthetic sample data — not a medical record"}</span>
    </div>
  )
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{children}</section>
}

export function SectionTitle({ title, caption, action, onAction }: { title: string; caption?: string; action?: string; onAction?: () => void }) {
  return (
    <div className="section-title-row">
      <div>
        <h2>{title}</h2>
        {caption ? <p>{caption}</p> : null}
      </div>
      {action && onAction ? <button className="text-action" type="button" onClick={onAction}>{action}<ArrowUpRight aria-hidden="true" /></button> : null}
    </div>
  )
}

export function StatusPill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "attention" }) {
  return <span className={`status-pill status-${tone}`}>{children}</span>
}

export function EmptyState({ title, description, action, onAction }: { title: string; description: string; action?: string; onAction?: () => void }) {
  return (
    <div className="empty-state">
      <div className="empty-mark"><ShieldCheck aria-hidden="true" /></div>
      <strong>{title}</strong>
      <p>{description}</p>
      {action && onAction ? <button className="button button-secondary" type="button" onClick={onAction}>{action}</button> : null}
    </div>
  )
}
