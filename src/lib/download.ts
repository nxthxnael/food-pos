export function download(name: string, type: string, ...parts: string[]) {
  const url = URL.createObjectURL(new Blob(parts, { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000); // safari reads the file after the click
}

// en-CA formats as yyyy-mm-dd, the same as a date input
export const localDay = (date: string | Date) =>
  new Date(date).toLocaleDateString("en-CA");
