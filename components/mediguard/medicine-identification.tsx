"use client"

import { useEffect, useRef, useState } from "react"
import { AlertTriangle, LoaderCircle, ScanLine, ShieldCheck, Upload } from "lucide-react"
import { ModalFrame } from "./dialogs"

type Identification = { readable: boolean; visibleText: string; medicineName: string; ingredient: string; strength: string; commonUses: string }

export function MedicineIdentification({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState("")
  const [consent, setConsent] = useState(false)
  const [result, setResult] = useState<Identification | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!file) { setPreview(""); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!open) { controller.current?.abort(); setFile(null); setConsent(false); setResult(null); setError(""); setLoading(false) }
    return () => controller.current?.abort()
  }, [open])

  const choose = (next: File | null) => {
    controller.current?.abort()
    setLoading(false); setFile(null); setResult(null); setError(""); setConsent(false)
    if (!next) return
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type) || next.size === 0 || next.size > 3 * 1024 * 1024) {
      setError("Choose a non-empty JPG, PNG, or WebP image under 3 MB.")
      return
    }
    setFile(next)
  }

  const analyze = async () => {
    if (!file || !consent || loading) return
    const request = new AbortController()
    controller.current = request
    setError(""); setResult(null); setLoading(true)
    try {
      const response = await fetch("/api/identify-medicine", { method: "POST", headers: { "Content-Type": file.type }, body: file, signal: request.signal })
      const payload = await response.json()
      if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Unable to analyze this image.")
      if (!request.signal.aborted) setResult(payload as Identification)
    } catch (cause) {
      if (!request.signal.aborted) setError(cause instanceof Error ? cause.message : "Unable to analyze this image. Please try again.")
    } finally {
      if (!request.signal.aborted) setLoading(false)
    }
  }

  return <ModalFrame open={open} title="Identify a medicine" description="Read a medicine package or label and learn about its common uses." onClose={onClose} wide>
    <div className="scan-flow">
      <div className="scan-caveat"><ShieldCheck aria-hidden="true" /><div><strong>Before you upload</strong><span>Choose a clear photo of the printed medicine name. Cover your name and other personal details first. Loose pills cannot be reliably identified.</span></div></div>
      <label className="upload-dropzone"><input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => choose(event.currentTarget.files?.[0] ?? null)} /><span className="upload-dropzone-icon"><Upload aria-hidden="true" /></span><strong>{file ? file.name : "Choose a medicine label photo"}</strong><small>JPG, PNG, or WebP · up to 3 MB</small><span className="button button-secondary">Browse files</span></label>
      {preview ? <div className="scan-preview"><img src={preview} alt="Preview of selected medicine label" /></div> : null}
      <label className="consent-row"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} disabled={!file || loading} /><span>I agree to send this image to the AI service for analysis. The app does not save the image or result.</span></label>
      <button className="button button-primary scan-run-button" type="button" disabled={!file || !consent || loading} onClick={analyze}>{loading ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <ScanLine aria-hidden="true" />}{loading ? "Reading label…" : "Identify medicine"}</button>
      {loading ? <p role="status">Analyzing the image. This may take a moment.</p> : null}
      {error ? <p className="field-error-text" role="alert">{error}</p> : null}
      {result ? <section className="extraction-panel" aria-live="polite" aria-label="Medicine identification result"><div className="extraction-header"><div><span className="eyebrow">AI-ASSISTED LABEL READING · UNVERIFIED</span><h3>{result.readable ? result.medicineName : "Unable to identify reliably"}</h3></div><span className="extraction-confidence">Check with a pharmacist</span></div>{result.readable ? <><p><strong>Text read from label:</strong> {result.visibleText}</p>{result.ingredient ? <p><strong>Ingredient shown:</strong> {result.ingredient}</p> : null}{result.strength ? <p><strong>Strength shown:</strong> {result.strength}</p> : null}<p><strong>Common uses:</strong> {result.commonUses || "No reliable general use could be determined."}</p><p>Common uses are general information, not necessarily why this medicine was prescribed to you.</p></> : <p>The printed medicine name was unclear or ambiguous. Try a clearer photo of the packaging, or ask a pharmacist. Do not identify or take a medicine based on appearance alone.</p>}</section> : null}
      <p className="scan-privacy-note"><AlertTriangle aria-hidden="true" /><span>AI can make mistakes. Confirm the medicine and its use with a pharmacist before taking it. This does not diagnose, recommend a dose, or update your medicine list.</span></p>
    </div>
  </ModalFrame>
}
