"use client"

import { useEffect, useState } from "react"
import { seedData, type AppData } from "@/lib/mediguard-data"

const STORAGE_KEY = "mediguard-demo-v1"

export function useMediGuardData() {
  const [data, setData] = useState<AppData>(seedData)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed: unknown = JSON.parse(saved)
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          Array.isArray((parsed as AppData).medicines) &&
          Array.isArray((parsed as AppData).doses) &&
          Array.isArray((parsed as AppData).prescriptions)
        ) {
          const savedData = parsed as Partial<AppData>
          setData({
            ...seedData,
            ...savedData,
            profile: { ...seedData.profile, ...savedData.profile },
            caregiver: { ...seedData.caregiver, ...savedData.caregiver },
            medicines: savedData.medicines!.map((medicine) => ({ ...medicine, instructions: medicine.instructions ?? "" })),
            notificationsRead: savedData.notificationsRead ?? false,
            soundStyle: savedData.soundStyle ?? "Soft chime",
            largeText: savedData.largeText ?? false,
            language: "English",
          })
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY)
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // The prototype remains usable when browser storage is unavailable.
    }
  }, [data, ready])

  return { data, setData, ready }
}
