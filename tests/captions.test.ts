import assert from "node:assert/strict"
import { test } from "node:test"
import { captionLines, subtitles } from "../lib/captions"

test("SRT slots share boundaries and retain Arabic marks and prices", () => {
  const lines = captionLines("نُور\r\n\n149 ر.س.\nاطلب الآن")
  assert.equal(lines.length, 3)
  assert.equal(subtitles(lines, 5), "1\n00:00:00,000 --> 00:00:01,667\nنُور\n\n2\n00:00:01,667 --> 00:00:03,333\n149 ر.س.\n\n3\n00:00:03,333 --> 00:00:05,000\nاطلب الآن\n")
})
