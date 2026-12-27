import { describe, expect, it } from "vitest";
import { calculateInheritance } from "./calculator";

describe("calculateInheritance", () => {
  it("gives each son twice the units of each daughter when there are no other heirs", () => {
    const result = calculateInheritance({
      estateValue: 120,
      heirs: [
        { heirId: "son", count: 2 },
        { heirId: "daughter", count: 3 },
        { heirId: "father", count: 0 },
        { heirId: "mother", count: 0 },
        { heirId: "brother", count: 0 },
        { heirId: "sister", count: 0 },
      ],
    });

    expect(result.status).toBe("calculated");
    if (result.status !== "calculated") {
      return;
    }

    expect(result.totalParts).toBe(7);
    expect(result.shares.find((share) => share.heirId === "son")).toMatchObject({
      share: { numerator: 2, denominator: 7 },
      amount: 120 * 2 / 7,
    });
    expect(
      result.shares.find((share) => share.heirId === "daughter")?.share,
    ).toEqual({ numerator: 1, denominator: 7 });
  });

  it("does not claim a result when other inheritors are present", () => {
    const result = calculateInheritance({
      estateValue: 100,
      heirs: [
        { heirId: "son", count: 1 },
        { heirId: "daughter", count: 1 },
        { heirId: "mother", count: 1 },
      ],
    });

    expect(result.status).toBe("unsupported");
  });

  it("gives a single daughter half the estate when there are no sons", () => {
    const result = calculateInheritance({
      estateValue: 100,
      heirs: [
        { heirId: "son", count: 0 },
        { heirId: "daughter", count: 1 },
      ],
    });

    expect(result.status).toBe("calculated");
    if (result.status !== "calculated") {
      return;
    }

    expect(result.totalParts).toBe(2);
    expect(result.shares.find((share) => share.heirId === "daughter")).toMatchObject({
      share: { numerator: 1, denominator: 2 },
      amount: 50,
    });
    expect(result.remainder).toEqual({ numerator: 1, denominator: 2 });
  });

  it.each([2, 3, 4])(
    "gives %i daughters two-thirds of the estate collectively when there are no sons",
    (daughterCount) => {
      const result = calculateInheritance({
        estateValue: 90,
        heirs: [
          { heirId: "son", count: 0 },
          { heirId: "daughter", count: daughterCount },
          { heirId: "father", count: 0 },
          { heirId: "mother", count: 0 },
          { heirId: "brother", count: 0 },
          { heirId: "sister", count: 0 },
        ],
      });

      expect(result.status).toBe("calculated");
      if (result.status !== "calculated") {
        return;
      }

      const daughterShare = result.shares.find(
        (share) => share.heirId === "daughter",
      );
      expect(daughterShare).toBeDefined();
      if (!daughterShare) {
        return;
      }

      expect(daughterShare.amount * daughterCount).toBeCloseTo(60);
      expect(result.remainder).toEqual({ numerator: 1, denominator: 3 });
      expect(daughterShare.share.numerator * daughterCount).toBe(
        result.totalParts * 2 / 3,
      );
    },
  );

  it("reports when no children are selected", () => {
    const result = calculateInheritance({
      estateValue: 100,
      heirs: [
        { heirId: "son", count: 0 },
        { heirId: "daughter", count: 0 },
      ],
    });

    expect(result.status).toBe("no-heirs");
  });

  it.todo("covers fixed shares and residuary distribution");
  it.todo("covers blocking (Hijab) cases");
  it.todo("covers Awl when assigned shares exceed the estate");
  it.todo("covers Radd when there is an eligible remainder");
});
