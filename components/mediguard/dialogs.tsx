"use client"

import { useEffect, useId, useRef, useState } from "react"
import { useForm, type Path } from "react-hook-form"
import { z } from "zod"
import { ArrowUpRight, Check, FileText, Info, LoaderCircle, MessageCircle, Pill, ScanLine, Send, ShieldCheck, Upload, X } from "lucide-react"
import type { Medicine, SideEffectReport } from "@/lib/mediguard-data"
import { makeId } from "@/lib/mediguard-data"

export function ModalFrame({ open, title, description, onClose, children, wide = false }: { open: boolean; title: string; description: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (open && !node.open) node.showModal()
    if (!open && node.open) node.close()
  }, [open])
  return <dialog ref={ref} className={`modal-frame${wide ? " modal-wide" : ""}`} aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`} onCancel={(event) => { event.preventDefault(); onClose() }} onClick={(event) => { if (event.target === ref.current) onClose() }}><div className="modal-head"><div><h2 id={`${id}-title`}>{title}</h2><p id={`${id}-description`}>{description}</p></div><button className="icon-action" type="button" aria-label="Close dialog" onClick={onClose}><X aria-hidden="true" /></button></div>{children}</dialog>
}

const medicineSchema = z.object({
  name: z.string().trim().min(1, "Enter a medicine name").max(100),
  ingredient: z.string().trim().max(120),
  strength: z.string().trim().min(1, "Enter a strength").max(60),
  dosage: z.string().trim().min(1, "Enter a dose").max(80),
  frequency: z.string().trim().min(1, "Choose a frequency").max(80),
  time: z.string().trim().min(1, "Choose a reminder time").max(80),
  secondTime: z.string().trim().max(80),
  thirdTime: z.string().trim().max(80),
  food: z.string().trim().max(120),
  duration: z.string().trim().max(80),
  startDate: z.string().trim().min(1, "Choose a start date").max(20),
  endDate: z.string().trim().max(20),
  instructions: z.string().trim().max(1000),
  doctor: z.string().trim().max(100),
  stock: z.coerce.number().int("Enter a whole number").min(0, "Stock cannot be negative").max(10000, "Check the quantity"),
}).superRefine((values, context) => {
  if (["Twice daily", "Three times daily"].includes(values.frequency) && (!values.secondTime || values.secondTime === values.time)) {
    context.addIssue({ code: "custom", path: ["secondTime"], message: "Choose a different second reminder time." })
  }
  if (values.frequency === "Three times daily" && (!values.thirdTime || [values.time, values.secondTime].includes(values.thirdTime))) {
    context.addIssue({ code: "custom", path: ["thirdTime"], message: "Choose a different third reminder time." })
  }
  if (values.endDate && values.startDate && values.endDate < values.startDate) {
    context.addIssue({ code: "custom", path: ["endDate"], message: "End date must be on or after the start date." })
  }
})
type MedicineFormValues = z.infer<typeof medicineSchema>

export function MedicineDialog({ open, medicine, onClose, onSave }: { open: boolean; medicine?: Medicine | null; onClose: () => void; onSave: (values: MedicineFormValues, id?: string) => void }) {
  const form = useForm<MedicineFormValues>({ defaultValues: medicine ? { name: medicine.name, ingredient: medicine.ingredient, strength: medicine.strength, dosage: medicine.dosage, frequency: medicine.frequency, time: medicine.time, secondTime: medicine.secondTime ?? "", thirdTime: medicine.thirdTime ?? "", food: medicine.food, duration: medicine.duration, startDate: medicine.startDate, endDate: medicine.endDate ?? "", instructions: medicine.instructions ?? "", doctor: medicine.doctor, stock: medicine.stock } : { name: "", ingredient: "", strength: "", dosage: "1 tablet", frequency: "Once daily", time: "8:00 AM", secondTime: "", thirdTime: "", food: "Not specified", duration: "Ongoing", startDate: new Date().toISOString().slice(0, 10), endDate: "", instructions: "", doctor: "", stock: 30 } })
  const submit = form.handleSubmit((values) => {
    const parsed = medicineSchema.safeParse(values)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (typeof key === "string") form.setError(key as Path<MedicineFormValues>, { type: "validate", message: issue.message })
      }
      return
    }
    if (medicine && !window.confirm(`Review and save the changes to ${medicine.name}?`)) return
    onSave(parsed.data, medicine?.id)
  })
  const field = (key: keyof MedicineFormValues, label: string, options: { type?: string; placeholder?: string; required?: boolean; select?: string[]; textarea?: boolean; rows?: number } = {}) => {
    const error = form.formState.errors[key]?.message
    const registration = form.register(key)
    const control = options.select ? <select {...registration} aria-invalid={Boolean(error)}>{options.select.map((item) => <option key={item || "not-needed"} value={item}>{item || "Not needed"}</option>)}</select> : options.textarea ? <textarea rows={options.rows ?? 3} placeholder={options.placeholder} {...registration} aria-invalid={Boolean(error)} /> : <input type={options.type ?? "text"} placeholder={options.placeholder} min={options.type === "number" ? 0 : undefined} max={options.type === "number" ? 10000 : undefined} {...registration} aria-invalid={Boolean(error)} />
    return <label className={`field${error ? " field-error" : ""}`} key={key}><span>{label}{options.required ? " *" : ""}</span>{control}{error ? <small className="field-error-text">{String(error)}</small> : null}</label>
  }
  const times = ["", "6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM", "12:00 PM", "1:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"]
  return <ModalFrame open={open} title={medicine ? "Edit medicine" : "Add a medicine"} description="Enter details as written on your prescription. This demo does not validate clinical instructions." onClose={onClose} wide><form className="medicine-form" onSubmit={submit} noValidate><div className="form-grid">{field("name", "Medicine name", { required: true, placeholder: "e.g. Medicine name" })}{field("ingredient", "Active ingredient", { placeholder: "Optional" })}{field("strength", "Strength", { required: true, placeholder: "e.g. 10 mg" })}{field("dosage", "Dose", { required: true, placeholder: "e.g. 1 tablet" })}{field("frequency", "How often", { required: true, select: ["Once daily", "Twice daily", "Three times daily", "As needed"] })}{field("time", "First reminder time", { required: true, select: ["6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM", "12:00 PM", "1:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM", "As needed"] })}{field("secondTime", "Second daily reminder time", { select: times })}{field("thirdTime", "Third daily reminder time", { select: times })}{field("food", "Food instructions", { select: [...(medicine?.food && !["Before food", "After food", "Follow prescription label", "Not specified"].includes(medicine.food) ? [medicine.food] : []), "Not specified", "Before food", "After food", "Follow prescription label"] })}{field("duration", "Duration", { placeholder: "e.g. 14 days or ongoing" })}{field("startDate", "Start date", { type: "date", required: true })}{field("endDate", "End date (optional)", { type: "date" })}{field("doctor", "Prescribing clinician", { placeholder: "Optional" })}{field("stock", "Quantity on hand", { type: "number", required: true })}{field("instructions", "Additional instructions from label", { textarea: true, rows: 3, placeholder: "Copy label wording only; do not add guesses." })}</div><div className="form-note"><Info aria-hidden="true" /><p>Please check every detail against the prescription label. The app does not offer clinical dosing guidance. Editing an existing medicine asks you to confirm before saving.</p></div><div className="modal-actions"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit"><Check aria-hidden="true" />{medicine ? "Review changes" : "Add to medicine list"}</button></div></form></ModalFrame>
}

export function SymptomDialog({ open, medicines, onClose, onSave }: { open: boolean; medicines: Medicine[]; onClose: () => void; onSave: (report: SideEffectReport) => void }) {
  const [medicine, setMedicine] = useState(medicines.find((item) => item.status === "Active")?.name ?? "")
  const [symptom, setSymptom] = useState("")
  const [severity, setSeverity] = useState<SideEffectReport["severity"]>("Mild")
  const [notes, setNotes] = useState("")
  const [error, setError] = useState("")
  const submit = (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!symptom.trim()) { setError("Add a short description of the symptom."); return } onSave({ id: makeId(), medicine, symptom: symptom.trim(), dateTime: new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date()), severity, notes: notes.trim() || "No additional notes." }); setSymptom(""); setNotes(""); setSeverity("Mild"); setError("") }
  return <ModalFrame open={open} title="Log a symptom" description="Record what you noticed. This form does not assess a cause or provide medical advice." onClose={onClose}><form className="form-stack" onSubmit={submit}><label className="field"><span>Symptom or change *</span><input value={symptom} onChange={(event) => { setSymptom(event.target.value); setError("") }} placeholder="What did you notice?" maxLength={180} required aria-invalid={Boolean(error)} />{error ? <small className="field-error-text">{error}</small> : null}</label><label className="field"><span>Medicine you want to note</span><select value={medicine} onChange={(event) => setMedicine(event.target.value)}><option value="">Not sure / not listed</option>{medicines.filter((item) => item.status === "Active").map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select></label><label className="field"><span>How severe did it feel to you?</span><select value={severity} onChange={(event) => setSeverity(event.target.value as SideEffectReport["severity"])}><option>Mild</option><option>Moderate</option><option>Severe</option></select></label><label className="field"><span>Notes</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} maxLength={1000} placeholder="When it started, what was happening, or anything else you want to remember." /></label><div className="urgent-note"><Info aria-hidden="true" /><p>For severe, sudden, or worrying symptoms, contact local emergency services or your clinician. Do not wait for this app.</p></div><div className="modal-actions"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit">Save note</button></div></form></ModalFrame>
}

interface ExtractedFields {
  name: string
  ingredient: string
  strength: string
  dosage: string
  frequency: string
  time: string
  food: string
  duration: string
  doctor: string
}

const prescriptionExamples: { label: string; explanation: string; fields: ExtractedFields }[] = [
  {
    label: "Metformin example",
    explanation: "Metformin is commonly used to help manage blood sugar in type 2 diabetes. The strength and schedule below are fictional examples, not instructions for you.",
    fields: { name: "Metformin", ingredient: "Metformin", strength: "500 mg", dosage: "1 tablet", frequency: "Once daily", time: "8:00 AM", food: "With a meal", duration: "Example only", doctor: "Demo clinician" },
  },
  {
    label: "Losartan example",
    explanation: "Losartan is commonly used to treat high blood pressure. The strength and schedule below are fictional examples, not instructions for you.",
    fields: { name: "Losartan", ingredient: "Losartan", strength: "50 mg", dosage: "1 tablet", frequency: "Once daily", time: "8:00 AM", food: "Not specified", duration: "Example only", doctor: "Demo clinician" },
  },
  {
    label: "Atorvastatin example",
    explanation: "Atorvastatin is commonly used to lower cholesterol. The strength and schedule below are fictional examples, not instructions for you.",
    fields: { name: "Atorvastatin", ingredient: "Atorvastatin", strength: "20 mg", dosage: "1 tablet", frequency: "Once daily", time: "8:00 PM", food: "Not specified", duration: "Example only", doctor: "Demo clinician" },
  },
  {
    label: "Levothyroxine example",
    explanation: "Levothyroxine is used to replace thyroid hormone. The strength and schedule below are fictional examples, not instructions for you.",
    fields: { name: "Levothyroxine", ingredient: "Levothyroxine", strength: "50 mcg", dosage: "1 tablet", frequency: "Once daily", time: "7:00 AM", food: "Not specified", duration: "Example only", doctor: "Demo clinician" },
  },
  {
    label: "Amlodipine example",
    explanation: "Amlodipine is commonly used to treat high blood pressure. The strength and schedule below are fictional examples, not instructions for you.",
    fields: { name: "Amlodipine", ingredient: "Amlodipine", strength: "5 mg", dosage: "1 tablet", frequency: "Once daily", time: "9:00 AM", food: "Not specified", duration: "Example only", doctor: "Demo clinician" },
  },
  {
    label: "Omeprazole example",
    explanation: "Omeprazole is used to reduce stomach acid. The strength and schedule below are fictional examples, not instructions for you.",
    fields: { name: "Omeprazole", ingredient: "Omeprazole", strength: "20 mg", dosage: "1 capsule", frequency: "Once daily", time: "8:00 AM", food: "Not specified", duration: "Example only", doctor: "Demo clinician" },
  },
  {
    label: "Sertraline example",
    explanation: "Sertraline is used to treat conditions including depression and anxiety. The strength and schedule below are fictional examples, not instructions for you.",
    fields: { name: "Sertraline", ingredient: "Sertraline", strength: "50 mg", dosage: "1 tablet", frequency: "Once daily", time: "9:00 AM", food: "Not specified", duration: "Example only", doctor: "Demo clinician" },
  },
]

export function ScanDialog({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (fields: ExtractedFields, fileName: string) => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState("")
  const [extracted, setExtracted] = useState<ExtractedFields | null>(null)
  const [exampleIndex, setExampleIndex] = useState(0)
  const [reviewed, setReviewed] = useState(false)
  const [error, setError] = useState("")
  const fieldsComplete = Boolean(extracted && extracted.name.trim() && extracted.ingredient.trim() && extracted.strength.trim() && extracted.dosage.trim() && extracted.frequency.trim() && extracted.time.trim())

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreviewUrl("")
      return
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!open) {
      setFile(null)
      setExtracted(null)
      setExampleIndex(0)
      setReviewed(false)
      setError("")
    }
  }, [open])

  const chooseFile = (next: File | null) => {
    setError("")
    setExtracted(null)
    setReviewed(false)
    setFile(null)
    if (!next) return
    if (!(next.type === "image/png" || next.type === "image/jpeg" || next.type === "image/webp" || next.type === "application/pdf")) {
      setError("Choose a PNG, JPG, WebP, or PDF file.")
      return
    }
    if (next.size > 10 * 1024 * 1024) {
      setError("Choose a file smaller than 10 MB.")
      return
    }
    setFile(next)
  }

  const runDemo = () => {
    if (!file) {
      setError("Choose a local file to start the demo review.")
      return
    }
    setExtracted({ ...prescriptionExamples[exampleIndex].fields })
    setReviewed(false)
  }

  const updateField = (key: keyof ExtractedFields, value: string) => {
    setExtracted((current) => current ? { ...current, [key]: value } : current)
    setReviewed(false)
  }

  const reviewField = (key: keyof ExtractedFields, label: string) => (
    <label className="field" key={key}>
      <span>{label}</span>
      <input value={extracted?.[key] ?? ""} maxLength={180} onChange={(event) => updateField(key, event.target.value)} />
      <small className="field-confidence">Unverified · fictional demo value</small>
    </label>
  )

  return (
    <ModalFrame open={open} title="Scan a prescription" description="This prototype keeps your file in this browser and does not perform OCR or send it to a server." onClose={onClose} wide>
      <div className="scan-flow">
        <div className="scan-caveat"><ShieldCheck aria-hidden="true" /><div><strong>Private, local demo</strong><span>Your selected file stays in this browser. The displayed extraction is fictional and is not based on your file.</span></div></div>
        <label className="upload-dropzone">
          <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp,.pdf,application/pdf" onChange={(event) => chooseFile(event.currentTarget.files?.[0] ?? null)} />
          <span className="upload-dropzone-icon"><Upload aria-hidden="true" /></span>
          <strong>{file ? file.name : "Choose a prescription image or PDF"}</strong>
          <small>{file ? `${(file.size / 1024).toFixed(0)} KB · Local file, not uploaded` : "PNG, JPG, WebP, or PDF · up to 10 MB"}</small>
          <span className="button button-secondary">Browse files</span>
        </label>
        {error ? <p className="field-error-text" role="alert">{error}</p> : null}
        <label className="field"><span>Choose a fictional prescription example</span><select value={exampleIndex} onChange={(event) => { setExampleIndex(Number(event.target.value)); setExtracted(null); setReviewed(false) }}>{prescriptionExamples.map((example, index) => <option value={index} key={example.label}>{example.label}</option>)}</select></label>
        <button className="button button-primary scan-run-button" type="button" disabled={!file} onClick={runDemo}><ScanLine aria-hidden="true" />Show fictional extraction</button>
        <div className="scan-review-grid">
          <section className="scan-source-panel" aria-label="Selected prescription preview">
            <div className="scan-source-heading"><FileText aria-hidden="true" /><strong>Original file</strong></div>
            {previewUrl ? <img className="scan-source-image" src={previewUrl} alt="Local preview of the selected prescription image" /> : file?.type === "application/pdf" ? <div className="file-preview"><FileText aria-hidden="true" /><span>{file.name}</span></div> : <div className="scan-source-empty"><Upload aria-hidden="true" /><span>{file ? file.name : "Your local preview will appear here."}</span></div>}
            <p>The file is not stored with your medication list or sent anywhere.</p>
          </section>
          {extracted ? (
            <section className="extraction-panel" aria-label="Fictional extracted fields">
              <div className="extraction-header"><div><span className="eyebrow">SYNTHETIC SAMPLE · NOT OCR</span><h3>Review every field</h3></div><span className="extraction-confidence">No confidence score</span></div>
              <p>{prescriptionExamples[exampleIndex].explanation}</p>
              <p>These fields are sample data, not information from your document. Strength describes the amount in each unit; dose and frequency show an example schedule. Edit them only to explore the demo.</p>
              <div className="form-grid">
                {reviewField("name", "Medicine name")}
                {reviewField("ingredient", "Active ingredient")}
                {reviewField("strength", "Strength")}
                {reviewField("dosage", "Dose")}
                {reviewField("frequency", "Frequency")}
                {reviewField("time", "Reminder time")}
                {reviewField("food", "Food instructions")}
                {reviewField("duration", "Duration")}
                {reviewField("doctor", "Prescribing clinician")}
              </div>
              <label className="scan-review-confirm"><input type="checkbox" checked={reviewed} onChange={(event) => setReviewed(event.target.checked)} /><span>I understand these are fictional values and want to add a sample to my demo list.</span></label>
              <div className="modal-actions"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="button" disabled={!reviewed || !fieldsComplete} onClick={() => extracted && onAdd(extracted, "local sample file")}><Check aria-hidden="true" />Add reviewed sample</button></div>
            </section>
          ) : <div className="scan-review-empty"><Info aria-hidden="true" /><span>After you choose a local file, show the demo extraction to compare the fictional values with the preview.</span></div>}
        </div>
      </div>
    </ModalFrame>
  )
}

interface ChatMessage { role: "assistant" | "user"; text: string }
export function AssistantDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: "assistant", text: "Hi Alex. I’m a scripted demo assistant. I can help you find a feature, but I can’t interpret a medicine or advise on treatment." }])
  const send = (question: string) => {
    const trimmed = question.trim()
    if (!trimmed) return
    const lower = trimmed.toLowerCase()
    let reply = "I can’t assess a personal medication question. Please check your prescription label and ask your pharmacist or prescriber. If symptoms feel severe or urgent, contact local emergency services."
    if (lower.includes("schedule") || lower.includes("remind")) reply = "You can review today’s doses from Schedule & reminders. Dose confirmations in this prototype are saved only in this browser. Reminder settings do not run when the app is closed."
    else if (lower.includes("side effect") || lower.includes("symptom")) reply = "You can record a symptom in Side-effect tracker and share the note with your care team. This demo cannot determine what caused it or whether it is serious."
    else if (lower.includes("prescription") || lower.includes("scan")) reply = "The prescription scan is a local UI demonstration only. It does not perform OCR. Always verify every instruction against the original label with your pharmacist or prescriber."
    setMessages((current) => [...current, { role: "user", text: trimmed }, { role: "assistant", text: reply }])
    setInput("")
  }
  useEffect(() => { if (!open) { setInput(""); setMessages([{ role: "assistant", text: "Hi Alex. I’m a scripted demo assistant. I can help you find a feature, but I can’t interpret a medicine or advise on treatment." }]) } }, [open])
  return <ModalFrame open={open} title="MediGuard assistant" description="A scripted product tour. Not medical advice." onClose={onClose}><div className="assistant-demo-label"><MessageCircle aria-hidden="true" /><span>Scripted demo · Not a real AI or medical service</span></div><div className="assistant-transcript" aria-live="polite">{messages.map((message, index) => <div key={`${message.role}-${index}`} className={`chat-message ${message.role}`}><span className="chat-avatar">{message.role === "assistant" ? <ShieldCheck aria-hidden="true" /> : "A"}</span><p>{message.text}</p></div>)}</div><div className="suggestion-chips"><button type="button" onClick={() => send("Where is my schedule?")}>Find my schedule</button><button type="button" onClick={() => send("How do I log a symptom?")}>Log a symptom</button></div><form className="assistant-composer" onSubmit={(event) => { event.preventDefault(); send(input) }}><label className="sr-only" htmlFor="assistant-input">Ask a question about the app</label><input id="assistant-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask how to use the app…" maxLength={500} /><button className="button button-primary" type="submit" disabled={!input.trim()} aria-label="Send message"><Send aria-hidden="true" /></button></form><p className="assistant-warning"><Info aria-hidden="true" />For medication decisions, contact your clinician or pharmacist.</p></ModalFrame>
}

export function NotificationsDialog({ open, onClose, onClear, read }: { open: boolean; onClose: () => void; onClear: () => void; read: boolean }) {
  return <ModalFrame open={open} title="Notifications" description="Sample reminders and updates from this demo." onClose={onClose}><div className="notification-list"><article className={`notification-item${read ? "" : " unread"}`}><span className="notification-icon"><Pill aria-hidden="true" /></span><div><strong>Vitamin D3 · 1:00 PM</strong><p>Your sample reminder is ready. Confirm only if you have taken your medicine.</p><small>Today · Sample notification</small></div></article><article className="notification-item"><span className="notification-icon"><Check aria-hidden="true" /></span><div><strong>Morning doses confirmed</strong><p>2 sample dose confirmations were recorded.</p><small>Today · Sample notification</small></div></article><article className="notification-item"><span className="notification-icon"><Info aria-hidden="true" /></span><div><strong>Safety review is illustrative</strong><p>This prototype does not screen real medicines or clinical data.</p><small>Today · Demo note</small></div></article></div><div className="notification-footer"><span>Notifications in this app are sample data.</span><button className="button button-quiet" type="button" onClick={onClear} disabled={read}>{read ? "All caught up" : "Mark all read"}</button></div></ModalFrame>
}
