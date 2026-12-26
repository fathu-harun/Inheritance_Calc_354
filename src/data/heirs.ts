export const STARTER_HEIRS = [
  { id: "son", label: "Sons", singularLabel: "Son" },
  { id: "daughter", label: "Daughters", singularLabel: "Daughter" },
  { id: "father", label: "Father", singularLabel: "Father" },
  { id: "mother", label: "Mother", singularLabel: "Mother" },
  { id: "brother", label: "Biological brothers", singularLabel: "Brother" },
  { id: "sister", label: "Biological sisters", singularLabel: "Sister" },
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
