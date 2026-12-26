/**
 * Shared, framework-independent contracts for the inheritance engine.
 * Extend the heir identifiers and result shape as the selected ruleset is defined.
 */
export type HeirId = string;

export interface Fraction {
  numerator: number;
  denominator: number;
}

export interface HeirCount {
  heirId: HeirId;
  count: number;
}

export interface CalculationInput {
  estateValue: number;
  heirs: HeirCount[];
}

export interface HeirShare extends HeirCount {
  share: Fraction;
  amount: number;
}

export interface CalculatedInheritance {
  status: "calculated";
  shares: HeirShare[];
  remainder: Fraction;
  totalParts: number;
  notes: string[];
}

export interface UnsupportedCalculation {
  status: "unsupported";
  message: string;
}

export interface NoEligibleHeirs {
  status: "no-heirs";
  message: string;
}

export type CalculationResult =
  | CalculatedInheritance
  | UnsupportedCalculation
  | NoEligibleHeirs;
