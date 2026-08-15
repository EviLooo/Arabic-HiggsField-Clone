/** Shared rules for the existing director calls. Never send interface translations as instructions. */
export function directionRules(brief: string) {
  if (!/\p{Script=Arabic}/u.test(brief)) return ""
  return " Describe the visuals in English. Keep quoted Arabic speech and copy exactly as written, including diacritics. Preserve brand names, product codes, prices, currency, and place names. Keep mixed-language dialogue in its original language. Never infer a country, clothing, festival or ethnicity solely from the language."
}

/** When the rewrite loses quoted copy or changes a number, keep the original brief and rig. */
export function checkedDirection(brief: string, rewrite: string, fallback: string) {
  const output = rewrite.trim()
  if (!output) return fallback
  if (!/\p{Script=Arabic}/u.test(brief)) return output
  const quoted = brief.matchAll(/«([^»]+)»|“([^”]+)”|"([^"]+)"/gu)
  for (const match of quoted) {
    if (!output.includes(match[1] ?? match[2] ?? match[3])) return fallback
  }
  const numbers = (text: string) => text.match(/\p{Nd}+(?:[.,٫٬]\p{Nd}+)*/gu) ?? []
  const present = new Set(numbers(output))
  return numbers(brief).every(value => present.has(value)) ? output : fallback
}
