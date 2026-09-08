import test, { expect } from "@playwright/test";

test.describe('BaseModal visual', () => {
    test('add task modal matches snapshot', async ({ page }) => {
        await page.goto('/')

        await page.getByTestId('trigger-modal-button').click()

        const modal = page.getByTestId('modal-box')
        await expect(modal).toBeVisible()

        await expect(modal).toHaveScreenshot('add-task-modal.png')
    })
})
