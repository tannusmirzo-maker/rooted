/**
 * Safe CSV generator for spreadsheets (Excel, Google Sheets, LibreOffice).
 * Escapes quotes/commas/newlines and prefixes potential formula characters
 * (=, +, -, @, tab, CR) with a single quote to prevent CSV formula injection.
 */

export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = String(value);

  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsv(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(","));
  // UTF-8 BOM helps Excel open Uzbek/Russian characters properly.
  return "\uFEFF" + [headerLine, ...bodyLines].join("\r\n");
}
