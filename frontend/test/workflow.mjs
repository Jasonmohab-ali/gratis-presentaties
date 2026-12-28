import { expect } from '@playwright/test'
import { execFileSync } from 'node:child_process'
export async function ready(page) {
  await page.waitForURL(/bewerken/)
  await page
    .locator('.slide-thumb')
    .first()
    .waitFor({ state: 'attached', timeout: 15000 })
  await expect(page.getByText('Bestand', { exact: true }).first()).toBeVisible()
}
export async function edit(page) {
  await expect(page.locator('.slide-thumb')).toHaveCount(3)
  await page.locator('.slide-thumb').first().click()
  await page.keyboard.press('Control+m')
  await expect(page.locator('.slide-thumb')).toHaveCount(4)
}
export async function verifyExport(path) {
  execFileSync('python3', [
    '-c',
    `import sys, zipfile, re
with zipfile.ZipFile(sys.argv[1]) as z:
    assert len([n for n in z.namelist() if re.fullmatch(r'ppt/slides/slide[0-9]+[.]xml', n)]) == 4
 `,
    path,
  ])
}
