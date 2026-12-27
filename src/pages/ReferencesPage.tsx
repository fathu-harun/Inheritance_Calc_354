import { useMemo, useState, type DragEvent, type FormEvent } from "react";
import { references, type FaraidReference } from "../data/references";

const referenceTableStorageKey = "faraid-reference-table";
const addedReferencesStorageKey = "faraid-added-references";

interface SavedReferencesState {
  items: FaraidReference[];
  error: string | null;
}

function isFaraidReference(value: unknown): value is FaraidReference {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const reference = value as Record<string, unknown>;
  return [
    reference.dalilNo,
    reference.keteranganHukum,
    reference.hukum,
    reference.source,
    reference.sourceUrl,
    reference.pageLine,
  ].every((field) => typeof field === "string");
}

function readAddedReferences(): SavedReferencesState {
  try {
    const savedTable = window.localStorage.getItem(referenceTableStorageKey);
    if (savedTable !== null) {
      const parsed: unknown = JSON.parse(savedTable);
      if (!Array.isArray(parsed) || !parsed.every(isFaraidReference)) {
        return {
          items: references,
          error: "Saved reference rows could not be read because their format is invalid.",
        };
      }

      return {
        items: parsed.map(normalizeSavedReference),
        error: null,
      };
    }

    const savedAdditions = window.localStorage.getItem(
      addedReferencesStorageKey,
    );
    if (savedAdditions === null) {
      return { items: references, error: null };
    }

    const parsed: unknown = JSON.parse(savedAdditions);
    if (!Array.isArray(parsed) || !parsed.every(isFaraidReference)) {
      return {
        items: references,
        error: "Saved dalil entries could not be read because their format is invalid.",
      };
    }

    const existingNumbers = new Set(
      references.map((reference) => reference.dalilNo.toLocaleLowerCase()),
    );
    const additions = parsed
      .filter(
        (reference) =>
          !existingNumbers.has(reference.dalilNo.toLocaleLowerCase()),
      )
      .map(normalizeSavedReference);
    return { items: [...references, ...additions], error: null };
  } catch {
    return {
      items: references,
      error: "Saved reference rows could not be loaded from this browser.",
    };
  }
}

function normalizeHttpUrl(value: string): string | null {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return "";
  }

  try {
    const parsedUrl = new URL(trimmedValue);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:"
      ? parsedUrl.href
      : null;
  } catch {
    return null;
  }
}

function normalizeSavedReference(
  reference: FaraidReference,
): FaraidReference {
  if (reference.sourceUrl) {
    return {
      ...reference,
      sourceUrl: normalizeHttpUrl(reference.sourceUrl) ?? "",
    };
  }

  const sourceValue = reference.source.trim();
  if (!/^https?:\/\//i.test(sourceValue)) {
    return reference;
  }

  const sourceSeparator = sourceValue.indexOf(", ");
  const url = sourceSeparator === -1
    ? sourceValue
    : sourceValue.slice(0, sourceSeparator).trim();
  const sourceUrl = normalizeHttpUrl(url);
  if (!sourceUrl) {
    return reference;
  }

  return {
    ...reference,
    source:
      sourceSeparator === -1
        ? url
        : sourceValue.slice(sourceSeparator + 2).trim(),
    sourceUrl,
  };
}

