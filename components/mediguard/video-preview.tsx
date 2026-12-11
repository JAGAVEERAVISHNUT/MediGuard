"use client"

import { useEffect, useRef, useState } from "react"
import { Camera, CircleAlert, RotateCcw, ShieldCheck, Video } from "lucide-react"
import { ModalFrame } from "./dialogs"

type Stage = "consent" | "camera" | "recording" | "review"

function formatDeviceTime(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function VideoPreview({ medicine, time, onClose, onConfirm }: { medicine: string; time: string; onClose: () => void; onConfirm: () => void }) {
  const [stage, setStage] = useState<Stage>("consent")
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [remaining, setRemaining] = useState(3)
  const [videoUrl, setVideoUrl] = useState("")
  const [recordedAt, setRecordedAt] = useState<Date | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const urlRef = useRef("")
  const timerRef = useRef<number | null>(null)
  const mountedRef = useRef(true)
  const cancelledRef = useRef(false)

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (timerRef.current !== null) window.clearInterval(timerRef.current)
      if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop()
      stopCamera()
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    }
  }, [])

  useEffect(() => {
    if (stage === "camera" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [stage])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState !== "hidden" || !streamRef.current) return
      cancelledRef.current = true
      if (timerRef.current !== null) window.clearInterval(timerRef.current)
      if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop()
      stopCamera()
      setStage("consent")
      setConsent(false)
      setError("The camera was stopped because this tab was hidden. Please try again.")
    }
    document.addEventListener("visibilitychange", handleVisibility)
    return () => document.removeEventListener("visibilitychange", handleVisibility)
  }, [])

  async function openCamera() {
    setError("")
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Camera recording is not supported here. Try a supported browser on a secure connection.")
      return
    }
    setBusy(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false })
      if (!mountedRef.current || document.visibilityState !== "visible") {
        stream.getTracks().forEach((track) => track.stop())
        if (mountedRef.current) setError("The camera was not opened because this tab is hidden. Please try again.")
        return
      }
      streamRef.current = stream
      setStage("camera")
    } catch {
      if (mountedRef.current) setError("Camera access was unavailable or denied. Check your browser permissions and try again.")
    } finally {
      if (mountedRef.current) setBusy(false)
    }
  }

  function startRecording() {
    const stream = streamRef.current
    if (!stream) return
    setError("")
    try {
      cancelledRef.current = false
      const recorder = new MediaRecorder(stream)
      recorderRef.current = recorder
      const chunks: Blob[] = []
      let failed = false
      let completed = false
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data) }
      recorder.onerror = () => { failed = true; if (mountedRef.current) setError("Recording failed. Please try again.") }
      recorder.onstop = () => {
        if (timerRef.current !== null) window.clearInterval(timerRef.current)
        timerRef.current = null
        stopCamera()
        if (!mountedRef.current || cancelledRef.current) return
        if (failed || !completed || !chunks.length) {
          setError("Recording could not be completed. Please try again.")
          setStage("consent")
          return
        }
        if (urlRef.current) URL.revokeObjectURL(urlRef.current)
        const url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || "video/webm" }))
        urlRef.current = url
        setVideoUrl(url)
        setStage("review")
      }
      recorder.start()
      setRecordedAt(new Date())
      setRemaining(3)
      setStage("recording")
      const started = performance.now()
      timerRef.current = window.setInterval(() => {
        const elapsed = performance.now() - started
        setRemaining(Math.max(0, Math.ceil((3000 - elapsed) / 1000)))
        if (elapsed >= 3000 && recorder.state !== "inactive") {
          completed = true
          recorder.stop()
        }
      }, 100)
    } catch {
      stopCamera()
      setStage("consent")
      setError("Recording could not be started. Please try again.")
    }
  }

  function retake() {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = ""
    setVideoUrl("")
    setRecordedAt(null)
    setStage("consent")
    setConsent(false)
    setError("")
  }

  return <ModalFrame open title="Record dose · demo only" description={`${medicine} · scheduled ${time}`} onClose={onClose}>
    <div className="video-demo-content">
      <div className="video-demo-notice"><ShieldCheck aria-hidden="true" /><div><strong>Temporary preview only</strong><p>Do not record real medication or personal health information. This video stays in this browser tab and is discarded when you close this window. It is not uploaded, saved, analyzed, or shared.</p></div></div>
      {(stage === "camera" || stage === "recording") && <div className="video-demo-view"><video ref={videoRef} autoPlay muted playsInline aria-label="Live camera preview" />{stage === "recording" && <span className="video-demo-indicator" role="status">Recording · {remaining}s</span>}</div>}
      {stage === "recording" && <div className="video-demo-progress"><progress value={3 - remaining} max={3} aria-label="Recording progress" /><span>{remaining} seconds remaining</span></div>}
      {stage === "review" && <><video className="video-demo-playback" src={videoUrl} controls playsInline aria-label="Review temporary recording" /><div className="video-demo-details"><strong>Video captured · not verified</strong><span>{recordedAt ? formatDeviceTime(recordedAt) : ""} · {Intl.DateTimeFormat().resolvedOptions().timeZone || "Device time"}</span><span>Device time only. Video does not prove medication was taken.</span></div></>}
      {stage === "consent" && <><div className="video-demo-intro"><span><Video aria-hidden="true" /></span><div><strong>Record a three-second dose demo</strong><p>Use a prop to simulate taking a tablet. The camera turns on only after you agree and grant browser permission. No audio is recorded.</p></div></div><label className="video-demo-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>I agree to a temporary camera recording on this device.</span></label></>}
      {error && <p className="video-demo-error" role="alert"><CircleAlert aria-hidden="true" />{error}</p>}
      <div className="video-demo-actions"><button className="button button-quiet" type="button" onClick={onClose}>{stage === "review" ? "Discard and close" : "Cancel"}</button>{stage === "consent" && <button className="button button-primary" type="button" disabled={!consent || busy} onClick={openCamera}><Camera aria-hidden="true" />{busy ? "Opening camera…" : "Open camera"}</button>}{stage === "camera" && <button className="button button-primary" type="button" onClick={startRecording}><Video aria-hidden="true" />Record 3 seconds</button>}{stage === "review" && <><button className="button button-secondary" type="button" onClick={retake}><RotateCcw aria-hidden="true" />Retake</button><button className="button button-primary" type="button" onClick={onConfirm}>Confirm as taken</button></>}</div>
    </div>
  </ModalFrame>
}
