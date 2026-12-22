export type ReferenceKind = "quran" | "hadith";

export interface FaraidReference {
  id: string;
  kind: ReferenceKind;
  citation: string;
  summary: string;
  topics: string[];
}

export const references: FaraidReference[] = [
  {
    id: "quran-4-7",
    kind: "quran",
    citation: "Quran 4:7",
    summary:
      "Affirms an appointed share of inheritance for both men and women, whether the estate is large or small.",
    topics: ["Inheritance rights", "Men and women"],
  },
  {
    id: "quran-4-11",
    kind: "quran",
    citation: "Quran 4:11",
    summary:
      "Sets out inheritance shares relating to children and parents, including the distinction between sons' and daughters' shares in the stated case.",
    topics: ["Children", "Parents", "Fixed shares"],
  },
  {
    id: "quran-4-12",
    kind: "quran",
    citation: "Quran 4:12",
    summary:
      "Addresses spouses' shares and the shares of maternal siblings in the stated cases.",
    topics: ["Spouses", "Maternal siblings", "Fixed shares"],
  },
  {
    id: "quran-4-176",
    kind: "quran",
    citation: "Quran 4:176",
    summary:
      "Addresses inheritance in the case of kalalah, including shares relating to siblings.",
    topics: ["Kalalah", "Siblings"],
  },
  {
    id: "hadith-bukhari-6732",
    kind: "hadith",
    citation: "Sahih al-Bukhari, Book of Inheritance (commonly numbered 6732)",
    summary:
      "The report instructs that prescribed shares be given first, then the remainder to the closest eligible male relative.",
    topics: ["Prescribed shares", "Residue"],
  },
];
