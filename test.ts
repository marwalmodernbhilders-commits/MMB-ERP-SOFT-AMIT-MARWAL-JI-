import { test } from "node:test"
import assert from "node:assert/strict"
import { isIsoDate, safeImageName, validImageSignature } from "./lib/validation"

test("calendar date validation rejects impossible dates", () => {
  assert.equal(isIsoDate("2026-12-01"), true)
  assert.equal(isIsoDate("2026-02-31"), false)
  assert.equal(isIsoDate("2026/12/01"), false)
})

test("drawing uploads require matching file signatures", () => {
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  assert.equal(validImageSignature("image/png", png), true)
  assert.equal(validImageSignature("image/jpeg", png), false)
  assert.equal(validImageSignature("image/png", Buffer.from("not-image")), false)
})

test("drawing filenames cannot include paths or control characters", () => {
  assert.equal(safeImageName(encodeURIComponent("../plans\\site.png")), ".._plans_site.png")
  assert.equal(safeImageName(""), "drawing-reference")
  assert.throws(() => safeImageName("%E0%A4%A"))
})
