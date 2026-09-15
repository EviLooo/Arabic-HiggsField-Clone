import { test, expect } from "@playwright/test"

test.use({ baseURL: process.env.PREVIEW_URL || "http://127.0.0.1:3041", channel: "chrome" })

test("preview preserves a mixed Arabic draft and local file across a language switch", async ({ page }) => {
  await page.goto("/studios/marketing")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await expect(page.locator("header img")).toHaveAttribute("alt", "وَهَج")
  await expect(page).toHaveTitle(/وَهَج/)
  const draft = "عطر نُور NOOR 5 بسعر 149 ر.س."
  await page.locator("textarea").first().fill(draft)
  await page.locator('input[type="file"]').first().setInputFiles("public/wahaj-art/studios/formats/product-shot.jpg")
  await expect(page.locator('img[src^="blob:"]')).toHaveCount(1)
  await page.getByRole("button", { name: "English" }).click()
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr")
  await expect(page.locator("header img")).toHaveAttribute("alt", "Wahaj")
  await expect(page).toHaveTitle(/Wahaj/)
  await expect(page.locator("textarea").first()).toHaveValue(draft)
  await expect(page.locator('img[src^="blob:"]')).toHaveCount(1)
  await page.reload()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  expect((await page.request.get("/api/credits")).status()).toBe(503)
})

test("primary surfaces remain within mobile and desktop viewports", async ({ page }) => {
  test.setTimeout(120000)
  const errors: string[] = []
  page.on("pageerror", error => errors.push(error.message))
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 840 })
    for (const path of ["/", "/studios", "/studios/marketing", "/studios/cinema", "/studios/lipsync", "/audio", "/video", "/image", "/video/edit", "/pricing"]) {
      const response = await page.goto(path)
      expect(response?.status(), path).toBe(200)
      await expect(page.locator("html")).toHaveAttribute("lang", "ar")
      await expect(page.locator("main")).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width)
    }
  }
  expect(errors).toEqual([])
})

test("edit Arabic copy and export playable vertical media and subtitles", async ({ page }) => {
  await page.goto("/studios/marketing")
  await page.getByRole("button", { name: "عطر العود" }).click()
  await expect(page.locator("textarea").first()).toHaveValue(/زجاجة العطر/)
  await page.getByText("تحرير محلي", { exact: true }).click()
  await page.getByPlaceholder("العنوان").fill("عطر نُور")
  await page.getByPlaceholder("العرض أو السعر").fill("149 ر.س.")
  await page.getByPlaceholder("دعوة لاتخاذ إجراء").fill("اطلب الآن")
  await page.getByPlaceholder(/اكتب كل جملة/).fill("نُور\nعطرك المفضّل")
  const srt = page.waitForEvent("download")
  await page.getByRole("button", { name: "SRT" }).click()
  expect((await srt).suggestedFilename()).toBe("wahaj.srt")
  const video = page.waitForEvent("download", { timeout: 18000 })
  await page.getByRole("button", { name: "تصدير الفيديو" }).click()
  const file = await video
  expect(file.suggestedFilename()).toMatch(/wahaj\.(mp4|webm)$/)
  const bytes = await (await import("node:fs/promises")).readFile(await file.path())
  const dimensions = await page.evaluate(async base64 => {
    const video = document.createElement("video")
    video.src = "data:video/mp4;base64," + base64
    await new Promise((resolve, reject) => { video.onloadeddata = resolve; video.onerror = reject })
    return [video.videoWidth, video.videoHeight, video.duration]
  }, bytes.toString("base64"))
  expect(dimensions.slice(0, 2)).toEqual([720, 1280])
  expect(dimensions[2]).toBeGreaterThan(4.5)
  expect(dimensions[2]).toBeLessThan(5.7)
  // Replace the soundtrack with a short WAV and verify a second export works.
  const wav = Buffer.alloc(44 + 16000)
  wav.write("RIFF", 0)
  wav.writeUInt32LE(wav.length - 8, 4)
  wav.write("WAVEfmt ", 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(8000, 24)
  wav.writeUInt32LE(16000, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write("data", 36)
  wav.writeUInt32LE(16000, 40)
  for (let n = 0; n < 8000; n++) wav.writeInt16LE(Math.round(1000 * Math.sin(n * 0.34)), 44 + n * 2)
  await page.locator("#ad-voice").setInputFiles({ name: "voice.wav", mimeType: "audio/wav", buffer: wav })
  await page.getByPlaceholder("العرض أو السعر").fill("129 ر.س.")
  const revised = page.waitForEvent("download", { timeout: 15000 })
  await page.getByRole("button", { name: "تصدير الفيديو" }).click()
  const output = await revised
  const revisedBytes = await (await import("node:fs/promises")).readFile(await output.path())
  expect(revisedBytes.includes(Buffer.from("soun"))).toBe(true)
})
