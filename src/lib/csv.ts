/** Keeps untrusted cells as text when the exported CSV is opened in a spreadsheet. */
export function csvCell(value: string) {
  const text = /^[=+@\-\t\r]/.test(value) ? "'" + value : value;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
