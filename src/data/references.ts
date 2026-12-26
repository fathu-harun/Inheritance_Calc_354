import referencesCsv from "./references.csv?raw";

export interface FaraidReference {
  dalilNo: string;
  keteranganHukum: string;
  hukum: string;
  source: string;
  sourceUrl: string;
  pageLine: string;
}

function parseCsvRows(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < csv.length; index += 1) {
    const character = csv[index];

    if (inQuotes) {
      if (character === '"' && csv[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        inQuotes = false;
      } else {
        field += character;
      }
    } else if (character === '"') {
      if (field.length > 0) {
        throw new Error("Invalid CSV: a quoted field must start with a quote.");
      }
      inQuotes = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      row.push(field);
      if (row.some((value) => value.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = "";
      if (character === "\r" && csv[index + 1] === "\n") {
        index += 1;
      }
    } else {
      field += character;
    }
  }

  if (inQuotes) {
    throw new Error("Invalid CSV: unterminated quoted field.");
  }

  row.push(field);
  if (row.some((value) => value.length > 0)) {
    rows.push(row);
  }

  return rows;
}

function parseSourceCell(
  value: string,
  rowNumber: number,
): { source: string; sourceUrl: string } {
  const rawSource = value.trim();
  if (!rawSource) {
    return { source: "", sourceUrl: "" };
  }

  const sourceSeparator = rawSource.indexOf(", ");
  const hasDisplayLabel = sourceSeparator !== -1;
  const url = hasDisplayLabel
    ? rawSource.slice(0, sourceSeparator).trim()
    : rawSource;
  const label = hasDisplayLabel
    ? rawSource.slice(sourceSeparator + 2).trim()
    : "";
  const isHttpUrl = /^https?:\/\//i.test(url);

  if (!hasDisplayLabel && !isHttpUrl) {
    return { source: rawSource, sourceUrl: "" };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error(
      `Invalid references CSV: row ${rowNumber} has an invalid source URL.`,
    );
  }
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new Error(
      `Invalid references CSV: row ${rowNumber} source URL must use HTTP or HTTPS.`,
    );
  }

  return { source: label || url, sourceUrl: parsedUrl.href };
}

export function parseReferencesCsv(csv: string): FaraidReference[] {
  const [headerRow, ...dataRows] = parseCsvRows(csv);
  if (!headerRow) {
    throw new Error("Invalid references CSV: it must include a header row.");
  }

  const headers = headerRow.map((header) => header.replace(/^\uFEFF/, "").trim());
  const requiredHeaders = [
    "Dalil no.",
    "Keterangan Hukum",
    "Hukum",
    "Source",
    "Page, Line",
  ];
  const indexes = requiredHeaders.map((header) => headers.indexOf(header));
  if (indexes.some((index) => index === -1)) {
    throw new Error(
      `Invalid references CSV: expected columns ${requiredHeaders.join(", ")}.`,
    );
  }

  return dataRows.map((row, rowIndex) => {
    if (row.length !== headers.length) {
      throw new Error(
        `Invalid references CSV: row ${rowIndex + 2} has ${row.length} fields; expected ${headers.length}.`,
      );
    }

    const [numberIndex, keteranganIndex, hukumIndex, sourceIndex, pageLineIndex] =
      indexes;
    const dalilNo = row[numberIndex].trim();

    if (!dalilNo) {
      throw new Error(
        `Invalid references CSV: row ${rowIndex + 2} is missing a Dalil number.`,
      );
    }

    const { source, sourceUrl } = parseSourceCell(
      row[sourceIndex],
      rowIndex + 2,
    );

    return {
      dalilNo,
      keteranganHukum: row[keteranganIndex].trim(),
      hukum: row[hukumIndex].trim(),
      source,
      sourceUrl,
      pageLine: row[pageLineIndex].trim(),
    };
  });
}

export const references = parseReferencesCsv(referencesCsv);
