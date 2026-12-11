"use client"

import { useEffect, useState } from "react"
import { Upload } from "lucide-react"
import { ModalFrame } from "./dialogs"

const medicineExamples = [
  {
    name: "Glucobeat G2",
    description: "This is Glucobeat G2, a combination of glimepiride 2 mg and metformin 500 mg SR, used to treat type 2 diabetes in adults. It helps lower and control blood sugar when diet, exercise, or a single diabetes medicine is not enough. It is not used for type 1 diabetes.",
  },
  {
    name: "Metformin",
    description: "Metformin is a medicine commonly used to help manage blood sugar in people with type 2 diabetes. It works alongside lifestyle changes such as diet and exercise.",
  },
  {
    name: "Losartan",
    description: "Losartan is a medicine used to treat high blood pressure. It can also be prescribed for certain people with kidney disease related to type 2 diabetes.",
  },
  {
    name: "Acetaminophen",
    description: "Acetaminophen, also known as paracetamol, is a medicine used to relieve pain and reduce fever.",
  },
]

export function MedicineIdentification({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState("")
  const [error, setError] = useState("")
  const [exampleIndex, setExampleIndex] = useState(0)
  const example = medicineExamples[exampleIndex]

  useEffect(() => {
    if (!file) { setPreview(""); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!open) { setFile(null); setError(""); setExampleIndex(0) }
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
      {!file ? <label className="upload-dropzone medicine-upload"><input key={open ? "open" : "closed"} className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onClick={(event) => { event.currentTarget.value = "" }} onChange={(event) => choose(event.currentTarget.files?.[0] ?? null)} /><span className="upload-dropzone-icon"><Upload aria-hidden="true" /></span><strong>Choose a medicine label photo</strong><small>JPG, PNG, or WebP · up to 3 MB</small><span className="button button-secondary">Browse files</span></label> : <section className="medicine-photo" aria-label="Selected photo"><div className="medicine-photo-image">{preview ? <img src={preview} alt="Preview of selected medicine label" onError={() => { setFile(null); setError("This image could not be opened. Please choose another photo.") }} /> : null}</div><div className="medicine-photo-details"><div className="medicine-photo-info"><strong title={file.name}>{file.name}</strong><span>{(file.size / 1024).toFixed(0)} KB · Preview stays on this device</span></div><div className="medicine-photo-actions"><label className="button button-secondary medicine-photo-replace"><input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onClick={(event) => { event.currentTarget.value = "" }} onChange={(event) => choose(event.currentTarget.files?.[0] ?? null)} />Replace photo</label><button className="button button-secondary" type="button" onClick={() => { setFile(null); setError("") }}>Remove</button></div></div></section>}
      {error ? <p className="field-error-text" role="alert">{error}</p> : null}
      {file ? <><label className="field"><span>Choose a demo medicine</span><select value={exampleIndex} onChange={(event) => setExampleIndex(Number(event.target.value))}>{medicineExamples.map((medicine, index) => <option key={medicine.name} value={index}>{medicine.name}</option>)}</select></label><section className="extraction-panel" aria-live="polite" aria-label="Example medicine identification result"><div className="extraction-header"><div><span className="eyebrow">DEMO RESULT · NOT IDENTIFIED FROM IMAGE</span><h3>{example.name}</h3></div></div><p>{example.description}</p></section></> : null}
    </div>
  </ModalFrame>
}
