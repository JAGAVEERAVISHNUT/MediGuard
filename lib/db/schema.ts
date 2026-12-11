import { pgTable, text, timestamp } from "drizzle-orm/pg-core"

export const patientProfile = pgTable("patient_profile", {
  userId: text("userId").primaryKey(),
  preferredName: text("preferredName").notNull(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})
