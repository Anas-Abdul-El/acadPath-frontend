import { describe, expect, it } from "vitest"

import { DOCUMENT_UPLOAD_CONFIG } from "@/lib/files/upload-config"
import { validateFiles } from "@/lib/files/validate-files"

const file = (name: string, { type = "application/pdf", size = 10 } = {}) =>
  new File(["x".repeat(size)], name, { type, lastModified: 1 })

const config = { ...DOCUMENT_UPLOAD_CONFIG, maxFiles: 2, maxFileSize: 100, maxTotalSize: 150 }

const check = (incoming: File[], existing: File[] = []) => {
  const { accepted, rejected } = validateFiles(incoming, existing, config)
  return { accepted: accepted.map(({ file, kind }) => [file.name, kind]), reasons: rejected.map((r) => r.reason) }
}

describe("validateFiles", () => {
  it("accepts PDFs and images, using the extension when the browser gives no type", () => {
    expect(check([file("a.pdf"), file("b.JPG", { type: "" })]).accepted).toEqual([
      ["a.pdf", "pdf"],
      ["b.JPG", "image"],
    ])
  })

  it("rejects unsupported, empty and oversized files", () => {
    const { accepted, reasons } = check([
      file("a.pdf", { type: "text/plain" }),
      file("b.pdf", { size: 0 }),
      file("c.pdf", { size: 101 }),
    ])
    expect(accepted).toEqual([])
    expect(reasons).toEqual([
      expect.stringContaining("Unsupported file type"),
      "The file is empty.",
      expect.stringContaining("Larger than"),
    ])
  })

  it("counts the files already added toward every limit", () => {
    const existing = [file("a.pdf", { size: 90 })]
    expect(check([file("a.pdf", { size: 90 })], existing).reasons).toEqual(["Already added."])
    expect(check([file("b.pdf", { size: 61 })], existing).reasons).toEqual([expect.stringContaining("total limit")])
    expect(check([file("b.pdf"), file("c.pdf")], existing)).toEqual({
      accepted: [["b.pdf", "pdf"]],
      reasons: ["You can add up to 2 files."],
    })
  })
})
