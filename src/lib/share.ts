// A calculator's numbers live in the part of the address after "#". Browsers
// never send that part to a server, so a visitor's figures stay with them.

export type Numbers = Record<string, number>;

/** The numbers in an address fragment, for the known names only. An empty value is an emptied field. */
export function readNumbers<T extends Numbers>(fragment: string, known: T): Partial<T> {
  const params = new URLSearchParams(fragment.replace(/^#/, ""));
  const found: Numbers = {};
  for (const key of Object.keys(known)) {
    const raw = params.get(key);
    if (raw === null) continue;
    const n = raw.trim() === "" ? NaN : Number(raw);
    if (raw.trim() === "" || Number.isFinite(n)) found[key] = n;
  }
  return found as Partial<T>;
}

/** Every number is written, so a link keeps its answer when a starting value changes later. */
export function writeNumbers(values: Numbers): string {
  return new URLSearchParams(
    Object.entries(values).map(([key, n]) => [key, Number.isFinite(n) ? String(n) : ""])
  ).toString();
}
