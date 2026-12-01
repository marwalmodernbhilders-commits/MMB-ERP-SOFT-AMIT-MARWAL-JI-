import { boolean, bigint, bigserial, customType, date, integer, pgTable, text, timestamp, unique } from "drizzle-orm/pg-core"

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => "bytea",
})

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

export const records = pgTable("records", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  workspace_id: text("workspace_id").notNull().default("primary"),
  kind: text("kind").notNull(),
  name: text("name").notNull(),
  client: bigint("client", { mode: "number" }),
  project: bigint("project", { mode: "number" }),
  site: bigint("site", { mode: "number" }),
  invoice: bigint("invoice", { mode: "number" }),
  amount: bigint("amount", { mode: "number" }).notNull().default(0),
  date: date("date", { mode: "string" }).notNull(),
  due_date: date("due_date", { mode: "string" }),
  status: text("status").notNull(),
  notes: text("notes").notNull().default(""),
  ref: text("ref").unique(),
  created: timestamp("created", { withTimezone: true }).notNull().defaultNow(),
})

export const drawingImages = pgTable("drawing_images", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  workspace_id: text("workspace_id").notNull().default("primary"),
  record_id: bigint("record_id", { mode: "number" }).notNull(),
  file_name: text("file_name").notNull(),
  mime_type: text("mime_type").notNull(),
  sha256: text("sha256").notNull(),
  bytes: integer("bytes").notNull(),
  data: bytea("data").notNull(),
  created: timestamp("created", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique("drawing_images_record_id_sha256_key").on(table.record_id, table.sha256),
])

export const audit = pgTable("audit", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  workspace_id: text("workspace_id").notNull().default("primary"),
  record_id: bigint("record_id", { mode: "number" }),
  actor_user_id: text("actor_user_id").notNull(),
  actor_email: text("actor_email").notNull(),
  action: text("action").notNull(),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
})

export const teamAccess = pgTable("team_access", {
  email: text("email").primaryKey(),
  role: text("role").notNull().default("member"),
  invited_by_user_id: text("invited_by_user_id"),
  created: timestamp("created", { withTimezone: true }).notNull().defaultNow(),
})
