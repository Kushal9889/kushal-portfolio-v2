export const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];
export const NAME = MONTHS.join("|");

/** "from January 2027" or "from February 11, 2027" anywhere in a string, as an ISO date. */
export function startOf(text: string) {
  const m = text.replace(/\s+/g, " ").match(new RegExp(`from (${NAME}) (?:(\\d{1,2}), )?(\\d{4})`, "i"));
  if (!m) return null;
  const mm = String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, "0");
  const [, name, day, year] = m;
  return { label: day ? `${name} ${day}, ${year}` : `${name} ${year}`, iso: `${year}-${mm}-${(day ?? "1").padStart(2, "0")}` };
}
