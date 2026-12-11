"use client"

import { useEffect, useState } from "react"
import { Upload } from "lucide-react"
import { ModalFrame } from "./dialogs"

const medicineExamples = [
  {
    name: "Glucobeat G2",
    ingredients: "Glimepiride and metformin (sustained release)",
    category: "Combination diabetes medicine",
    description: "In this example, Glucobeat G2 combines glimepiride 2 mg and metformin 500 mg SR. Medicines with these ingredients are used to help manage blood sugar in adults with type 2 diabetes.",
    safety: "Glimepiride can cause low blood sugar. Ask a clinician or pharmacist about signs to watch for and how to respond.",
  },
  {
    name: "Metformin",
    ingredients: "Metformin",
    category: "Diabetes medicine",
    description: "Metformin is commonly used to help manage blood sugar in people with type 2 diabetes, alongside lifestyle changes such as diet and exercise.",
    safety: "Tell your clinician about kidney problems and any other medicines you take before using metformin.",
  },
  {
    name: "Losartan",
    ingredients: "Losartan",
    category: "Blood pressure medicine",
    description: "Losartan is used to treat high blood pressure. It can also be prescribed for certain people with kidney disease related to type 2 diabetes.",
    safety: "Tell your clinician if you are pregnant, planning pregnancy, or become pregnant while taking losartan.",
  },
  {
    name: "Acetaminophen",
    ingredients: "Acetaminophen (paracetamol)",
    category: "Pain reliever and fever reducer",
    description: "Acetaminophen, also known as paracetamol, is used to relieve pain and reduce fever.",
    safety: "Many cold and flu products also contain acetaminophen. Check labels to avoid taking more than one product containing it.",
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
      {file ? <><label className="field"><span>Choose a demo medicine</span><select value={exampleIndex} onChange={(event) => setExampleIndex(Number(event.target.value))}>{medicineExamples.map((medicine, index) => <option key={medicine.name} value={index}>{medicine.name}</option>)}</select></label><section className="extraction-panel medicine-example" aria-live="polite" aria-label="Example medicine identification result"><div className="extraction-header"><div><span className="eyebrow">DEMO RESULT · NOT IDENTIFIED FROM IMAGE</span><h3>{example.name}</h3></div></div><dl className="medicine-example-facts"><div><dt>Example ingredients</dt><dd>{example.ingredients}</dd></div><div><dt>Medicine type</dt><dd>{example.category}</dd></div></dl><div className="medicine-example-section"><h4>Common use</h4><p>{example.description}</p></div><div className="medicine-example-section"><h4>Safety note</h4><p>{example.safety}</p></div><p className="medicine-example-disclaimer">Example information only, not medical advice or a complete safety guide. Do not use it to identify or take a medicine. Check the package and ask a pharmacist or clinician.</p></section></> : null}
    </div>
  </ModalFrame>
}
