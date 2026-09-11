import test, { expect } from '@playwright/test'

test('adds a new task', async ({ page }) => {
    await page.goto('/')

    await page.getByTestId('task-textarea').fill('New task')
    await page.getByRole('button', { name: 'Add task' }).click()

    await expect(page.getByTestId('task-title').filter({ hasText: 'New task' })).toBeVisible()
})

test('marks a task as done', async ({ page }) => {
    await page.goto('/')

    const taskCard = page.getByTestId('task-card').filter({ hasText: 'Подключить Pinia' })
    await taskCard.getByTestId('btn-status').click()

    await expect(taskCard.getByTestId('btn-status')).toHaveClass(/btn-status-done/)
})
