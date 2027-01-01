export function download(name: string, type: string, ...parts: string[]) {
  const url = URL.createObjectURL(new Blob(parts, { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

// en-CA formats as yyyy-mm-dd, the same as a date input
export const localDay = (date: string | Date) =>
  new Date(date).toLocaleDateString("en-CA");
