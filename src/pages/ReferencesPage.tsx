import { useMemo, useState } from "react";
import { references } from "../data/references";

export function ReferencesPage() {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredReferences = useMemo(
    () =>
      references.filter((reference) => {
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
    [normalizedQuery],
  );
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
        </div>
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
                <th scope="col">Dalil no.</th>
                <th scope="col">Keterangan Hukum</th>
                <th scope="col">Hukum</th>
                <th scope="col">Source</th>
                <th scope="col">Page, Line</th>
              </tr>
            </thead>
            <tbody>
              {filteredReferences.map((reference) => (
                <tr key={reference.dalilNo}>
                  <th scope="row">{reference.dalilNo}</th>
                  <td>{reference.keteranganHukum || "—"}</td>
                  <td dir="auto">{reference.hukum || "—"}</td>
                  <td>
                    {reference.sourceUrl ? (
                      <a href={reference.sourceUrl}>{reference.source}</a>
                    ) : (
                      reference.source || "—"
                    )}
                  </td>
                  <td>{reference.pageLine || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredReferences.length === 0 && (
          <p className="empty-state">No references match your search.</p>
        )}
        <p className="reference-note">
          Blank cells indicate details that are not present in the source CSV.
        </p>
      </section>
    </main>
  );
}
