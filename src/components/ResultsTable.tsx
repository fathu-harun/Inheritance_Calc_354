import { STARTER_HEIRS, type HeirCounts } from "../data/heirs";
import { references } from "../data/references";
import { calculateInheritance } from "../engine/calculator";
import { ReferenceDetails } from "./ReferenceDetails";

interface ResultsTableProps {
  counts: HeirCounts;
}

export function ResultsTable({ counts }: ResultsTableProps) {
  const result = calculateInheritance({
    estateValue: 1,
    heirs: STARTER_HEIRS.map(({ id }) => ({
      heirId: id,
      count: counts[id],
    })),
  });
  const inheritors = STARTER_HEIRS.flatMap((heir) =>
    Array.from({ length: counts[heir.id] }, (_, index) => ({
      id: `${heir.id}-${index + 1}`,
      heirId: heir.id,
      label: `${heir.singularLabel} ${index + 1}`,
    })),
  );
  const hasSonsAndDaughters = counts.son > 0 && counts.daughter > 0;
  const dalilOne = hasSonsAndDaughters
    ? references.find((reference) => reference.dalilNo === "1")
    : undefined;
  const sharesByHeirId =
    result.status === "calculated"
      ? new Map(result.shares.map((share) => [share.heirId, share]))
      : undefined;

  return (
    <section className="panel results-panel" aria-labelledby="results-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">STEP 2</span>
          <h2 id="results-title">Distribution overview</h2>
        </div>
        <span className="status-pill">
          {result.status === "calculated"
            ? "Calculated"
            : result.status === "unsupported"
              ? "Other heirs selected"
              : "No heirs selected"}
        </span>
      </div>
      <p className="table-intro">
        {result.status === "calculated"
          ? "Shares are shown per individual inheritor. The total equal parts are shown above."
          : result.message}
      </p>
      <div className="total-parts">
        <span>Lowest Common Multiple &nbsp; (أصل المسألة)  </span>
        <strong
          aria-label={
            result.status === "calculated"
              ? `Total parts: ${result.totalParts}`
              : "Not yet calculated"
          }
        >
          {result.status === "calculated" ? result.totalParts : "—"}
        </strong>
      </div>
      <div
        className="table-scroll"
        role="region"
        aria-label="Scrollable distribution overview"
        tabIndex={0}
      >
        <table className="results-table">
          <caption className="visually-hidden">
            Share units and fractions by selected inheritor
          </caption>
          <thead>
            <tr>
              <th scope="col">Inheritor</th>
              <th scope="col">Share units</th>
            </tr>
          </thead>
          <tbody>
            {inheritors.map((inheritor) => {
              const share = sharesByHeirId?.get(inheritor.heirId)?.share;
              return (
                <tr key={inheritor.id}>
                  <th scope="row">{inheritor.label}</th>
                  <td>{share?.numerator ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <section
        className="calculation-explanation"
        aria-labelledby="calculation-explanation-title"
      >
        <h3 id="calculation-explanation-title">Explanation</h3>
        {hasSonsAndDaughters && (
          <>
            {dalilOne ? (
              <div
                className="table-scroll"
                role="region"
                aria-label="Dalil no. 1 reference"
                tabIndex={0}
              >
                <table className="reference-table">
                  <caption className="visually-hidden">
                    Dalil number 1 with Hukum, source, and explanation
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Dalil no.</th>
                      <th scope="col">Hukum</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">{dalilOne.dalilNo}</th>
                      <td>
                        <ReferenceDetails reference={dalilOne} />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p role="alert">
                Dalil no. 1 is not available in the reference list.
              </p>
            )}
          </>
        )}
      </section>
    </section>
  );
}
