import { STARTER_HEIRS, type HeirCounts } from "../data/heirs";
import { references } from "../data/references";
import { calculateInheritance } from "../engine/calculator";
import { CalculationExplanation } from "./CalculationExplanation";
import {
  ShareFromTotalCell,
  ShareReferenceTooltip,
} from "./ShareFromTotalCell";

function greatestCommonDivisor(left: number, right: number): number {
  let a = left;
  let b = right;
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

function leastCommonMultiple(values: number[]): number | undefined {
  if (values.length === 0) {
    return undefined;
  }

  return values.reduce(
    (current, value) => (current / greatestCommonDivisor(current, value)) * value,
    1,
  );
}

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
      index: index + 1,
    })),
  );
  const hideFractionalShareColumn =
    counts.son > 0 &&
    STARTER_HEIRS.filter(
      ({ id }) => id !== "son" && id !== "daughter",
    ).every(({ id }) => counts[id] === 0);
  const hasSonsAndDaughters = counts.son > 0 && counts.daughter > 0;
  const totalHeads =
    inheritors.length + (hasSonsAndDaughters ? counts.son : 0);
  const sharesByHeirId =
    result.status === "calculated"
      ? new Map(result.shares.map((share) => [share.heirId, share]))
      : undefined;
  const fractionalShareDenominators =
    result.status !== "calculated"
      ? []
      : counts.son === 0 && counts.daughter > 1
        ? [3]
        : result.shares
            .filter((share) => share.count > 0)
            .map((share) => share.share.denominator);
  const commonShareDenominator = leastCommonMultiple(
    fractionalShareDenominators,
  );
  const multiPersonIntegerShare =
    result.status === "calculated" &&
    counts.son === 0 &&
    counts.daughter > 1 &&
    commonShareDenominator !== undefined
      ? {
          peopleCount: counts.daughter,
          value: (2 * commonShareDenominator) / 3,
        }
      : undefined;
  const integerShareColumnCells = inheritors.flatMap((inheritor, rowIndex) => {
    if (
      hideFractionalShareColumn ||
      (counts.son > 0 &&
        (inheritor.heirId === "son" || inheritor.heirId === "daughter"))
    ) {
      return [];
    }

    if (
      multiPersonIntegerShare !== undefined &&
      inheritor.heirId === "daughter"
    ) {
      return inheritor.index === 1
        ? [
            {
              firstRowIndex: rowIndex,
              rowSpan: multiPersonIntegerShare.peopleCount,
              value: multiPersonIntegerShare.value,
            },
          ]
        : [];
    }

    const share = sharesByHeirId?.get(inheritor.heirId)?.share;
    if (!share || commonShareDenominator === undefined) {
      return [];
    }

    return [
      {
        firstRowIndex: rowIndex,
        rowSpan: 1,
        value:
          share.numerator *
          (commonShareDenominator / share.denominator),
      },
    ];
  });
  const firstInteriorRowIndex = 1;
  const lastInteriorRowIndex = inheritors.length - 2;
  const middleIntegerShareTotal = integerShareColumnCells.reduce(
    (total, cell) => {
      const includesInteriorRow =
        cell.rowSpan > 1 ||
        (firstInteriorRowIndex <= lastInteriorRowIndex &&
          cell.firstRowIndex >= firstInteriorRowIndex &&
          cell.firstRowIndex <= lastInteriorRowIndex);

      return includesInteriorRow ? total + cell.value : total;
    },
    0,
  );
  const returnToBaitulMal =
    commonShareDenominator === undefined
      ? undefined
      : commonShareDenominator - middleIntegerShareTotal;
  const raddReference = references.find(
    (reference) => reference.dalilNo === "4",
  );
  const showTotalHeadsColumn =
    multiPersonIntegerShare !== undefined &&
    multiPersonIntegerShare.peopleCount > 1 &&
    multiPersonIntegerShare.value < totalHeads;
  const mergedHeadsColumnValue =
    showTotalHeadsColumn && multiPersonIntegerShare !== undefined
      ? leastCommonMultiple([multiPersonIntegerShare.value, totalHeads])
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
              <td scope="col"></td>
              {!hideFractionalShareColumn && (
                <td scope="col" className="fractional-share-column"></td>
              )}
              {!hideFractionalShareColumn && (
                <td scope="col">LCM among all denominators = {commonShareDenominator}</td>
              )}
              {showTotalHeadsColumn && (
                <td scope="col">
                  <p>Total number of heads = {totalHeads} </p> 
                  <p>LCM between total number of heads ({totalHeads}) and share ({multiPersonIntegerShare?.value}) = {mergedHeadsColumnValue} </p> 
                </td>
              )}
              {showTotalHeadsColumn && <td scope="col"></td>}
            </tr>
          </thead>
          <thead>
            <tr>
              <th scope="col">Inheritor</th>
              {!hideFractionalShareColumn && (
                <th scope="col" className="fractional-share-column">
                  Share from total (in fractions)
                </th>
              )}
              {!hideFractionalShareColumn && (
                <th scope="col">Share from total (in whole numbers)</th>
              )}
              {showTotalHeadsColumn && (
                <th scope="col">
                  <p>Multiply by {mergedHeadsColumnValue / multiPersonIntegerShare.value}</p>
                  <p>because LCM ({mergedHeadsColumnValue}) divided by the share ({multiPersonIntegerShare.value}) =  {mergedHeadsColumnValue / multiPersonIntegerShare.value}</p>
                </th>
              )}
              <th scope="col">Smallest divisible units</th>
            </tr>
          </thead>
          <tbody>
            {inheritors.map((inheritor) => {
              const share = sharesByHeirId?.get(inheritor.heirId)?.share;
              return (
                <tr key={inheritor.id}>
                  <th scope="row">{inheritor.label}</th>
                  {!hideFractionalShareColumn && (
                    <ShareFromTotalCell
                      heirId={inheritor.heirId}
                      index={inheritor.index}
                      counts={counts}
                      share={share}
                      isCalculated={result.status === "calculated"}
                      commonDenominator={commonShareDenominator}
                    />
                  )}
                  {mergedHeadsColumnValue !== undefined &&
                    multiPersonIntegerShare !== undefined &&
                    inheritor.heirId === "daughter" &&
                    inheritor.index === 1 && (
                      <td rowSpan={multiPersonIntegerShare.peopleCount}>
                        {mergedHeadsColumnValue}
                      </td>
                    )}
                  <td>{share?.numerator ?? "—"}</td>
                </tr>
              );
            })}
            {returnToBaitulMal !== undefined &&
              returnToBaitulMal !== 0 &&
              !hideFractionalShareColumn && (
                <tr>
                  <td></td>
                  <td className="fractional-share-column">
                    Return to Baitul Mal (رد)
                    {raddReference && (
                      <ShareReferenceTooltip reference={raddReference} />
                    )}
                  </td>
                  <td>{returnToBaitulMal}</td>
                  {showTotalHeadsColumn &&
                    mergedHeadsColumnValue !== undefined &&
                    multiPersonIntegerShare !== undefined && (
                      <td>
                        {mergedHeadsColumnValue /
                          multiPersonIntegerShare.value}
                      </td>
                    )}
                  <td></td>
                </tr>
              )}
          </tbody>
        </table>
      </div>
      <CalculationExplanation counts={counts} />
    </section>
  );
}
