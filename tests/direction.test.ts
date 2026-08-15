import { test } from "node:test"
import assert from "node:assert/strict"
import { checkedDirection, directionRules } from "../lib/direction"
import { speechInstruction, spokenLength } from "../lib/speech"
import { parseGenerationSettings } from "../lib/generation"
import { LIPSYNC_MODELS, SPEECH_MODELS, VOICES } from "../lib/catalog"
import { LIPSYNC_VOICES, LIPSYNC_DELIVERIES } from "../lib/studios"

test("Arabic quotes and exact price survive director rewrites or use the fallback", () => {
  const source = 'عطر «نُور» بسعر ١٤٩٫٥٠، قل “اطلب الآن”'
  const result = 'Show نُور at ١٤٩٫٥٠. Say "اطلب الآن".'
  assert.equal(checkedDirection(source, result, source), result)
  for (const term of ["نُور", "١٤٩٫٥٠", "اطلب الآن"]) {
    assert.equal(checkedDirection(source, result.replace(term, "changed"), source), source)
  }
  assert.equal(checkedDirection("عطر 149", "Show 1490", source), source)
  assert.equal(directionRules("Film the city"), "")
})

test("Arabic diacritics do not reduce available speaking time", () => {
  assert.equal(spokenLength("نُـور"), spokenLength("نور"))
  assert.match(speechInstruction("نُور"), /Arabic/)
  assert.match(speechInstruction("أهلاً", "eg"), /Egyptian/)
  assert.equal(speechInstruction("Hello"), "")
})

test("voice and dialect are validated separately from interface locale", () => {
  const audio = {kind: "audio", prompt: "نُور", language: "ar", model: SPEECH_MODELS[0].id, voice: VOICES[0].id}
  assert.deepEqual(parseGenerationSettings(audio, "org/"), audio)
  assert.equal(parseGenerationSettings({...audio, language:"fake"}, "org/"), null)
  const model = LIPSYNC_MODELS[0]
  const lip = {kind:"lipsync", prompt:"أهلاً", accent:"sa", voice:LIPSYNC_VOICES[0].id,
    portrait:"org/pic", model:model.id, delivery:LIPSYNC_DELIVERIES[0].id, duration:model.durations[0],
    aspectRatio:model.aspectRatios[0], resolution:model.resolutions[0]}
  assert.deepEqual(parseGenerationSettings(lip, "org/"), lip)
  assert.equal(parseGenerationSettings({...lip, accent:"invalid"}, "org/"), null)
  assert.equal(parseGenerationSettings(lip, "other/"), null)
})
