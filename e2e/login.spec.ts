import { test, expect } from '@playwright/test'

test('successful login redirects to tasks', async ({ page }) => {
    await page.goto('/login')

    await page.getByPlaceholder('Email').fill('test@test.com')
    await page.getByPlaceholder('Password').fill('password123')
    await page.getByRole('button', { name: 'Login' }).click()

    await expect(page).toHaveURL('/')
})

test('failed login with invalid credentials', async ({ page }) => {
    await page.goto('/login')

    await page.getByPlaceholder('Email').fill('graveman@gmail.com')
    await page.getByPlaceholder('Password').fill('password123')
    await page.getByRole('button', { name: 'Login' }).click()

    await expect(page).toHaveURL('/login')
    await expect(page.getByTestId('email-error')).toContainText(
        'These credentials do not match our records'
    )
})
