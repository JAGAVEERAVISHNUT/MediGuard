"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { authClient } from "@/lib/auth-client"

export function SignOut() {
  const router = useRouter()
  const [error, setError] = useState(false)
  return <div><button type="button" className="button button-secondary" onClick={async () => {
    const result = await authClient.signOut()
    if (result.error) { setError(true); return }
    router.push("/sign-in")
    router.refresh()
  }}>Sign out</button>{error ? <p role="alert">Unable to sign out. Please try again.</p> : null}</div>
}
