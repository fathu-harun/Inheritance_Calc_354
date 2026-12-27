import type { HeirCounts } from "../data/heirs";
import { references } from "../data/references";
import { ReferenceDetails } from "./ReferenceDetails";

interface CalculationExplanationProps {
  counts: HeirCounts;
}

export function CalculationExplanation({
  counts,
}: CalculationExplanationProps) {
  const hasSonsAndDaughters = counts.son > 0 && counts.daughter > 0;
  const hasMultipleDaughtersWithoutSons =
    counts.son === 0 && counts.daughter > 1;
  const hasSingleDaughterWithoutSons =
    counts.son === 0 && counts.daughter === 1;
  const dalilNo = hasSonsAndDaughters
    ? "1"
    : hasMultipleDaughtersWithoutSons
      ? "2"
      : hasSingleDaughterWithoutSons
        ? "3"
        : undefined;
  const dalil = dalilNo
    ? references.find((reference) => reference.dalilNo === dalilNo)
    : undefined;

  return (
    <section
      className="calculation-explanation"
      aria-labelledby="calculation-explanation-title"
    >
      <h3 id="calculation-explanation-title">Explanation</h3>
      {dalilNo !== undefined && (
        <>
          {dalil ? (
            <div
              className="table-scroll"
              role="region"
              aria-label={`Dalil no. ${dalilNo} reference`}
              tabIndex={0}
            >
              <table className="reference-table">
                <caption className="visually-hidden">
                  Dalil number {dalilNo} with Hukum, source, and explanation
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Dalil no.</th>
                    <th scope="col">Hukum</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">{dalil.dalilNo}</th>
                    <td>
                      <ReferenceDetails reference={dalil} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p role="alert">
              Dalil no. {dalilNo} is not available in the reference list.
            </p>
          )}
        </>
      )}
    </section>
  );
}
