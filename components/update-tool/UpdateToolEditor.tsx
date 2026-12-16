"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MAX_VIDEO_CARDS } from "../../content/video-types";
import { CropPositionPicker } from "./CropPositionPicker";
import styles from "./update-tool.module.css";
import type {
  Catalog,
  CatalogField,
  CatalogImage,
  ChangeOperation,
  FieldKind,
  HistoryEntry,
} from "./types";

type Filter = "all" | "text" | "images" | "seo" | "videos";

interface Draft {
  value: string;
  mode: "override" | "shared";
}

const PAGE_GROUP_LABEL: Record<Catalog["pages"][number]["kind"], string> = {
  site: "Shared",
  page: "Pages",
  project: "Projects",
  post: "Gallery",
};

export function UpdateToolEditor() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[] | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [view, setView] = useState<"editor" | "history">("editor");
  const [dialogImage, setDialogImage] = useState<CatalogImage | null>(null);
  const [addSectionId, setAddSectionId] = useState<string | undefined>();
  const [addPage, setAddPage] = useState<Catalog["pages"][number] | null>(null);

  const loadCatalog = useCallback(async () => {
    const response = await fetch("/api/update-tool/catalog");
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(
        (data && typeof data.error === "string" ? data.error : `Catalog failed: ${response.status}`),
      );
    }
    const data = (await response.json()) as Catalog;
    setCatalog(data);
    setSelectedPageId((current) =>
      current && data.pages.some((page) => page.id === current)
        ? current
        : data.pages[0]?.id ?? null,
    );
    return data;
  }, []);

  useEffect(() => {
    loadCatalog()
      .then(() => setLoading(false))
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load catalog");
        setLoading(false);
      });
  }, [loadCatalog]);

  const selectedPage =
    catalog?.pages.find((page) => page.id === selectedPageId) ?? null;

  const filteredSections = useMemo(() => {
    if (!selectedPage) return [];
    const needle = query.trim().toLowerCase();
    return selectedPage.sections
      .map((section) => {
        const fields = section.fields.filter((field) => {
          const matchesFilter =
            filter === "all" ||
            (filter === "videos" &&
              selectedPage.id === "project.videos" &&
              field.path[0] === "videoCards") ||
            (filter === "text" && field.kind !== "seo" && field.kind !== "alt") ||
            (filter === "seo" && (field.kind === "seo" || field.kind === "alt"));
          const matchesQuery =
            !needle ||
            field.label.toLowerCase().includes(needle) ||
            field.value.toLowerCase().includes(needle) ||
            field.id.toLowerCase().includes(needle);
          return matchesFilter && matchesQuery;
        });
        return { ...section, fields };
      })
      .filter((section) => section.fields.length > 0);
  }, [selectedPage, filter, query]);

  const filteredImages = useMemo(() => {
    const all = catalog?.images ?? [];
    if (!selectedPage) return all;
    return all.filter((image) => image.route === selectedPage.route);
  }, [catalog, selectedPage]);

  const dirtyFields = useMemo(() => {
    if (!selectedPage) return [];
    const fields: { field: CatalogField; draft: Draft }[] = [];
    for (const section of selectedPage.sections) {
      for (const field of section.fields) {
        const draft = drafts[field.id];
        if (draft && draft.value !== field.value) fields.push({ field, draft });
      }
    }
    return fields;
  }, [selectedPage, drafts]);

  function updateDraft(field: CatalogField, value: string, mode: "override" | "shared") {
    setSavedNotice(null);
    setDrafts((current) => ({ ...current, [field.id]: { value, mode } }));
  }

  function discardDrafts() {
    setDrafts({});
    setSavedNotice(null);
  }

  async function reloadAfterMutation() {
    setDrafts({});
    await loadCatalog();
  }

  async function saveDrafts() {
    if (!catalog || dirtyFields.length === 0) return;
    setSaving(true);
    setError(null);
    setSavedNotice(null);

    const operations: ChangeOperation[] = dirtyFields.map(({ field, draft }) =>
      draft.mode === "shared"
        ? { op: "setSharedText", docId: field.docId, path: field.path, value: draft.value }
        : {
            op: "setTextOverride",
            docId: field.docId,
            path: field.path,
            kind: field.kind,
            value: draft.value,
          },
    );

    try {
      const response = await fetch("/api/update-tool/changes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision: catalog.revision, operations }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 409) {
          await reloadAfterMutation();
          throw new Error("Content changed in another tab; reloaded the latest version.");
        }
        throw new Error(
          data && typeof data.error === "string" ? data.error : `Save failed: ${response.status}`,
        );
      }
      await reloadAfterMutation();
      setSavedNotice("Saved locally; refresh preview to see the changes.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function resetOverride(field: CatalogField) {
    if (!catalog) return;
    setSaving(true);
    setError(null);
    setSavedNotice(null);
    try {
      const response = await fetch("/api/update-tool/changes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: catalog.revision,
          operations: [{ op: "resetTextOverride", docId: field.docId, path: field.path }],
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 409) {
          await reloadAfterMutation();
          throw new Error("Content changed in another tab; reloaded the latest version.");
        }
        throw new Error(
          data && typeof data.error === "string" ? data.error : `Reset failed: ${response.status}`,
        );
      }
      await reloadAfterMutation();
      setSavedNotice("Override removed; the shared source now applies.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setSaving(false);
    }
  }

  async function loadHistory() {
    setHistoryLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/update-tool/history");
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data && typeof data.error === "string" ? data.error : `History failed: ${response.status}`,
        );
      }
      setHistory(data.entries as HistoryEntry[]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "History failed");
    } finally {
      setHistoryLoading(false);
    }
  }

  function openHistory() {
    setView("history");
    void loadHistory();
  }

  async function restore(entry: HistoryEntry) {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/update-tool/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision: entry.revision }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          data && typeof data.error === "string" ? data.error : `Restore failed: ${response.status}`,
        );
      }
      await loadCatalog();
      await loadHistory();
      setView("editor");
      setSavedNotice(`Restored to ${entry.revision.slice(0, 8)}.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Restore failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className={styles.root}>
        <p className={styles.muted} style={{ padding: 32 }}>
          Loading content editor…
        </p>
      </main>
    );
  }

  if (!catalog) {
    return (
      <main className={styles.root}>
        <p className={styles.muted} style={{ padding: 32, color: "#b91c1c" }}>
          {error ?? "Could not load the content editor."}
        </p>
      </main>
    );
  }

  if (!catalog.enabled) {
    return (
      <main className={styles.root}>
        <p className={styles.muted} style={{ padding: 32 }}>
          The content editor is disabled in this environment.
        </p>
      </main>
    );
  }

  return (
    <div className={styles.root}>
      <aside className={styles.sidebar}>
        <p className={styles.sidebarTitle}>Content editor</p>
        {(["site", "page", "project", "post"] as const).map((kind) => {
          const pages = catalog.pages.filter((page) => page.kind === kind);
          if (pages.length === 0) return null;
          return (
            <div key={kind}>
              <p className={styles.pageGroup}>{PAGE_GROUP_LABEL[kind]}</p>
              {pages.map((page) => (
                <button
                  key={page.id}
                  type="button"
                  className={`${styles.pageButton} ${
                    view === "editor" && page.id === selectedPageId ? styles.pageButtonActive : ""
                  }`}
                  onClick={() => {
                    setView("editor");
                    setFilter("all");
                    setSelectedPageId(page.id);
                  }}
                >
                  {page.label}
                </button>
              ))}
            </div>
          );
        })}
        <div>
          <p className={styles.pageGroup}>Tooling</p>
          <button
            type="button"
            className={`${styles.pageButton} ${view === "history" ? styles.pageButtonActive : ""}`}
            onClick={openHistory}
          >
            History
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        {view === "history" ? (
          <HistoryView
            entries={history}
            loading={historyLoading}
            onRestore={restore}
            busy={saving}
          />
        ) : (
          <EditorView
            page={selectedPage}
            filter={filter}
            setFilter={setFilter}
            query={query}
            setQuery={setQuery}
            sections={filteredSections}
            images={filteredImages}
            mediaLibrary={catalog.mediaLibrary}
            drafts={drafts}
            dirtyCount={dirtyFields.length}
            saving={saving}
            onFieldChange={updateDraft}
            onDiscard={discardDrafts}
            onSave={saveDrafts}
            onReset={resetOverride}
            onOpenImage={setDialogImage}
            canAddImage={Boolean(selectedPage && ["project", "post"].includes(selectedPage.kind) && selectedPage.id !== "project.videos")}
            onAddImage={(sectionId) => {
              setAddSectionId(sectionId);
              setAddPage(selectedPage);
            }}
            onToggleVisibility={async (slug, visible) => {
              if (!catalog) return;
              const response = await fetch("/api/update-tool/changes", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ revision: catalog.revision, operations: [{ op: "setGalleryVisibility", slug, visible }] }),
              });
              const data = await response.json();
              if (!response.ok) throw new Error(data.error ?? "Could not update visibility");
              await reloadAfterMutation();
              setSavedNotice(visible ? "Gallery is visible to the public." : "Gallery is hidden from the public.");
            }}
            onCreateSection={async (title) => {
              if (!selectedPage) return;
              const response = await fetch("/api/update-tool/changes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  revision: catalog.revision,
                  operations: [{ op: "createGallerySection", docId: selectedPage.id, title }],
                }),
              });
              const data = await response.json();
              if (!response.ok) {
                if (response.status === 409) await loadCatalog();
                throw new Error(data.error ?? "Could not create section");
              }
              await loadCatalog();
              setFilter("images");
              setSavedNotice("Section created. Add photos below to show it on the page.");
            }}
            onCreateVideoCard={async (title, href, assetId) => {
              if (!catalog) return;
              setSaving(true);
              try {
                const response = await fetch("/api/update-tool/changes", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    revision: catalog.revision,
                    operations: [{ op: "createVideoCard", title, href, assetId }],
                  }),
                });
                const data = await response.json().catch(() => null);
                if (!response.ok) {
                  if (response.status === 409) await reloadAfterMutation();
                  throw new Error(
                    data && typeof data.error === "string"
                      ? data.error
                      : `Add video failed: ${response.status}`,
                  );
                }
                await reloadAfterMutation();
                setFilter("videos");
                setSavedNotice("Video card added.");
              } finally {
                setSaving(false);
              }
            }}
            onRemoveVideoCard={async (cardId) => {
              if (!catalog || saving) return;
              setSaving(true);
              setError(null);
              setSavedNotice(null);
              try {
                const response = await fetch("/api/update-tool/changes", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    revision: catalog.revision,
                    operations: [{ op: "removeVideoCard", cardId }],
                  }),
                });
                const data = await response.json().catch(() => null);
                if (!response.ok) {
                  if (response.status === 409) await reloadAfterMutation();
                  throw new Error(
                    data && typeof data.error === "string"
                      ? data.error
                      : `Remove video failed: ${response.status}`,
                  );
                }
                await reloadAfterMutation();
                setSavedNotice("Video card removed.");
              } catch (err) {
                setError(err instanceof Error ? err.message : "Could not remove video card");
              } finally {
                setSaving(false);
              }
            }}
            onRemoveSection={async (sectionId) => {
              if (!selectedPage || saving) return;
              setSaving(true);
              setError(null);
              setSavedNotice(null);
              try {
                const response = await fetch("/api/update-tool/changes", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    revision: catalog.revision,
                    operations: [{ op: "removeGallerySection", docId: selectedPage.id, sectionId }],
                  }),
                });
                const data = await response.json();
                if (!response.ok) {
                  if (response.status === 409) await reloadAfterMutation();
                  throw new Error(data.error ?? "Could not remove section");
                }
                await reloadAfterMutation();
                setSavedNotice("Section removed. Its uploaded photos remain in the media library.");
              } catch (err) {
                setError(err instanceof Error ? err.message : "Could not remove section");
              } finally {
                setSaving(false);
              }
            }}
            onRemoveImage={(image) => {
              void (async () => {
                setSaving(true);
                setError(null);
                try {
                  const response = await fetch("/api/update-tool/changes", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      revision: catalog.revision,
                      operations: [
                        { op: "removeGalleryOccurrence", occurrenceId: image.occurrenceId },
                      ],
                    }),
                  });
                  const data = await response.json().catch(() => null);
                  if (!response.ok) {
                    if (response.status === 409) {
                      await reloadAfterMutation();
                      throw new Error("Content changed in another tab; reloaded the latest version.");
                    }
                    throw new Error(
                      data && typeof data.error === "string"
                        ? data.error
                        : `Remove failed: ${response.status}`,
                    );
                  }
                  await reloadAfterMutation();
                  setSavedNotice("Removed this photo.");
                } catch (err: unknown) {
                  setError(err instanceof Error ? err.message : "Remove failed");
                } finally {
                  setSaving(false);
                }
              })();
            }}
          />
        )}
      </main>

      {error && <ErrorBanner message={error} onClose={() => setError(null)} />}
      {savedNotice && (
        <SuccessBanner message={savedNotice} onClose={() => setSavedNotice(null)} />
      )}
      {(dialogImage || addPage) && (
        <ImageDialog
          image={dialogImage}
          page={addPage}
          sectionId={addSectionId}
          library={catalog.mediaLibrary}
          onClose={() => {
            setDialogImage(null);
            setAddPage(null);
          }}
          onApplied={async () => {
            setDialogImage(null);
            setAddPage(null);
            await reloadAfterMutation();
            setSavedNotice("Saved locally; refresh preview to see the changes.");
          }}
          onError={setError}
        />
      )}
    </div>
  );
}

interface EditorViewProps {
  page: Catalog["pages"][number] | null;
  filter: Filter;
  setFilter: (filter: Filter) => void;
  query: string;
  setQuery: (query: string) => void;
  sections: { id: string; label: string; fields: CatalogField[] }[];
  images: CatalogImage[];
  mediaLibrary: Catalog["mediaLibrary"];
  drafts: Record<string, Draft>;
  dirtyCount: number;
  saving: boolean;
  onFieldChange: (field: CatalogField, value: string, mode: "override" | "shared") => void;
  onDiscard: () => void;
  onSave: () => void;
  onReset: (field: CatalogField) => void;
  onOpenImage: (image: CatalogImage) => void;
  canAddImage: boolean;
  onAddImage: (sectionId?: string) => void;
  onCreateSection: (title: string) => Promise<void>;
  onCreateVideoCard: (title: string, href: string, assetId: string) => Promise<void>;
  onRemoveVideoCard: (cardId: string) => Promise<void>;
  onToggleVisibility: (slug: string, visible: boolean) => Promise<void>;
  onRemoveSection: (sectionId: string) => Promise<void>;
  onRemoveImage: (image: CatalogImage) => void;
}

function EditorView({
  page,
  filter,
  setFilter,
  query,
  setQuery,
  sections,
  images,
  mediaLibrary,
  drafts,
  dirtyCount,
  saving,
  onFieldChange,
  onDiscard,
  onSave,
  onReset,
  onOpenImage,
  canAddImage,
  onAddImage,
  onCreateSection,
  onCreateVideoCard,
  onRemoveVideoCard,
  onToggleVisibility,
  onRemoveSection,
  onRemoveImage,
}: EditorViewProps) {
  return (
    <>
      <header className={styles.header}>
        <div>
          <h1 className={styles.heading}>{page?.label ?? "Content"}</h1>
          {page?.route && <p className={styles.route}>{page.route}</p>}
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryButton}
            disabled={dirtyCount === 0 || saving}
            onClick={onDiscard}
          >
            Discard
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            disabled={dirtyCount === 0 || saving}
            onClick={onSave}
          >
            {saving ? "Saving…" : `Save${dirtyCount > 0 ? ` (${dirtyCount})` : ""}`}
          </button>
        </div>
      </header>

      {(page?.kind === "post" || page?.kind === "project") && (
        <button type="button" className={styles.secondaryButton} disabled={saving}
          onClick={() => void onToggleVisibility(page.kind === "project" ? `project:${page.id.slice(8)}` : page.id.slice(5), page.visible === false)}>
          {page.visible === false ? "Show to public" : "Hide from public"}
        </button>
      )}

      {canAddImage && page && (
        <CreateSectionForm key={page.id} onCreate={onCreateSection} disabled={saving} />
      )}

      <div className={styles.toolbar}>
        <input
          className={styles.search}
          type="search"
          placeholder="Search labels, values and paths"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className={styles.filterGroup}>
          {(["all", "text", "seo", "images", "videos"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={`${styles.filter} ${filter === item ? styles.filterActive : ""}`}
              onClick={() => setFilter(item)}
            >
              {item === "all"
                ? "All"
                : item === "text"
                  ? "Text"
                  : item === "seo"
                    ? "SEO & accessibility"
                    : item === "images"
                      ? "Images"
                      : "Videos"}
            </button>
          ))}
        </div>
      </div>

      {page?.cover && (filter === "all" || filter === "images") && (
        <section className={styles.section} aria-label="Cover photo">
          <h2 className={styles.sectionTitle}>Cover photo</h2>
          <p className={styles.muted}>
            {page.kind === "project"
              ? page.id === "project.videos"
                ? "Used on Home and Work wherever Videos appears. The video player is managed separately."
                : "Used on Home and Work wherever this category appears, and in its project header. Gallery photos are edited separately."
              : "Used on the gallery card and at the top of this gallery page."}
          </p>
          <img className={styles.coverPreview} src={page.cover.src} alt={page.cover.alt || "Current cover photo"}
            style={{ objectPosition: page.cover.position ?? "center" }} />
          <button type="button" className={styles.primaryButton} disabled={saving} onClick={() => onOpenImage(page.cover!)}>
            Change cover photo
          </button>
        </section>
      )}

      {filter === "videos" && page?.id === "project.videos" ? (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            Video cards ({page.videoCards?.length ?? 0}/{MAX_VIDEO_CARDS})
          </h2>
          <p className={styles.muted}>
            {MAX_VIDEO_CARDS - (page.videoCards?.length ?? 0)} card
            {MAX_VIDEO_CARDS - (page.videoCards?.length ?? 0) === 1 ? "" : "s"} remaining.
          </p>
          {dirtyCount > 0 && (
            <p className={styles.muted}>
              Save or discard pending edits before adding or removing cards.
            </p>
          )}
          {page.videoCards?.map((card, index) => {
            const fields = sections.flatMap((section) => section.fields).filter(
              (field) =>
                field.path[0] === "videoCards" &&
                field.path[1] === String(index),
            );
            return (
              <div key={card.id} className={styles.section}>
                <h3 className={styles.sectionTitle}>
                  Video {index + 1}: {card.title}
                </h3>
                {fields.map((field) => (
                  <FieldRow
                    key={field.id}
                    field={field}
                    draft={drafts[field.id]}
                    onChange={onFieldChange}
                    onReset={onReset}
                  />
                ))}
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={saving || dirtyCount > 0}
                  onClick={() => void onRemoveVideoCard(card.id)}
                >
                  Remove video card
                </button>
              </div>
            );
          })}
          {(page.videoCards?.length ?? 0) < MAX_VIDEO_CARDS ? (
            <CreateVideoCardForm
              library={mediaLibrary}
              disabled={saving || dirtyCount > 0}
              onCreate={onCreateVideoCard}
            />
          ) : (
            <p className={styles.muted}>
              Maximum reached. Remove a card before adding another.
            </p>
          )}
        </section>
      ) : filter === "videos" ? (
        <section className={styles.section}>
          <p className={styles.muted}>
            Video editing is not configured. Bunny Stream assets are managed separately.
          </p>
        </section>
      ) : filter === "images" ? (
        <>
          {page?.id === "project.videos" && dirtyCount > 0 && (
            <p className={styles.muted}>
              Save or discard pending edits before changing a video cover.
            </p>
          )}
          <ImageGrid
            title={page?.id === "home" ? "Homepage images" : page?.id === "project.videos" ? "Video covers" : "Existing gallery"}
            busy={saving || (page?.id === "project.videos" && dirtyCount > 0)}
            images={images.filter((image) => !image.sectionId)}
            onOpenImage={onOpenImage}
            canAdd={canAddImage}
            onAdd={() => onAddImage()}
            onRemove={onRemoveImage}
          />
          {page?.gallerySections.map((section) => (
            <ImageGrid
              key={section.id}
              title={section.title}
              images={images.filter((image) => image.sectionId === section.id)}
              onOpenImage={onOpenImage}
              canAdd={canAddImage}
              onAdd={() => onAddImage(section.id)}
              onRemoveSection={() => { void onRemoveSection(section.id); }}
              busy={saving}
              onRemove={onRemoveImage}
            />
          ))}
        </>
      ) : (
        sections.map((section) => (
          <section key={section.id} className={styles.section}>
            <h2 className={styles.sectionTitle}>{section.label}</h2>
            {section.fields.map((field) => (
              <FieldRow
                key={field.id}
                field={field}
                draft={drafts[field.id]}
                onChange={onFieldChange}
                onReset={onReset}
              />
            ))}
          </section>
        ))
      )}

      {filter !== "images" && filter !== "videos" && sections.length === 0 && (
        <p className={styles.muted}>No fields match this filter or search.</p>
      )}
    </>
  );
}

interface FieldRowProps {
  field: CatalogField;
  draft?: Draft;
  onChange: (field: CatalogField, value: string, mode: "override" | "shared") => void;
  onReset: (field: CatalogField) => void;
}

function FieldRow({ field, draft, onChange, onReset }: FieldRowProps) {
  const value = draft?.value ?? field.value;
  const dirty = draft != null && draft.value !== field.value;
  const mode = draft?.mode ?? "override";

  return (
    <div className={styles.fieldRow}>
      <div className={styles.fieldHead}>
        <div>
          <span className={styles.fieldLabel}>{field.label}</span>{" "}
          <span className={styles.fieldPath}>· {field.id}</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {field.overridden && <span className={styles.badge}>overridden</span>}
          {dirty && <span className={styles.badge}>unsaved</span>}
        </div>
      </div>

      {field.kind === "multiline" ? (
        <textarea
          className={styles.textarea}
          value={value}
          onChange={(event) => onChange(field, event.target.value, mode)}
        />
      ) : (
        <input
          className={styles.input}
          value={value}
          onChange={(event) => onChange(field, event.target.value, mode)}
        />
      )}

      <div className={styles.fieldControls}>
        <select
          className={styles.modeSelect}
          value={mode}
          onChange={(event) =>
            onChange(field, value, event.target.value as "override" | "shared")
          }
        >
          <option value="override">Edit this placement</option>
          <option value="shared">Edit shared source</option>
        </select>
        <span className={styles.fieldPath}>
          {mode === "shared"
            ? field.overridden
              ? "This field has an override; the shared edit stays hidden until you reset it."
              : "Writes the canonical content field."
            : "Stores an override for this placement only."}
        </span>
        {field.overridden && (
          <button type="button" className={styles.tinyButton} onClick={() => onReset(field)}>
            Reset override
          </button>
        )}
      </div>
    </div>
  );
}

function CreateSectionForm({ onCreate, disabled }: {
  onCreate: (title: string) => Promise<void>;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return (
    <div className={styles.toolbar}>
      <button type="button" className={styles.secondaryButton} disabled={disabled} onClick={() => setOpen(true)}>
        Add photoshoot section
      </button>
    </div>
  );

  return (
    <form className={styles.section} onSubmit={async (event) => {
      event.preventDefault();
      setBusy(true);
      setError(null);
      try {
        await onCreate(title.trim());
        setTitle("");
        setOpen(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not create section");
      } finally {
        setBusy(false);
      }
    }}>
      <label className={styles.fieldLabel} htmlFor="photoshoot-name">Photoshoot name</label>
      <p className={styles.muted}>This name is only shown in the update tool.</p>
      <p className={styles.muted}>Create a section, then upload five or more photos. Each group of five repeats the gallery layout with photo 4 sticky on the right.</p>
      <input id="photoshoot-name" className={styles.input} value={title} maxLength={120} required autoFocus
        placeholder="For example, Sarah & Ahmed’s wedding" disabled={busy}
        onChange={(event) => setTitle(event.target.value)} />
      {error && <p className={styles.noticeError} role="alert">{error}</p>}
      <div className={styles.fieldControls}>
        <button type="submit" className={styles.primaryButton} disabled={busy || disabled || !title.trim()}>
          {busy ? "Creating…" : "Create section"}
        </button>
        <button type="button" className={styles.secondaryButton} disabled={busy} onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}

function CreateVideoCardForm({
  library,
  onCreate,
  disabled,
}: {
  library: Catalog["mediaLibrary"];
  onCreate: (title: string, href: string, assetId: string) => Promise<void>;
  disabled: boolean;
}) {
  const [title, setTitle] = useState("");
  const [href, setHref] = useState("");
  const [assetId, setAssetId] = useState(library[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className={styles.section}
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        try {
          await onCreate(title.trim(), href.trim(), assetId);
          setTitle("");
          setHref("");
        } catch (err) {
          setError(err instanceof Error ? err.message : "Could not add video card");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h3 className={styles.sectionTitle}>Add video card</h3>
      <label className={styles.fieldLabel} htmlFor="new-video-title">Title</label>
      <input
        id="new-video-title"
        className={styles.input}
        value={title}
        maxLength={120}
        required
        onChange={(event) => setTitle(event.target.value)}
      />
      <label className={styles.fieldLabel} htmlFor="new-video-link">YouTube or Vimeo URL</label>
      <input
        id="new-video-link"
        className={styles.input}
        type="url"
        value={href}
        maxLength={2048}
        placeholder="https://youtu.be/… or https://vimeo.com/…"
        onChange={(event) => setHref(event.target.value)}
      />
      <label className={styles.fieldLabel} htmlFor="new-video-cover">Cover image</label>
      <select
        id="new-video-cover"
        className={styles.input}
        value={assetId}
        required
        disabled={busy || disabled || library.length === 0}
        onChange={(event) => setAssetId(event.target.value)}
      >
        {library.map((asset, index) => (
          <option key={asset.id} value={asset.id}>
            Image {index + 1} · {asset.src.split("/").pop()}
          </option>
        ))}
      </select>
      {library.length === 0 && (
        <p className={styles.muted}>Add an image to the media library before creating a video card.</p>
      )}
      {error && <p className={styles.noticeError} role="alert">{error}</p>}
      <button
        type="submit"
        className={styles.primaryButton}
        disabled={busy || disabled || library.length === 0 || !title.trim() || !assetId}
      >
        {busy ? "Adding…" : "Add video card"}
      </button>
    </form>
  );
}

function ImageGrid({
  title,
  images,
  onOpenImage,
  canAdd,
  onAdd,
  onRemove,
  onRemoveSection,
  busy = false,
}: {
  title: string;
  images: CatalogImage[];
  onOpenImage: (image: CatalogImage) => void;
  canAdd: boolean;
  onAdd: () => void;
  onRemove: (image: CatalogImage) => void;
  onRemoveSection?: () => void;
  busy?: boolean;
}) {
  return (
    <section className={styles.section} aria-label={title}>
      <div className={styles.fieldHead}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        {onRemoveSection && (
          <button type="button" className={styles.secondaryButton} onClick={onRemoveSection} disabled={busy}>
            Remove section
          </button>
        )}
      </div>
      {canAdd && (
        <button type="button" className={styles.primaryButton} onClick={onAdd} disabled={busy}>
          Add photos
        </button>
      )}
      {canAdd && (
        <p className={styles.muted}>Every five photos: full width → left top → left bottom → sticky right → full width.</p>
      )}
      {images.length === 0 ? (
        <p className={styles.muted}>No gallery images are indexed for this page yet.</p>
      ) : (
        <div className={styles.imageGrid}>
          {images.map((image, index) => (
            <article key={image.occurrenceId} className={styles.imageCard}>
              <img className={styles.thumb} src={image.src} alt={image.alt || image.label} />
              <div className={styles.imageMeta}>
                <h3 className={styles.imageTitle}>{image.label}</h3>
                {image.removable === false ? (
                  <p className={styles.imageAlt}>{image.section} · {image.slotId}</p>
                ) : (
                  <p className={styles.imageAlt}>
                    Group {Math.floor(index / 5) + 1} · {["Full width", "Left top", "Left bottom", "Sticky right", "Full width"][index % 5]}
                  </p>
                )}
                <p className={styles.imageAlt}>{image.alt || "No alt text"}</p>
                <p className={styles.imageRoute}>
                  {image.route || "unused"} · {image.slotId}
                </p>
                <button
                  type="button"
                  className={styles.primaryButton}
                  style={{ width: "100%" }}
                  disabled={busy}
                  onClick={() => onOpenImage(image)}
                >
                  {image.section === "Video covers" ? "Set video cover" : "Replace this placement"}
                </button>
                {image.removable !== false && (
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    style={{ width: "100%", marginTop: 8 }}
                    disabled={busy}
                    onClick={() => onRemove(image)}
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

interface ImageDialogProps {
  image: CatalogImage | null;
  page: Catalog["pages"][number] | null;
  sectionId?: string;
  library: Catalog["mediaLibrary"];
  onClose: () => void;
  onApplied: () => Promise<void>;
  onError: (message: string) => void;
}

function ImageDialog({
  image,
  page,
  sectionId,
  library,
  onClose,
  onApplied,
  onError,
}: ImageDialogProps) {
  const isAdd = page != null;
  const isCover = Boolean(image?.coverDocId);
  const isVideoCover = image?.section === "Video covers";
  const [files, setFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState("");
  const stagedAssets = useRef(new Map<File, string>());
  const [preview, setPreview] = useState<string | null>(null);
  const [assetId, setAssetId] = useState<string | null>(null);
  const [position, setPosition] = useState(image?.position || "50% 50%");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const dialogTitle = isAdd
    ? `Add photos to ${page!.gallerySections.find((section) => section.id === sectionId)?.title ?? page!.label}`
    : isCover
      ? "Change cover photo"
      : isVideoCover
        ? `Set ${image?.label ?? "video cover"}`
        : `Replace ${image?.label ?? ""}`;
  const dialogSubtitle = isAdd
    ? page!.route
    : `${image?.route || "unused"} · ${image?.slotId}`;

  const selectedSrc = useMemo(() => {
    if (preview) return preview;
    if (!assetId) return null;
    return library.find((asset) => asset.id === assetId)?.src ?? null;
  }, [assetId, library, preview]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function chooseFiles(next: File[]) {
    if (preview) URL.revokeObjectURL(preview);
    setFiles(next);
    stagedAssets.current.clear();
    setAssetId(null);
    setPosition("50% 50%");
    setPreview(next.length === 1 ? URL.createObjectURL(next[0]) : null);
  }

  async function apply() {
    setBusy(true);
    onError("");
    try {
      const targetAssetIds: string[] = [];
      for (const [index, file] of files.entries()) {
        setUploadProgress(`Uploading ${index + 1} of ${files.length}…`);
        let uploadedId = stagedAssets.current.get(file);
        if (!uploadedId) {
          const formData = new FormData();
          formData.append("file", file);
          const uploadResponse = await fetch("/api/update-tool/uploads", {
            method: "POST",
            body: formData,
          });
          const uploadData = await uploadResponse.json().catch(() => null);
          if (!uploadResponse.ok) {
            throw new Error(
              uploadData && typeof uploadData.error === "string"
                ? `${file.name}: ${uploadData.error}`
                : `Upload failed: ${uploadResponse.status}`,
            );
          }
          uploadedId = uploadData.asset.id as string;
          stagedAssets.current.set(file, uploadedId);
        }
        targetAssetIds.push(uploadedId);
      }
      if (files.length === 0 && assetId) targetAssetIds.push(assetId);
      if (targetAssetIds.length === 0) throw new Error("Choose photos to add.");
      setUploadProgress(isAdd ? "Adding photos…" : "Applying…");

      // Uploading stages a new asset, which changes the content revision.
      // Fetch the latest revision right before committing so the assignment
      // is not rejected as stale.
      const catalogResponse = await fetch("/api/update-tool/catalog");
      if (!catalogResponse.ok) {
        throw new Error(`Could not refresh content: ${catalogResponse.status}`);
      }
      const latestCatalog = (await catalogResponse.json()) as { revision?: string };
      if (!latestCatalog.revision) {
        throw new Error("Could not read the current content revision.");
      }

      const operations: ChangeOperation[] = isAdd
        ? targetAssetIds.map((targetAssetId) => ({
            op: "createGalleryOccurrence",
            docId: page!.id,
            sectionId,
            assetId: targetAssetId,
            position,
          }))
        : image?.coverDocId
          ? [{ op: "setCoverAsset", docId: image.coverDocId, assetId: targetAssetIds[0], position }]
        : image?.imagePath
          ? [{ op: "setImageAsset", docId: "home", path: image.imagePath, assetId: targetAssetIds[0] }]
        : image
          ? [{ op: "assignAssetToOccurrence", occurrenceId: image.occurrenceId, assetId: targetAssetIds[0], position }]
          : [];

      const response = await fetch("/api/update-tool/changes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: latestCatalog.revision,
          operations,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          data && typeof data.error === "string" ? data.error : `Apply failed: ${response.status}`,
        );
      }
      await onApplied();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Apply failed");
      setBusy(false);
    }
  }

  return (
    <div className={styles.dialogBackdrop} role="dialog" aria-modal="true" aria-label={dialogTitle}>
      <div className={styles.dialog}>
        <h2 className={styles.dialogTitle}>{dialogTitle}</h2>
        <p className={styles.muted} style={{ margin: "0 0 16px" }}>
          {dialogSubtitle}
        </p>

        <label className={styles.dialogLabel} htmlFor="replace-upload">
          {isAdd ? "Upload photos" : "Upload a new image"}
        </label>
        <input
          ref={inputRef}
          id="replace-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={isAdd}
          disabled={busy}
          onChange={(event) => chooseFiles(Array.from(event.target.files ?? []))}
        />
        {isAdd && (
          <p className={styles.muted}>
            Select five or more photos together. Each group of five uses the same layout:
            full width, two on the left, one sticky on the right, then full width.
            Photos are added in the order shown below.
          </p>
        )}
        {files.length > 1 && (
          <ol className={styles.uploadOrder} aria-label="Photo upload order">
            {files.map((file, index) => <li key={`${file.name}-${index}`}>{file.name}</li>)}
          </ol>
        )}
        {preview && <img className={styles.preview} src={preview} alt="Upload preview" />}

        {selectedSrc && (
          <CropPositionPicker
            src={selectedSrc}
            value={position}
            onChange={setPosition}
          />
        )}

        <p className={styles.dialogLabel}>Or choose an existing library asset</p>
        <div className={styles.libraryGrid}>
          {library.map((asset) => (
            <button
              key={asset.id}
              type="button"
              className={`${styles.libraryAsset} ${
                asset.id === assetId ? styles.libraryAssetSelected : ""
              }`}
              disabled={busy}
              onClick={() => {
                if (preview) URL.revokeObjectURL(preview);
                setFiles([]);
                stagedAssets.current.clear();
                setPreview(null);
                setAssetId(asset.id);
                setPosition("50% 50%");
              }}
            >
              <img className={styles.libraryThumb} src={asset.src} alt={asset.id} />
            </button>
          ))}
        </div>

        <div className={styles.actions} style={{ marginTop: 20 }}>
          <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={apply}
            disabled={busy || (files.length === 0 && !assetId)}
          >
            {busy ? uploadProgress || "Applying…" : isAdd ? `Add ${files.length > 1 ? `${files.length} photos` : "photo"}` : isCover ? "Save cover photo" : "Replace this placement"}
          </button>
        </div>
      </div>
    </div>
  );
}

function HistoryView({
  entries,
  loading,
  onRestore,
  busy,
}: {
  entries: HistoryEntry[] | null;
  loading: boolean;
  onRestore: (entry: HistoryEntry) => void;
  busy: boolean;
}) {
  return (
    <section className={styles.section}>
      <h1 className={styles.heading} style={{ marginBottom: 18 }}>
        History
      </h1>
      {loading && entries === null ? (
        <p className={styles.muted}>Loading history…</p>
      ) : !entries || entries.length === 0 ? (
        <p className={styles.muted}>No saved revisions yet.</p>
      ) : (
        entries.map((entry) => (
          <div key={entry.id} className={styles.historyRow}>
            <div>
              <p className={styles.historySummary}>{entry.summary}</p>
              <p className={styles.historyMeta}>
                {entry.time} · {entry.revision.slice(0, 12)}
              </p>
            </div>
            <button
              type="button"
              className={styles.secondaryButton}
              disabled={busy}
              onClick={() => onRestore(entry)}
            >
              Restore
            </button>
          </div>
        ))
      )}
    </section>
  );
}

function ErrorBanner({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 60,
        display: "flex",
        gap: 12,
        alignItems: "center",
        background: "#7f1d1d",
        color: "#fff",
        padding: "12px 16px",
        borderRadius: 10,
        maxWidth: "min(640px, 90vw)",
      }}
    >
      <span>{message}</span>
      <button
        type="button"
        style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}
        onClick={onClose}
      >
        ×
      </button>
    </div>
  );
}

function SuccessBanner({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 60,
        display: "flex",
        gap: 12,
        alignItems: "center",
        background: "#14532d",
        color: "#fff",
        padding: "12px 16px",
        borderRadius: 10,
        maxWidth: "min(640px, 90vw)",
      }}
    >
      <span>{message}</span>
      <button
        type="button"
        style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}
        onClick={onClose}
      >
        ×
      </button>
    </div>
  );
}

export type { FieldKind };
