// Reads birth dates from Basketball-Reference pages and works out ages from them.

/** Reads every player's birth date on one letter of the player index, keyed by player ID. */
export function parsePlayerIndex(html) {
  const birthDates = {}
  for (const [row] of html.matchAll(/<tr\b[\s\S]*?<\/tr>/g)) {
    const id = row.match(/data-append-csv="(\w+)"/)?.[1]
    const date = row.match(/data-stat="birth_date"[^>]*csk="(\d{4})(\d{2})(\d{2})"|csk="(\d{4})(\d{2})(\d{2})"[^>]*data-stat="birth_date"/)
    if (id && date) birthDates[id] = date.slice(1).filter(Boolean).join('-')
  }
  return birthDates
}

/** Reads the birth date on one player's page, or null if the page has none. */
export function parsePlayerPage(html) {
  return html.match(/data-birth="(\d{4}-\d{2}-\d{2})"/)?.[1] ?? null
}

/** A person's age in whole years on a date, both as YYYY-MM-DD. */
export function ageOn(birthDate, date) {
  const years = Number(date.slice(0, 4)) - Number(birthDate.slice(0, 4))
  return date.slice(5) < birthDate.slice(5) ? years - 1 : years
}
