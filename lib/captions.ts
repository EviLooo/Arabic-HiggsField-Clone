export function captionLines(script: string) {
  return script.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
}

function stamp(seconds: number) {
  return new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23).replace(".", ",")
}

/** Manual captions have equal slots. Export uses the same boundaries as preview. */
export function subtitles(lines: string[], duration: number) {
  return lines.map((line, i) =>
    `${i + 1}\n${stamp(duration * i / lines.length)} --> ${stamp(duration * (i + 1) / lines.length)}\n${line}\n`
  ).join("\n")
}
