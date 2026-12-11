"use server"

import { headers } from "next/headers"
import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { patientProfile } from "@/lib/db/schema"

export async function savePreferredName(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error("Unauthorized")
  const input = formData.get("preferredName")
  if (typeof input !== "string") throw new Error("Invalid name")
  const preferredName = input.trim()
  if (!preferredName || preferredName.length > 100) throw new Error("Name must be between 1 and 100 characters")
  await db.insert(patientProfile).values({ userId: session.user.id, preferredName, updatedAt: new Date() })
    .onConflictDoUpdate({ target: patientProfile.userId, set: { preferredName, updatedAt: new Date() } })
  revalidatePath("/account")
}
