import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
    testDir: './e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: 'html',

    use: {
        baseURL: 'http://localhost:5173',
        trace: 'on-first-retry',
        testIdAttribute: 'data-test',
    },

    expect: {
        toHaveScreenshot: {
            maxDiffPixels: 100,
            animations: 'disabled',
        },
    },

    projects: [
        {
            name: 'setup',
            testMatch: /.*\.setup\.ts/,
        },
        {
            name: 'chromium',
            testIgnore: [/login\.spec\.ts/, /visual\/.*\.spec\.ts/],
            use: { ...devices['Desktop Chrome'], storageState: 'e2e/.auth/user.json' },
            dependencies: ['setup'],
        },
        {
            name: 'firefox',
            testIgnore: [/login\.spec\.ts/, /visual\/.*\.spec\.ts/],
            use: { ...devices['Desktop Firefox'], storageState: 'e2e/.auth/user.json' },
            dependencies: ['setup'],
        },
        {
            name: 'webkit',
            testIgnore: [/login\.spec\.ts/, /visual\/.*\.spec\.ts/],
            use: { ...devices['Desktop Safari'], storageState: 'e2e/.auth/user.json' },
            dependencies: ['setup'],
        },
        {
            name: 'chromium-unauthenticated',
            testMatch: /login\.spec\.ts/,
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'visual',
            testMatch: /visual\/.*\.spec\.ts/,
            use: { ...devices['Desktop Chrome'], storageState: 'e2e/.auth/user.json' },
            dependencies: ['setup'],
        },
    ],

    webServer: [
        {
            command: 'npm run dev',
            url: 'http://localhost:5173',
            reuseExistingServer: !process.env.CI,
            stdout: 'pipe',
            stderr: 'pipe',
        },
        {
            command: 'node server.js',
            url: 'http://localhost:3001/tasks',
            reuseExistingServer: !process.env.CI,
            stdout: 'pipe',
            stderr: 'pipe',
        },
    ],
})
