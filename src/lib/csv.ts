function toCell(value: string) {
  // a leading = or @, or a + or - that is not a plain number, can run as a formula in a
  // spreadsheet, also after spaces when the import trims them
  const safe = /^\s*(?:[=@]|[+-](?![\d.]+$))/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export const toCsv = (rows: string[][]) =>
  rows.map((row) => row.map(toCell).join(",")).join("\r\n");
