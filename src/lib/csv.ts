function toCell(value: string) {
  // a leading = or @, or a + or - that is not a plain number, runs as a formula in excel
  const safe = /^[=@\t\r]|^[+-](?![\d.]+$)/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export const toCsv = (rows: string[][]) =>
  rows.map((row) => row.map(toCell).join(",")).join("\r\n");
