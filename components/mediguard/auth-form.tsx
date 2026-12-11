"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Stethoscope } from "lucide-react"
import { authClient } from "@/lib/auth-client"

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const signUp = mode === "sign-up"

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError("")
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get("email") ?? "").trim()
    const password = String(fields.get("password") ?? "")
    try {
      const result = signUp
        ? await authClient.signUp.email({ name: String(fields.get("name") ?? "").trim(), email, password })
        : await authClient.signIn.email({ email, password })
      if (result.error) throw new Error("Authentication failed")
      router.push("/account")
      router.refresh()
    } catch {
      setError("We couldn’t complete your request. Please check your details and try again.")
      setPending(false)
    }
  }

  return <main className="account-shell font-sans"><div className="account-wrap"><Link href="/" className="account-brand"><span className="brand-mark"><Stethoscope aria-hidden="true" /></span><strong>MediGuard AI</strong></Link><section className="account-card"><span className="eyebrow">YOUR ACCOUNT</span><h1>{signUp ? "Create an account" : "Welcome back"}</h1><p>{signUp ? "Create a private account for your profile." : "Sign in to manage your private profile."}</p><form onSubmit={submit} className="account-form">{signUp ? <label>Name<input name="name" required maxLength={100} autoComplete="name" /></label> : null}<label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label><label>Password<input name="password" type="password" required minLength={8} maxLength={128} autoComplete={signUp ? "new-password" : "current-password"} /></label>{error ? <p className="account-error" role="alert">{error}</p> : null}<button className="button button-primary" disabled={pending} type="submit">{pending ? "Please wait…" : signUp ? "Create account" : "Sign in"}</button></form><p>{signUp ? "Already have an account? " : "New to MediGuard? "}<Link href={signUp ? "/sign-in" : "/sign-up"}>{signUp ? "Sign in" : "Create an account"}</Link></p></section><p className="account-disclaimer">Prototype only. Do not enter real medical or sensitive health information.</p></div></main>
}
