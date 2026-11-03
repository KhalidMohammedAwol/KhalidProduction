"use client"

import { useEffect, useState } from "react"

type Variant = {
  file: string
  url: string
  width: number | null
  height: number | null
  ext: string
  bytes: number
}

type Group = {
  base: string
  preview: string
  variants: Variant[]
  routes: string[]
}

type ReplaceResult = {
  ok: boolean
  base: string
  kind: string
  replaced: string[]
}

type RebuildResult = {
  ok: boolean
  code: number | null
  output: string
}

export default function UpdateToolPage() {
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedBase, setSelectedBase] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [filePreview, setFilePreview] = useState<string | null>(null)

  const [replacing, setReplacing] = useState(false)
  const [replaceResult, setReplaceResult] = useState<ReplaceResult | null>(null)
  const [replaceError, setReplaceError] = useState<string | null>(null)

  const [rebuilding, setRebuilding] = useState(false)
  const [rebuildOutput, setRebuildOutput] = useState<RebuildResult | null>(null)

  useEffect(() => {
    fetch("/api/update-tool/images")
      .then((res) => {
        if (!res.ok) throw new Error(`List request failed: ${res.status}`)
        return res.json()
      })
      .then((data: { groups: Group[]; count: number }) => {
        setGroups(data.groups)
        setLoading(false)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load images")
        setLoading(false)
      })
  }, [])

  const selected = groups.find((group) => group.base === selectedBase) ?? null

  function onSelect(base: string) {
    setSelectedBase(base)
    setFile(null)
    setFilePreview(null)
    setReplaceResult(null)
    setReplaceError(null)
  }

  function onFileChange(next: File | null) {
    setFile(next)
    if (filePreview) URL.revokeObjectURL(filePreview)
    setFilePreview(next ? URL.createObjectURL(next) : null)
    setReplaceResult(null)
    setReplaceError(null)
  }

  async function onApply() {
    if (!selected || !file) return
    setReplacing(true)
    setReplaceError(null)
    setReplaceResult(null)

    const formData = new FormData()
    formData.append("base", selected.base)
    formData.append("file", file)

    try {
      const res = await fetch("/api/update-tool/replace", { method: "POST", body: formData })
      const data = await res.json()
      if (!res.ok) {
        setReplaceError(data.error ?? `Replace failed: ${res.status}`)
      } else {
        setReplaceResult(data)
      }
    } catch (err: unknown) {
      setReplaceError(err instanceof Error ? err.message : "Replace failed")
    } finally {
      setReplacing(false)
    }
  }

  async function onRebuild() {
    setRebuilding(true)
    setRebuildOutput(null)
    try {
      const res = await fetch("/api/update-tool/rebuild", { method: "POST" })
      const data = (await res.json()) as RebuildResult
      setRebuildOutput(data)
    } catch (err: unknown) {
      setRebuildOutput({ ok: false, code: null, output: err instanceof Error ? err.message : "Rebuild failed" })
    } finally {
      setRebuilding(false)
    }
  }

  if (loading) {
    return <main style={styles.main}><h1>Update Tool</h1><p>Loading images…</p></main>
  }

  if (error) {
    return <main style={styles.main}><h1>Update Tool</h1><p style={{ color: "#c00" }}>{error}</p></main>
  }

  return (
    <main style={styles.main}>
      <h1>Update Tool</h1>
      <p style={styles.sub}>
        {groups.length} image groups. Select one, upload a replacement photo, then Apply to overwrite its srcset variants.
      </p>

      <section style={styles.panel}>
        <h2>Replace image</h2>
        <div style={styles.replaceRow}>
          <div style={styles.upload}>
            <input
              type="file"
              accept="image/*"
              disabled={!selected}
              onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
            />
            {filePreview && (
              <img src={filePreview} alt="Replacement preview" style={styles.preview} />
            )}
          </div>

          <div style={styles.target}>
            {selected ? (
              <>
                <div><strong>Target:</strong> {selected.base}</div>
                <div style={styles.variants}>
                  {selected.variants.map((variant) => (
                    <span key={variant.file} style={styles.variantTag}>
                      {variant.ext} {variant.width}×{variant.height}
                    </span>
                  ))}
                </div>
                {selected.routes.length > 0 && (
                  <div style={styles.routes}>
                    Used on: {selected.routes.join(", ")}
                  </div>
                )}
              </>
            ) : (
              <p style={{ color: "#888" }}>Pick an image from the grid below.</p>
            )}
          </div>

          <button style={styles.button} disabled={!selected || !file || replacing} onClick={onApply}>
            {replacing ? "Applying…" : "Apply"}
          </button>
        </div>

        {replaceError && <p style={{ color: "#c00" }}>{replaceError}</p>}
        {replaceResult && (
          <p style={{ color: "#060" }}>
            Replaced {replaceResult.replaced.length} file{replaceResult.replaced.length === 1 ? "" : "s"} ({replaceResult.kind}):
            {replaceResult.replaced.map((path) => (
              <code key={path} style={{ display: "block", marginTop: 4 }}>{path}</code>
            ))}
          </p>
        )}
      </section>

      <section style={styles.panel}>
        <h2>Rebuild</h2>
        <p style={styles.note}>
          Stop the dev server first — <code>next build</code> and <code>next dev</code> cannot share <code>.next</code>.
        </p>
        <button style={styles.button} disabled={rebuilding} onClick={onRebuild}>
          {rebuilding ? "Building…" : "Rebuild"}
        </button>
        {rebuildOutput && (
          <pre style={styles.output}>{rebuildOutput.output}</pre>
        )}
      </section>

      <div style={styles.grid}>
        {groups.map((group) => {
          const isSelected = group.base === selectedBase
          return (
            <button
              key={group.base}
              style={{ ...styles.card, ...(isSelected ? styles.cardSelected : {}) }}
              onClick={() => onSelect(group.base)}
            >
              <img src={group.preview} alt={group.base} style={styles.thumb} />
              <div style={styles.cardMeta}>
                <div style={styles.cardBase}>{group.base}</div>
                <div style={styles.cardInfo}>
                  {group.variants.length} variant{group.variants.length === 1 ? "" : "s"}
                  {group.routes.length > 0 ? ` · ${group.routes.join(", ")}` : " · unused"}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </main>
  )
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "32px 24px 80px",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    color: "#111",
  },
  sub: { color: "#555" },
  panel: {
    border: "1px solid #ddd",
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    background: "#fafafa",
  },
  replaceRow: {
    display: "flex",
    gap: 20,
    alignItems: "flex-start",
    flexWrap: "wrap",
  },
  upload: { display: "flex", flexDirection: "column", gap: 12 },
  preview: {
    width: 180,
    height: 120,
    objectFit: "cover",
    border: "1px solid #ccc",
    borderRadius: 8,
    background: "#fff",
  },
  target: { flex: 1, minWidth: 260 },
  variants: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 },
  variantTag: {
    background: "#eee",
    border: "1px solid #ddd",
    borderRadius: 999,
    padding: "2px 8px",
    fontSize: 12,
    color: "#333",
  },
  routes: { marginTop: 8, fontSize: 13, color: "#555" },
  note: { color: "#777", fontSize: 13 },
  button: {
    background: "#111",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "10px 18px",
    fontSize: 14,
    cursor: "pointer",
  },
  output: {
    marginTop: 12,
    background: "#111",
    color: "#e6e6e6",
    padding: 12,
    borderRadius: 8,
    maxHeight: 300,
    overflow: "auto",
    whiteSpace: "pre-wrap",
    fontSize: 12,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: 12,
  },
  card: {
    textAlign: "left",
    border: "1px solid #ddd",
    borderRadius: 12,
    overflow: "hidden",
    background: "#fff",
    cursor: "pointer",
    padding: 0,
    fontFamily: "inherit",
  },
  cardSelected: { outline: "3px solid #111", borderColor: "#111" },
  thumb: {
    width: "100%",
    height: 150,
    objectFit: "cover",
    display: "block",
    background: "#f0f0f0",
  },
  cardMeta: { padding: 10 },
  cardBase: { fontSize: 13, fontWeight: 600, wordBreak: "break-all" },
  cardInfo: { fontSize: 12, color: "#666", marginTop: 4 },
}
