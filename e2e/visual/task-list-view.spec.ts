import { test, expect } from '@playwright/test'

const viewports = {
    mobile: { width: 375, height: 667 },
    tablet: { width: 768, height: 1024 },
    desktop: { width: 1440, height: 900 },
}

test.describe('TaskListView visual — responsive', () => {
    for (const [name, size] of Object.entries(viewports)) {
        test(`matches snapshot on ${name}`, async ({ page }) => {
            await page.setViewportSize(size)
            await page.goto('/')

            await expect(page).toHaveScreenshot(`task-list-${name}.png`, { fullPage: true })
        })
    }
})
