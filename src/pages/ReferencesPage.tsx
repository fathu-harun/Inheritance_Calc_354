import { useMemo, useState } from "react";
import { references, type ReferenceKind } from "../data/references";

type ReferenceFilter = "all" | ReferenceKind;

export function ReferencesPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ReferenceFilter>("all");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredReferences = useMemo(
    () =>
      references.filter((reference) => {
        const matchesFilter = filter === "all" || reference.kind === filter;
        const searchableText = [
          reference.citation,
          reference.summary,
          ...reference.topics,
        ]
          .join(" ")
          .toLocaleLowerCase();

        return matchesFilter && searchableText.includes(normalizedQuery);
      }),
    [filter, normalizedQuery],
  );
  const quranReferences = filteredReferences.filter(
    (reference) => reference.kind === "quran",
  );
  const hadithReferences = filteredReferences.filter(
    (reference) => reference.kind === "hadith",
  );

  return (
    <main className="page-content">
      <header className="page-header">
        <span className="eyebrow">SOURCE GUIDE</span>
        <h1>Quran &amp; Hadith references</h1>
        <p>
          Key sources commonly consulted when studying inheritance shares.
          Summaries are for navigation; consult the original sources and
          qualified scholarship for interpretation.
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
              placeholder="Search citations, topics, or summaries"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
            />
          </label>
          <div className="filter-tabs" role="group" aria-label="Filter references">
            {(
              [
                ["all", "All sources"],
                ["quran", "Quran"],
                ["hadith", "Hadith"],
              ] as const
            ).map(([value, label]) => (
              <button
                className={filter === value ? "filter-tab active" : "filter-tab"}
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <h2 id="reference-list-title" className="visually-hidden">
          Reference list
        </h2>
        {quranReferences.length > 0 && (
          <ReferenceGroup title="Quran" references={quranReferences} />
        )}
        {hadithReferences.length > 0 && (
          <ReferenceGroup title="Hadith" references={hadithReferences} />
        )}
        {filteredReferences.length === 0 && (
          <p className="empty-state">No references match your search.</p>
        )}
        <p className="reference-note">
          Summaries are paraphrases, not translations. Hadith numbering can vary
          by edition.
        </p>
      </section>
    </main>
  );
}

function ReferenceGroup({
  title,
  references: groupReferences,
}: {
  title: string;
  references: typeof references;
}) {
  return (
    <section className="reference-group" aria-label={`${title} references`}>
      <h2>{title}</h2>
      <ul className="reference-list">
        {groupReferences.map((reference) => (
          <li className="reference-card" key={reference.id}>
            <span className="reference-kind">
              {reference.kind === "quran" ? "QURAN" : "HADITH"}
            </span>
            <h3>{reference.citation}</h3>
            <p>{reference.summary}</p>
            <ul className="topic-list" aria-label="Topics">
              {reference.topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
