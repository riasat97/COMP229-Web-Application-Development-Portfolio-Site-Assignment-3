import { defineConfig } from 'cypress'

export default defineConfig({
  video: true,
  screenshotOnRunFailure: true,
  allowCypressEnv: false,
  viewportWidth: 1200,
  viewportHeight: 900,
  e2e: {
    supportFile: false,
    specPattern: 'cypress/e2e/**/*.cy.js',
    setupNodeEvents(on, config) {
      if (!process.env.E2E_API_ORIGIN || !process.env.E2E_ADMIN_PASSWORD) {
        throw new Error('Run Cypress through npm run test:e2e or npm run test:e2e:open to use the isolated database.')
      }
      config.env.testAdminPassword = process.env.E2E_ADMIN_PASSWORD
      return config
    },
  },
})
