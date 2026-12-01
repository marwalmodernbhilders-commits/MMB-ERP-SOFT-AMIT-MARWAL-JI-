import { and, desc, eq, ne, or } from "drizzle-orm"
import { randomUUID } from "node:crypto"
import { AppError } from "./errors"
import { db } from "./db"
import { audit, drawingImages, records } from "./db/schema"
import { isIsoDate, RECORD_KINDS } from "./validation"

export const WORKSPACE_ID = "primary"

export type Actor = { id: string; email: string }
export const PUBLIC_ACTOR: Actor = {
  id: "public",
  email: "anonymous@public-access.invalid",
}
type RecordInput = {
  id: number | null
  kind: string
  name: string
  client: number | null
  clientName: string
  project: number | null
  site: number | null
  invoice: number | null
  amount: number
  date: string
  due_date: string | null
  status: string
  notes: string
  ref: string
}

function fail(message: string, status = 400): never {
  throw new AppError(message, status)
}

function parseId(value: unknown, field: string): number | null {
  if (value === undefined || value === null || value === "") return null
  const id = Number(value)
  if (!Number.isSafeInteger(id) || id <= 0) fail(`Invalid ${field}`)
  return id
}

function parseRecord(value: unknown): RecordInput {
  if (!value || typeof value !== "object" || Array.isArray(value)) fail("Invalid record")
  const input = value as Record<string, unknown>
  const kind = typeof input.kind === "string" ? input.kind : ""
  const name = typeof input.name === "string" ? input.name.trim() : ""
  const date = input.date
  const amount = Number(input.amount ?? 0)
  const dueDate = input.due_date === undefined || input.due_date === null || input.due_date === ""
    ? null
    : input.due_date

  if (!RECORD_KINDS.includes(kind as typeof RECORD_KINDS[number]) || !name || name.length > 240 ||
      !isIsoDate(date) || !Number.isSafeInteger(amount) || amount < 0) {
    fail("Invalid record")
  }

  if (dueDate !== null && !isIsoDate(dueDate)) fail("A valid due date is required")
  if (kind === "Invoices" && (!dueDate || dueDate < date)) {
    fail("Invoice due date must be on or after the invoice date")
  }

  const clientName = typeof input.clientName === "string" ? input.clientName.trim().replace(/\s+/g, " ") : ""
  if (clientName.length > 180) fail("Client name is too long")
  const notes = typeof input.notes === "string" ? input.notes : ""
  if (notes.length > 10_000) fail("Notes are too long")
  const ref = typeof input.ref === "string" ? input.ref.trim() : ""
  if (ref.length > 120) fail("Reference is too long")
  const status = typeof input.status === "string" && input.status.trim()
    ? input.status.trim().slice(0, 80)
    : "Pending"

  return {
    id: parseId(input.id, "record id"),
    kind,
    name,
    client: parseId(input.client, "client"),
    clientName,
    project: parseId(input.project, "project"),
    site: parseId(input.site, "site"),
    invoice: parseId(input.invoice, "invoice"),
    amount,
    date,
    due_date: dueDate,
    status,
    notes,
    ref,
  }
}

function today() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
}

function dateAfter(date: string, days: number) {
  const result = new Date(`${date}T12:00:00Z`)
  result.setUTCDate(result.getUTCDate() + days)
  return result.toISOString().slice(0, 10)
}

function clientNameKey(name: string) {
  return String(name || "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase()
}

async function writeAudit(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], actor: Actor, recordId: number | null, action: string) {
  await tx.insert(audit).values({
    workspace_id: WORKSPACE_ID,
    record_id: recordId,
    actor_user_id: actor.id,
    actor_email: actor.email,
    action,
  })
}

async function createClientFollowUp(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], clientId: number, clientName: string, actor: Actor) {
  const ref = `AUTO-FU-${clientId}`
  const [existing] = await tx
    .select({ id: records.id, client: records.client, kind: records.kind })
    .from(records)
    .where(and(eq(records.workspace_id, WORKSPACE_ID), eq(records.ref, ref)))
    .limit(1)

  if (existing) {
    if (existing.kind === "Tasks" && existing.client === clientId) return existing.id
    fail("Generated client follow-up reference already exists")
  }

  const [task] = await tx.insert(records).values({
    workspace_id: WORKSPACE_ID,
    kind: "Tasks",
    name: `Follow up with ${clientName}`,
    client: clientId,
    amount: 0,
    date: dateAfter(today(), 14),
    status: "Pending",
    notes: "Automatically scheduled 14 days after client creation.",
    ref,
  }).returning({ id: records.id })
  await writeAudit(tx, actor, task.id, "create")
  return task.id
}

