import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { eq } from "drizzle-orm"
import { Stethoscope } from "lucide-react"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { patientProfile } from "@/lib/db/schema"
import { SignOut } from "@/components/mediguard/sign-out"
import { savePreferredName } from "./actions"

export default async function AccountPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")
  const [profile] = await db.select({ preferredName: patientProfile.preferredName }).from(patientProfile).where(eq(patientProfile.userId, session.user.id)).limit(1)
  return <main className="account-shell font-sans"><div className="account-wrap"><Link href="/" className="account-brand"><span className="brand-mark"><Stethoscope aria-hidden="true" /></span><strong>MediGuard AI</strong></Link><section className="account-card"><span className="eyebrow">YOUR ACCOUNT</span><h1>Private profile</h1><p>Signed in as {session.user.email}</p><form action={savePreferredName} className="account-form"><label>Preferred name<input name="preferredName" required maxLength={100} defaultValue={profile?.preferredName ?? session.user.name} /></label><button type="submit" className="button button-primary">Save profile</button></form><div className="account-actions"><Link href="/" className="button button-secondary">Explore demo</Link><SignOut /></div></section><p className="account-disclaimer">Only your preferred name is saved to your account. The medication demo is separate and uses simulated data. Do not enter real medical or sensitive health information.</p></div></main>
}
