export const speechLanguages = ["auto", "ar", "en"] as const
export type SpeechLanguage = typeof speechLanguages[number]
export const accents = [
  { id: "auto", name: "Auto", instruction: "" },
  { id: "msa", name: "Modern Standard Arabic", instruction: "Modern Standard Arabic" },
  { id: "sa", name: "Saudi Arabic", instruction: "Saudi Arabic with a Riyadh accent" },
  { id: "eg", name: "Egyptian Arabic", instruction: "Egyptian Arabic with a Cairo accent" },
] as const
export type Accent = typeof accents[number]["id"]

export function speechInstruction(line: string, accent: Accent = "auto") {
  const target = accents.find(item => item.id === accent)?.instruction
  const language = target || (/\p{Script=Arabic}/u.test(line) ? "Arabic" : "")
  return language
    ? `Speak in ${language}. Read the quoted line verbatim, preserving its original wording, vowel marks, numbers and any mixed-language names. Do not translate or paraphrase.`
    : ""
}

// Keep the existing duration heuristic, excluding Arabic vocalization and elongation marks.
// Provider billing still uses the exact submitted script.
export function spokenLength(line: string) {
  return line.replace(/[\u0640\u064b-\u065f\u0670]/gu, "").length
}