async function resolveProjectClient(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], record: RecordInput, actor: Actor) {
  if (record.kind !== "Projects") return null

  const name = record.clientName
  if (!name) {
    if (record.client) return null
    fail("A client name is required for projects")
  }

  const clients = await tx
    .select({ id: records.id, name: records.name })
    .from(records)
    .where(and(eq(records.workspace_id, WORKSPACE_ID), eq(records.kind, "Clients")))
    .orderBy(records.id)

  const existing = clients.find((client) => clientNameKey(client.name) === clientNameKey(name))
  if (existing) {
    record.client = existing.id
    return null
  }

  const [client] = await tx.insert(records).values({
    workspace_id: WORKSPACE_ID,
    kind: "Clients",
    name,
    amount: 0,
    date: record.date,
    status: "Active",
    notes: "",
  }).returning({ id: records.id })
  await writeAudit(tx, actor, client.id, "create")
  record.client = client.id
  return createClientFollowUp(tx, client.id, name, actor)
}

async function findRecord(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], id: number, kind: string) {
  const [record] = await tx
    .select({ id: records.id, client: records.client, project: records.project, site: records.site, kind: records.kind })
    .from(records)
    .where(and(eq(records.workspace_id, WORKSPACE_ID), eq(records.id, id), eq(records.kind, kind)))
    .limit(1)
  return record
}

async function normalizeRelationships(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], record: RecordInput) {
  if (record.invoice) {
    const invoice = await findRecord(tx, record.invoice, "Invoices")
    if (!invoice) fail("Invalid invoice")
    if (record.project && invoice.project && record.project !== invoice.project) fail("Invoice belongs to another project")
    if (record.client && invoice.client && record.client !== invoice.client) fail("Invoice belongs to another client")
    if (!record.project && invoice.project) record.project = invoice.project
    if (!record.client && invoice.client) record.client = invoice.client
  }

  if (record.site) {
    const site = await findRecord(tx, record.site, "Sites")
    if (!site) fail("Invalid site")
    if (!record.project && site.project) record.project = site.project
    if (!record.client && site.client) record.client = site.client
  }

  if (record.project && !record.client) {
    const project = await findRecord(tx, record.project, "Projects")
    if (project?.client) record.client = project.client
  }
}

async function validateRecord(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], record: RecordInput) {
  if (record.kind === "Projects" && !record.client) fail("A client name is required for projects")

  for (const [field, kind] of [["client", "Clients"], ["project", "Projects"], ["site", "Sites"], ["invoice", "Invoices"]] as const) {
    const id = record[field]
    if (id && !(await findRecord(tx, id, kind))) fail(`Invalid ${field}`)
  }

  if (record.invoice && record.kind !== "Payments") fail("Only payments can be linked to an invoice")
  if (["Payments", "Expenses", "Invoices"].includes(record.kind) && (!record.project || !record.client || !record.ref)) {
    fail("Financial records require a client-linked project and unique reference")
  }

  if (record.project && record.client) {
    const project = await findRecord(tx, record.project, "Projects")
    if (project?.client && project.client !== record.client) fail("Project belongs to another client")
  }

  if (record.site) {
    const site = await findRecord(tx, record.site, "Sites")
    if (site?.project && record.project && site.project !== record.project) fail("Site belongs to another project")
    if (site?.client && record.client && site.client !== record.client) fail("Site belongs to another client")
  }
}

function referenceFor(kind: string) {
  return `${kind.slice(0, 3).toUpperCase()}-${randomUUID().slice(0, 12)}`
}

