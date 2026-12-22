export const STARTER_HEIRS = [
  { id: "son", label: "Sons" },
  { id: "daughter", label: "Daughters" },
  { id: "father", label: "Father" },
  { id: "mother", label: "Mother" },
  { id: "brother", label: "Biological brothers" },
  { id: "sister", label: "Biological sisters" },
] as const;

export type StarterHeirId = (typeof STARTER_HEIRS)[number]["id"];
export type HeirCounts = Record<StarterHeirId, number>;

export const EMPTY_HEIR_COUNTS: HeirCounts = {
  son: 0,
  daughter: 0,
  father: 0,
  mother: 0,
  brother: 0,
  sister: 0,
};
