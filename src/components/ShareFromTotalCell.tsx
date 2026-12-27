import type { HeirCounts, StarterHeirId } from "../data/heirs";
import { references } from "../data/references";
import type { FaraidReference } from "../data/references";
import type { Fraction } from "../engine/types";
import { createPortal } from "react-dom";
import { useId, useLayoutEffect, useRef, useState } from "react";

function getShareReference(heirId: StarterHeirId, counts: HeirCounts) {
  const hasChildren = counts.son > 0 || counts.daughter > 0;
  const dalilNo =
    heirId === "son" && counts.son > 0 && counts.daughter > 0
      ? "1"
      : heirId === "daughter" && counts.son > 0
        ? "1"
        : heirId === "daughter" && counts.daughter > 1
          ? "2"
          : heirId === "daughter" && counts.daughter === 1
            ? "3"
            : (heirId === "father" || heirId === "mother") && hasChildren
              ? "4"
              : heirId === "mother" && !hasChildren
                ? "5"
                : undefined;

  return references.find((reference) => reference.dalilNo === dalilNo);
}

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
  const reference = getShareReference(heirId, counts);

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
            {reference && <ShareReferenceTooltip reference={reference} />}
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
            {reference && <ShareReferenceTooltip reference={reference} />}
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
        {reference && <ShareReferenceTooltip reference={reference} />}
      </td>
      <td>
        {share && commonDenominator !== undefined
          ? share.numerator * (commonDenominator / share.denominator)
          : "—"}
      </td>
    </>
  );
}

interface ShareReferenceTooltipProps {
  reference: FaraidReference;
}

export function ShareReferenceTooltip({
  reference,
}: ShareReferenceTooltipProps) {
  const label = `Dalil no. ${reference.dalilNo} — ${reference.keteranganHukum}`;
  const tooltipId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number }>();
  const isVisible = isHovered || isFocused;

  useLayoutEffect(() => {
    if (!isVisible) {
      return;
    }

    function updatePosition() {
      const trigger = triggerRef.current;
      const tooltip = tooltipRef.current;
      if (!trigger || !tooltip) {
        return;
      }

      const triggerBounds = trigger.getBoundingClientRect();
      const tooltipBounds = tooltip.getBoundingClientRect();
      const left = Math.max(
        8,
        Math.min(
          triggerBounds.right - tooltipBounds.width,
          window.innerWidth - tooltipBounds.width - 8,
        ),
      );
      const top =
        triggerBounds.top >= tooltipBounds.height + 8
          ? triggerBounds.top - tooltipBounds.height - 8
          : Math.min(
              triggerBounds.bottom + 8,
              window.innerHeight - tooltipBounds.height - 8,
            );

      setPosition({ top, left });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isVisible]);

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        className="share-reference-trigger"
        aria-label={label}
        aria-describedby={isVisible ? tooltipId : undefined}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      >
        i
      </button>
      {isVisible &&
        createPortal(
          <span
            id={tooltipId}
            ref={tooltipRef}
            className="share-reference-tooltip"
            role="tooltip"
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              visibility: position ? "visible" : "hidden",
            }}
          >
            {label}
          </span>,
          document.body,
        )}
    </>
  );
}
