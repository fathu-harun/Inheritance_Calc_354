import { STARTER_HEIRS, type HeirCounts } from "../data/heirs";

interface ResultsTableProps {
  counts: HeirCounts;
}

export function ResultsTable({ counts }: ResultsTableProps) {
  return (
    <section className="panel results-panel" aria-labelledby="results-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">STEP 2</span>
          <h2 id="results-title">Distribution overview</h2>
        </div>
        <span className="status-pill">Calculation not enabled</span>
      </div>
      <p className="table-intro">
        The table is ready for the calculated share units. No inheritance
        portions are shown until the calculation rules are implemented.
      </p>
      <div className="table-scroll">
        <table>
          <caption className="visually-hidden">
            Selected inheritors and the share units they will receive
          </caption>
          <thead>
            <tr>
              <th scope="col">Inheritor</th>
              <th scope="col">Number</th>
              <th scope="col">Share units</th>
              <th scope="col">Out of total parts</th>
            </tr>
          </thead>
          <tbody>
            {STARTER_HEIRS.map((heir) => (
              <tr key={heir.id} className={counts[heir.id] === 0 ? "inactive-row" : ""}>
                <th scope="row">{heir.label}</th>
                <td>{counts[heir.id]}</td>
                <td className="pending-value">—</td>
                <td className="pending-value">—</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="total-parts">
        <span>Total equal parts in estate</span>
        <strong aria-label="Not yet calculated">—</strong>
      </div>
    </section>
  );
}