function escapeCsvField(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function ReferencesPage() {
  const [query, setQuery] = useState("");
  const [savedReferences, setSavedReferences] =
    useState<SavedReferencesState>(readAddedReferences);
  const [formError, setFormError] = useState<string | null>(null);
  const [editingDalilNo, setEditingDalilNo] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<FaraidReference | null>(null);
  const [draggedDalilNo, setDraggedDalilNo] = useState<string | null>(null);
  const [dropTargetDalilNo, setDropTargetDalilNo] = useState<string | null>(
    null,
  );
  const [exportError, setExportError] = useState<string | null>(null);
  const allReferences = savedReferences.items;
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredReferences = useMemo(
    () =>
      allReferences.filter((reference) => {
        const searchableText = [
          reference.dalilNo,
          reference.keteranganHukum,
          reference.hukum,
          reference.source,
          reference.sourceUrl,
          reference.pageLine,
        ]
          .join(" ")
          .toLocaleLowerCase();

        return searchableText.includes(normalizedQuery);
      }),
    [allReferences, normalizedQuery],
  );

  function saveReferenceTable(items: FaraidReference[]): boolean {
    try {
      window.localStorage.setItem(
        referenceTableStorageKey,
        JSON.stringify(items),
      );
    } catch {
      setSavedReferences((current) => ({
        ...current,
        error: "Reference changes could not be saved in this browser.",
      }));
      return false;
    }

    setSavedReferences({ items, error: null });
    return true;
  }

  function startEditing(reference: FaraidReference) {
    setEditingDalilNo(reference.dalilNo);
    setEditDraft({ ...reference });
    setFormError(null);
  }

  function updateEditDraft(field: keyof FaraidReference, value: string) {
    setEditDraft((current) =>
      current ? { ...current, [field]: value } : current,
    );
  }

  function cancelEditing() {
    setEditingDalilNo(null);
    setEditDraft(null);
    setFormError(null);
  }

  function saveEditedReference() {
    if (!editDraft || editingDalilNo === null) {
      return;
    }

    const dalilNo = editDraft.dalilNo.trim();
    if (!dalilNo) {
      setFormError("Dalil no. is required.");
      return;
    }
    if (
      allReferences.some(
        (reference) =>
          reference.dalilNo.toLocaleLowerCase() === dalilNo.toLocaleLowerCase() &&
          reference.dalilNo !== editingDalilNo,
      )
    ) {
      setFormError("A dalil with this number already exists.");
      return;
    }

    const sourceUrl = normalizeHttpUrl(editDraft.sourceUrl);
    if (sourceUrl === null) {
      setFormError("Enter a valid HTTP or HTTPS URL for the source link.");
      return;
    }

    const updatedReference = {
      ...editDraft,
      dalilNo,
      keteranganHukum: editDraft.keteranganHukum.trim(),
      hukum: editDraft.hukum.trim(),
      source: editDraft.source.trim(),
      sourceUrl,
      pageLine: editDraft.pageLine.trim(),
    };
    const nextReferences = allReferences.map((reference) =>
      reference.dalilNo === editingDalilNo ? updatedReference : reference,
    );

    if (saveReferenceTable(nextReferences)) {
      setEditingDalilNo(null);
      setEditDraft(null);
      setFormError(null);
    }
  }

  function handleDragStart(
    event: DragEvent<HTMLButtonElement>,
    dalilNo: string,
  ) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", dalilNo);
    setDraggedDalilNo(dalilNo);
  }

  function handleDrop(
    event: DragEvent<HTMLTableRowElement>,
    targetDalilNo: string,
  ) {
    event.preventDefault();
    const sourceDalilNo =
      event.dataTransfer.getData("text/plain") || draggedDalilNo;
    setDropTargetDalilNo(null);
    setDraggedDalilNo(null);

    if (
      normalizedQuery ||
      editingDalilNo !== null ||
      !sourceDalilNo ||
      sourceDalilNo === targetDalilNo
    ) {
      return;
    }

    const fromIndex = allReferences.findIndex(
      (reference) => reference.dalilNo === sourceDalilNo,
    );
    const toIndex = allReferences.findIndex(
      (reference) => reference.dalilNo === targetDalilNo,
    );
    if (fromIndex === -1 || toIndex === -1) {
      return;
    }

    const nextReferences = [...allReferences];
    const [movedReference] = nextReferences.splice(fromIndex, 1);
    const targetBounds = event.currentTarget.getBoundingClientRect();
    const droppedAfterTarget =
      event.clientY > targetBounds.top + targetBounds.height / 2;
    const adjustedTargetIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
    const insertIndex = adjustedTargetIndex + (droppedAfterTarget ? 1 : 0);
    nextReferences.splice(insertIndex, 0, movedReference);
    saveReferenceTable(nextReferences);
  }

  function handleDragOver(
    event: DragEvent<HTMLTableRowElement>,
    dalilNo: string,
  ) {
    if (normalizedQuery || editingDalilNo !== null || !draggedDalilNo) {
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDropTargetDalilNo(dalilNo);
  }

  function handleExportReferences() {
    const csvRows = allReferences.map((reference) => {
      const source = reference.sourceUrl
        ? reference.source && reference.source !== reference.sourceUrl
          ? `${reference.sourceUrl}, ${reference.source}`
          : reference.sourceUrl
        : reference.source;

      return [
        reference.dalilNo,
        reference.keteranganHukum,
        reference.hukum,
        source,
        reference.pageLine,
      ];
    });
    const csvContent = `\uFEFFDalil no.,"Keterangan Hukum",Hukum,Source,"Page, Line"\r\n${csvRows
      .map((row) => row.map(escapeCsvField).join(","))
      .join("\r\n")}\r\n`;

    let downloadUrl: string | null = null;
    let downloadLink: HTMLAnchorElement | null = null;
    try {
      const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8",
      });
      downloadUrl = URL.createObjectURL(blob);
      downloadLink = document.createElement("a");
      downloadLink.href = downloadUrl;
      downloadLink.download = "references.csv";
      document.body.append(downloadLink);
      downloadLink.click();
      setExportError(null);
    } catch {
      setExportError(
        "The CSV export could not be started. Check your browser download settings.",
      );
    } finally {
      downloadLink?.remove();
      if (downloadUrl) {
        const exportedUrl = downloadUrl;
        window.setTimeout(() => URL.revokeObjectURL(exportedUrl), 0);
      }
    }
  }

  function handleAddReference(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const dalilNo = String(formData.get("dalilNo") ?? "").trim();
    const keteranganHukum = String(
      formData.get("keteranganHukum") ?? "",
    ).trim();
    const hukum = String(formData.get("hukum") ?? "").trim();
    const source = String(formData.get("source") ?? "").trim();
    const sourceUrl = normalizeHttpUrl(
      String(formData.get("sourceUrl") ?? ""),
    );
    const pageLine = String(formData.get("pageLine") ?? "").trim();

    if (!dalilNo) {
      setFormError("Dalil no. is required.");
      return;
    }
    if (
      allReferences.some(
        (reference) =>
          reference.dalilNo.toLocaleLowerCase() === dalilNo.toLocaleLowerCase(),
      )
    ) {
      setFormError("A dalil with this number already exists.");
      return;
    }
    if (sourceUrl === null) {
      setFormError("Enter a valid HTTP or HTTPS URL for the source link.");
      return;
    }

    const newReference: FaraidReference = {
      dalilNo,
      keteranganHukum,
      hukum,
      source,
      sourceUrl,
      pageLine,
    };
    if (saveReferenceTable([...allReferences, newReference])) {
      setFormError(null);
      setQuery("");
      form.reset();
    }
  }

  return (
    <main className="page-content">
      <header className="page-header">
        <span className="eyebrow">SOURCE GUIDE</span>
        <h1>Inheritance references</h1>
        <p>
          Browse the Ayat, hukum, sources, and page details recorded in the
          reference list.
        </p>
      </header>
      <section className="panel reference-panel" aria-labelledby="reference-list-title">
        <div className="reference-controls">
          <label className="search-field" htmlFor="reference-search">
            <span className="visually-hidden">Search references</span>
            <span aria-hidden="true" className="search-icon">⌕</span>
            <input
              id="reference-search"
              type="search"
              placeholder="Search references"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
            />
          </label>
          <button
            className="reference-export-button"
            type="button"
            onClick={handleExportReferences}
          >
            Export CSV
          </button>
        </div>
        {exportError && (
          <p className="reference-form-error" role="alert">
            {exportError}
          </p>
        )}
        <h2 id="reference-list-title" className="visually-hidden">
          Reference table
        </h2>
        <div className="table-scroll reference-table-scroll">
          <table className="reference-table">
            <caption className="visually-hidden">
              Inheritance references
            </caption>
            <thead>
              <tr>
                <th scope="col" className="reference-reorder-column">
                  Reorder
                </th>
                <th scope="col">Dalil no.</th>
                <th scope="col">Keterangan Hukum</th>
                <th scope="col">Hukum</th>
                <th scope="col">Source</th>
                <th scope="col">Page, Line</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReferences.map((reference) => {
                const isEditing = editingDalilNo === reference.dalilNo;
                const isDragging = draggedDalilNo === reference.dalilNo;
                const isDropTarget = dropTargetDalilNo === reference.dalilNo;
                const canReorder =
                  normalizedQuery === "" && editingDalilNo === null;

                return (
                  <tr
                    key={reference.dalilNo}
                    className={[
                      isDragging ? "reference-row-dragging" : "",
                      isDropTarget ? "reference-row-drop-target" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onDragOver={(event) =>
                      handleDragOver(event, reference.dalilNo)
                    }
                    onDrop={(event) => handleDrop(event, reference.dalilNo)}
                  >
                    <td className="reference-reorder-column">
                      <button
                        aria-label={`Reorder dalil ${reference.dalilNo}`}
                        className="reference-drag-handle"
                        type="button"
                        draggable={canReorder}
                        disabled={!canReorder}
                        title={
                          canReorder
                            ? "Drag to reorder"
                            : "Clear search and finish editing to reorder"
                        }
                        onDragStart={(event) =>
                          handleDragStart(event, reference.dalilNo)
                        }
                        onDragEnd={() => {
                          setDraggedDalilNo(null);
                          setDropTargetDalilNo(null);
                        }}
                      >
                        <span className="reference-drag-dots" aria-hidden="true">
                          {Array.from({ length: 6 }, (_, index) => (
                            <span key={index} />
                          ))}
                        </span>
                      </button>
                    </td>
                    <th scope="row">
                      {isEditing && editDraft ? (
                        <input
                          aria-label="Dalil no."
                          className="reference-edit-input"
                          value={editDraft.dalilNo}
                          onChange={(event) =>
                            updateEditDraft("dalilNo", event.currentTarget.value)
                          }
                        />
                      ) : (
                        reference.dalilNo
                      )}
                    </th>
                    <td>
                      {isEditing && editDraft ? (
                        <textarea
                          aria-label="Keterangan Hukum"
                          className="reference-edit-input"
                          rows={3}
                          value={editDraft.keteranganHukum}
                          onChange={(event) =>
                            updateEditDraft(
                              "keteranganHukum",
                              event.currentTarget.value,
                            )
                          }
                        />
                      ) : (
                        reference.keteranganHukum || "—"
                      )}
                    </td>
                    <td dir="auto">
                      {isEditing && editDraft ? (
                        <textarea
                          aria-label="Hukum"
                          className="reference-edit-input"
                          rows={3}
                          dir="auto"
                          value={editDraft.hukum}
                          onChange={(event) =>
                            updateEditDraft("hukum", event.currentTarget.value)
                          }
                        />
                      ) : (
                        reference.hukum || "—"
                      )}
                    </td>
                    <td>
                      {isEditing && editDraft ? (
                        <div className="reference-edit-fields">
                          <label>
                            Source label
                            <input
                              className="reference-edit-input"
                              value={editDraft.source}
                              onChange={(event) =>
                                updateEditDraft(
                                  "source",
                                  event.currentTarget.value,
                                )
                              }
                            />
                          </label>
                          <label>
                            Source URL
                            <input
                              aria-label="Source URL"
                              className="reference-edit-input"
                              type="url"
                              value={editDraft.sourceUrl}
                              onChange={(event) =>
                                updateEditDraft(
                                  "sourceUrl",
                                  event.currentTarget.value,
                                )
                              }
                            />
                          </label>
                        </div>
                      ) : reference.sourceUrl ? (
                        <a href={reference.sourceUrl}>
                          {reference.source || reference.sourceUrl}
                        </a>
                      ) : (
                        reference.source || "—"
                      )}
                    </td>
                    <td>
                      {isEditing && editDraft ? (
                        <input
                          aria-label="Page, Line"
                          className="reference-edit-input"
                          value={editDraft.pageLine}
                          onChange={(event) =>
                            updateEditDraft("pageLine", event.currentTarget.value)
                          }
                        />
                      ) : (
                        reference.pageLine || "—"
                      )}
                    </td>
                    <td>
                      <div className="reference-row-actions">
                        {isEditing ? (
                          <>
                            <button
                              className="reference-action-button"
                              type="button"
                              onClick={saveEditedReference}
                            >
                              Save
                            </button>
                            <button
                              className="reference-action-button secondary"
                              type="button"
                              onClick={cancelEditing}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="reference-action-button"
                              type="button"
                              onClick={() => startEditing(reference)}
                            >
                              Edit
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredReferences.length === 0 && (
          <p className="empty-state">No references match your search.</p>
        )}
        <p className="reference-note">
          Blank cells indicate details that are not present in the reference.
          Clear the search field to reorder rows by dragging the handle.
        </p>
        {formError && (
          <p className="reference-form-error" role="alert">
            {formError}
          </p>
        )}
        {savedReferences.error && (
          <p className="reference-form-error" role="alert">
            {savedReferences.error}
          </p>
        )}
        <section className="reference-add" aria-labelledby="add-dalil-title">
          <h2 id="add-dalil-title">Add new dalil</h2>
          <p>
            Enter each table value separately. A source URL is optional and
            creates a hyperlink for its source label.
          </p>
          <form className="reference-add-form" onSubmit={handleAddReference}>
            <label>
              Dalil no.
              <input name="dalilNo" required />
            </label>
            <label>
              Keterangan Hukum
              <textarea name="keteranganHukum" rows={3} />
            </label>
            <label>
              Hukum
              <textarea name="hukum" rows={3} dir="auto" />
            </label>
            <label>
              Source label
              <input name="source" />
            </label>
            <label>
              Source URL
              <input name="sourceUrl" type="url" />
            </label>
            <label>
              Page, Line
              <input name="pageLine" />
            </label>
            <button className="reference-add-submit" type="submit">
              Add dalil
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}
