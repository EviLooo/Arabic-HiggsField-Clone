import { test } from "node:test"
import assert from "node:assert/strict"
import { formatCredits } from "../lib/catalog"
import { resolveLocale, translator } from "../lib/i18n"
import { CINEMA_GENRES, MARKETING_FORMATS, STUDIOS } from "../lib/studios"
import { presets } from "../lib/presets"

test("Arabic by default, English by explicit choice", () => {
  assert.equal(resolveLocale(), "ar")
  assert.equal(resolveLocale("fr"), "ar")
  assert.equal(resolveLocale("en"), "en")
  assert.equal(translator("en")("Cinema Studio"), "Cinema Studio")
  assert.equal(translator("ar")("Veo 3.1 Fast"), "Veo 3.1 Fast")
})

test("all studio labels, presets and formats have Arabic copy", () => {
  for (const { name } of [...STUDIOS, ...CINEMA_GENRES, ...MARKETING_FORMATS, ...presets]) {
    assert.match(translator("ar")(name), /\p{Script=Arabic}/u)
  }
})

test("credit formatting is independent from billing", () => {
  assert.deepEqual([0, 1, 2, 3, 11, 100].map(n => formatCredits(n, "ar")),
    ["0 نقطة", "نقطة واحدة", "نقطتان", "3 نقاط", "11 نقطةً", "100 نقطة"])
  assert.equal(formatCredits(1250, "en"), "1,250 credits")
})
