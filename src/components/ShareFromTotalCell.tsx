import type { HeirCounts, StarterHeirId } from "../data/heirs";
import type { Fraction } from "../engine/types";

interface ShareFromTotalCellProps {
  heirId: StarterHeirId;
  index: number;
  counts: HeirCounts;
  share: Fraction | undefined;
  isCalculated: boolean;
  commonDenominator: number | undefined;
}

export function ShareFromTotalCell({
  heirId,
  index,
  counts,
  share,
  isCalculated,
  commonDenominator,
}: ShareFromTotalCellProps) {
  if (
    counts.son > 0 &&
    (heirId === "son" || heirId === "daughter")
  ) {
    if (heirId === "son" && index === 1) {
      return (
        <>
          <td
            className="fractional-share-column"
            dir="auto"
            rowSpan={counts.son + counts.daughter}
          >
            ع
          </td>
          <td rowSpan={counts.son + counts.daughter}>—</td>
        </>
      );
    }
    return null;
  }

  if (
    isCalculated &&
    counts.son === 0 &&
    counts.daughter > 1 &&
    heirId === "daughter"
  ) {
    if (index === 1) {
      return (
        <>
          <td className="fractional-share-column" rowSpan={counts.daughter}>
            2/3
          </td>
          <td rowSpan={counts.daughter}>
            {commonDenominator === undefined
              ? "—"
              : (2 * commonDenominator) / 3}
          </td>
        </>
      );
    }
    return null;
  }

  return (
    <>
      <td className="fractional-share-column">
        {share ? `${share.numerator}/${share.denominator}` : "—"}
      </td>
      <td>
        {share && commonDenominator !== undefined
          ? share.numerator * (commonDenominator / share.denominator)
          : "—"}
      </td>
    </>
  );
}
