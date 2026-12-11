"use client"

import { useEffect, useState } from "react"
import { Upload } from "lucide-react"
import { ModalFrame } from "./dialogs"

export function MedicineIdentification({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (!file) { setPreview(""); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!open) { setFile(null); setError("") }
  }, [open])

  const choose = (next: File | null) => {
    setFile(null); setError("")
    if (!next) return
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type) || next.size === 0 || next.size > 3 * 1024 * 1024) {
      setError("Choose a non-empty JPG, PNG, or WebP image under 3 MB.")
      return
    }
    setFile(next)
  }

  return <ModalFrame open={open} title="Identify a medicine" description="Upload a medicine photo to see an example identification." onClose={onClose} wide>
    <div className="scan-flow">
      <label className="upload-dropzone"><input key={open ? "open" : "closed"} className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onClick={(event) => { event.currentTarget.value = "" }} onChange={(event) => choose(event.currentTarget.files?.[0] ?? null)} /><span className="upload-dropzone-icon"><Upload aria-hidden="true" /></span><strong>{file ? file.name : "Choose a medicine label photo"}</strong><small>JPG, PNG, or WebP · up to 3 MB</small><span className="button button-secondary">Browse files</span></label>
      {preview ? <div className="scan-preview"><img src={preview} alt="Preview of selected medicine label" /></div> : null}
      {error ? <p className="field-error-text" role="alert">{error}</p> : null}
      {file ? <section className="extraction-panel" aria-live="polite" aria-label="Example medicine identification result"><div className="extraction-header"><div><span className="eyebrow">DEMO RESULT · NOT IDENTIFIED FROM IMAGE</span><h3>Glucobeat G2</h3></div></div><p>This is Glucobeat G2, a combination of glimepiride 2 mg and metformin 500 mg SR, used to treat type 2 diabetes in adults. It helps lower and control blood sugar when diet, exercise, or a single diabetes medicine is not enough. It is not used for type 1 diabetes.</p></section> : null}
    </div>
  </ModalFrame>
}
