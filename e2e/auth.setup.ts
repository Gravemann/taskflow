import { test as setup, expect } from '@playwright/test'

const authFile = 'e2e/.auth/user.json'

setup('authenticate', async ({ page }) => {
    await page.goto('/login')

    await page.getByPlaceholder('Email').fill('test@test.com')
    await page.getByPlaceholder('Password').fill('password123')
    await page.getByRole('button', { name: 'Login' }).click()

    await expect(page).toHaveURL('/')

    await page.context().storageState({ path: authFile })
})
