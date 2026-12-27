import type { CalculationInput, CalculationResult } from "./types";

function greatestCommonDivisor(left: number, right: number): number {
  let a = left;
  let b = right;
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

export function calculateInheritance(
  input: CalculationInput,
): CalculationResult {
  if (!Number.isFinite(input.estateValue) || input.estateValue < 0) {
    throw new RangeError("Estate value must be a finite, non-negative number.");
  }

  const counts = new Map<string, number>();
  for (const { heirId, count } of input.heirs) {
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new RangeError(`Heir count for "${heirId}" must be a non-negative integer.`);
    }
    if (counts.has(heirId)) {
      throw new Error(`Heir "${heirId}" appears more than once in the input.`);
    }
    counts.set(heirId, count);
  }

  const sons = counts.get("son") ?? 0;
  const daughters = counts.get("daughter") ?? 0;
  const otherHeirs = [...counts].filter(
    ([heirId, count]) =>
      count > 0 && heirId !== "son" && heirId !== "daughter",
  );

  if (otherHeirs.length > 0) {
    return {
      status: "unsupported",
      message:
        "This calculation currently supports cases with sons and/or daughters only. Set parents and siblings to 0; other heir combinations are not implemented yet.",
    };
  }

  const childCount = sons + daughters;
  if (childCount === 0) {
    return {
      status: "no-heirs",
      message: "Select at least one son or daughter to calculate a distribution.",
    };
  }

  const hasSonsAndDaughters = sons > 0 && daughters > 0;
  const multipleDaughtersWithoutSons = sons === 0 && daughters > 1;
  const singleDaughterWithoutSons = sons === 0 && daughters === 1;
  let totalParts: number;
  let daughterUnits = 1;
  let remainder = { numerator: 0, denominator: 1 };

  if (multipleDaughtersWithoutSons) {
    const uncorrectedParts = daughters * 3;
    if (!Number.isSafeInteger(uncorrectedParts)) {
      throw new RangeError("The total number of share parts exceeds the safe limit.");
    }
    const correctionFactor = greatestCommonDivisor(2, uncorrectedParts);
    totalParts = uncorrectedParts / correctionFactor;
    daughterUnits = 2 / correctionFactor;
    remainder = { numerator: 1, denominator: 3 };
  } else if (singleDaughterWithoutSons) {
    totalParts = 2;
    remainder = { numerator: 1, denominator: 2 };
  } else {
    totalParts = hasSonsAndDaughters ? sons * 2 + daughters : childCount;
  }

  if (!Number.isSafeInteger(totalParts)) {
    throw new RangeError("The total number of share parts exceeds the safe limit.");
  }

  const shares = input.heirs.map(({ heirId, count }) => {
    const unitsPerHeir =
      count === 0
        ? 0
        : multipleDaughtersWithoutSons && heirId === "daughter"
          ? daughterUnits
          : hasSonsAndDaughters && heirId === "son"
            ? 2
            : 1;
    return {
      heirId,
      count,
      share: { numerator: unitsPerHeir, denominator: totalParts },
      amount: (input.estateValue * unitsPerHeir) / totalParts,
    };
  });

  return {
    status: "calculated",
    shares,
    remainder,
    totalParts,
    notes: [
      "This result is limited to cases with sons and/or daughters and no other inheritors.",
    ],
  };
}