export async function listRecords(searchParams: URLSearchParams) {
  let rows = await db
    .select()
    .from(records)
    .where(eq(records.workspace_id, WORKSPACE_ID))
    .orderBy(desc(records.id))

  const kind = searchParams.get("kind")
  const query = (searchParams.get("q") || "").trim().toLowerCase()
  const status = searchParams.get("status")
  const from = searchParams.get("from")
  const to = searchParams.get("to")
  if (kind) rows = rows.filter((row) => row.kind === kind)
  if (status) rows = rows.filter((row) => row.status === status)
  if (from && isIsoDate(from)) rows = rows.filter((row) => row.date >= from)
  if (to && isIsoDate(to)) rows = rows.filter((row) => row.date <= to)

  if (query === "pending payments") {
    rows = rows.filter((row) => row.kind === "Invoices" && row.status !== "Paid")
  } else if (query === "today's tasks") {
    rows = rows.filter((row) => row.kind === "Tasks" && row.date === today())
  } else if (query) {
    rows = rows.filter((row) =>
      Object.values(row).join(" ").toLowerCase().includes(query) ||
      String(row.amount / 100).includes(query),
    )
  }

  const sort = searchParams.get("sort")
  const direction = searchParams.get("direction") === "asc" ? 1 : -1
  const sortable = ["id", "name", "kind", "amount", "date", "status", "created"] as const
  if (sortable.includes(sort as typeof sortable[number])) {
    rows.sort((a, b) => {
      const field = sort as typeof sortable[number]
      const left = a[field] instanceof Date ? a[field].getTime() : a[field] ?? ""
      const right = b[field] instanceof Date ? b[field].getTime() : b[field] ?? ""
      return (left > right ? 1 : left < right ? -1 : 0) * direction
    })
  }

  return rows
}

export async function saveRecord(value: unknown, actor: Actor) {
  const record = parseRecord(value)
  return db.transaction(async (tx) => {
    const old = record.id
      ? (await tx.select().from(records).where(and(eq(records.workspace_id, WORKSPACE_ID), eq(records.id, record.id))).limit(1))[0]
      : undefined

    if (record.id && !old) fail("Record not found", 404)
    if (old && old.kind !== record.kind) fail("Cannot change record type")
    if (old && ["Payments", "Expenses", "Purchases"].includes(old.kind)) {
      fail("Financial records cannot be edited; contact administrator for correction")
    }

    record.ref = old?.ref || record.ref || referenceFor(record.kind)
    const clientFollowUpTaskId = await resolveProjectClient(tx, record, actor)
    await normalizeRelationships(tx, record)
    await validateRecord(tx, record)

    const values = {
      name: record.name,
      client: record.client,
      project: record.project,
      site: record.site,
      invoice: record.invoice,
      amount: record.amount,
      date: record.date,
      due_date: record.due_date,
      status: record.status,
      notes: record.notes,
      ref: record.ref,
    }

    if (old) {
      if (old.kind === "Invoices" && (
        old.name !== record.name ||
        old.client !== record.client ||
        old.project !== record.project ||
        old.site !== record.site ||
        old.invoice !== record.invoice ||
        old.amount !== record.amount ||
        old.date !== record.date ||
        old.status !== record.status ||
        old.notes !== record.notes ||
        old.ref !== record.ref
      )) {
        fail("Invoice details are locked; only the due date can be updated")
      }
      await tx.update(records).set(values).where(and(eq(records.workspace_id, WORKSPACE_ID), eq(records.id, old.id)))
      await writeAudit(tx, actor, old.id, "update")
      return { id: old.id, ...(clientFollowUpTaskId ? { followUpTaskId: clientFollowUpTaskId } : {}) }
    }

    const [created] = await tx.insert(records).values({
      workspace_id: WORKSPACE_ID,
      kind: record.kind,
      ...values,
    }).returning({ id: records.id })
    await writeAudit(tx, actor, created.id, "create")

    const followUpTaskId = clientFollowUpTaskId || (record.kind === "Clients"
      ? await createClientFollowUp(tx, created.id, record.name, actor)
      : null)
    return { id: created.id, ...(followUpTaskId ? { followUpTaskId } : {}) }
  })
}

export async function deleteRecord(id: number, actor: Actor) {
  return db.transaction(async (tx) => {
    const [record] = await tx
      .select({ id: records.id })
      .from(records)
      .where(and(eq(records.workspace_id, WORKSPACE_ID), eq(records.id, id)))
      .limit(1)
    if (!record) fail("Record not found", 404)

    const [linked] = await tx
      .select({ id: records.id })
      .from(records)
      .where(and(
        eq(records.workspace_id, WORKSPACE_ID),
        ne(records.id, id),
        or(eq(records.client, id), eq(records.project, id), eq(records.site, id), eq(records.invoice, id)),
      ))
      .limit(1)
    if (linked) fail("This record is linked to other records and cannot be deleted", 409)

    await writeAudit(tx, actor, id, "delete")
    await tx.delete(drawingImages).where(and(
      eq(drawingImages.workspace_id, WORKSPACE_ID),
      eq(drawingImages.record_id, id),
    ))
    await tx.delete(records).where(and(eq(records.workspace_id, WORKSPACE_ID), eq(records.id, id)))
    return { id }
  })
}
