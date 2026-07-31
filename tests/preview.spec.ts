import { test, expect } from "@playwright/test"

test.use({ baseURL: process.env.PREVIEW_URL || "http://127.0.0.1:3041", channel: "chrome" })

test("preview preserves a mixed Arabic draft and local file across a language switch", async ({ page }) => {
  await page.goto("/studios/marketing")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  const draft = "عطر نُور NOOR 5 بسعر 149 ر.س."
  await page.locator("textarea").first().fill(draft)
  await page.locator('input[type="file"]').first().setInputFiles("public/art/studios/formats/product-shot.jpg")
  await expect(page.locator('img[src^="blob:"]')).toHaveCount(1)
  await page.getByRole("button", { name: "English" }).click()
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr")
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
