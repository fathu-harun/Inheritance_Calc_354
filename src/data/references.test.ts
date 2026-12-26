import { describe, expect, it } from "vitest";
import { parseReferencesCsv, references } from "./references";

describe("reference data", () => {
  it("loads all reference rows from the CSV", () => {
    expect(references).toHaveLength(5);
    expect(references.map((reference) => reference.dalilNo)).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
    ]);
    expect(references[0]).toHaveProperty(
      "keteranganHukum",
      "Bahagian seorang anak lelaki menyamai bahagian dua orang anak perempuan",
    );
    expect(references[0]).toHaveProperty("hukum");
    expect(references[0]).toMatchObject({
      source: "سورة  النّسآء   : ١١",
      sourceUrl: "https://quran.com/an-nisa?startingVerse=11",
    });
    expect(references[0]).toHaveProperty("pageLine", "");
  });

  it("parses the CSV schema, including quoted commas and escaped quotes", () => {
    const csv = [
      'Dalil no.,Keterangan Hukum,Hukum,Source,"Page, Line"',
      '7,"Explanation, with a quoted ""share"".",Arabic text,"https://example.com/source, Display label",12:4',
    ].join("\r\n");

    expect(parseReferencesCsv(csv)[0]).toEqual({
      dalilNo: "7",
      keteranganHukum: 'Explanation, with a quoted "share".',
      hukum: "Arabic text",
      source: "Display label",
      sourceUrl: "https://example.com/source",
      pageLine: "12:4",
    });
  });

  it("reports malformed CSV instead of silently dropping data", () => {
    expect(() =>
      parseReferencesCsv(
        'Dalil no.,Keterangan Hukum,Hukum,Source,"Page, Line"\n7,Text,Arabic,Source,"unfinished',
      ),
    ).toThrow("unterminated quoted field");
  });

  it("rejects rows without a Dalil number", () => {
    expect(() =>
      parseReferencesCsv(
        'Dalil no.,Keterangan Hukum,Hukum,Source,"Page, Line"\n,Text,Arabic,Source,12:4',
      ),
    ).toThrow("missing a Dalil number");
  });
});
