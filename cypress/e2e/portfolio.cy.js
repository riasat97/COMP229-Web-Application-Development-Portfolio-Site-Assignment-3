const adminEmail = 'admin@cypress.example.com'

function signIn(email, password) {
  cy.visit('/signin')
  cy.get('input[name="email"]').type(email)
  cy.get('input[name="password"]').type(password, { log: false })
  cy.get('form').contains('button', 'Sign in').click()
}

function signInAsAdmin() {
  cy.env(['testAdminPassword']).then(({ testAdminPassword }) => signIn(adminEmail, testAdminPassword))
  cy.location('pathname').should('eq', '/admin')
  cy.contains('h1', 'Portfolio dashboard.').should('be.visible')
}

function fillCoreFields() {
  cy.get('input[name="firstname"]').type('Cypress')
  cy.get('input[name="lastname"]').type('Tester')
  cy.get('input[name="email"]').type('cypress@example.com')
}

describe('Portfolio end-to-end workflows', () => {
  it('navigates the homepage, projects, and education pages', () => {
    cy.visit('/')
    const viewportWidths = [1440, 1280, 1200, 1024, 900, 768, 600, 480, 390, 360]
    viewportWidths.forEach((width) => {
      cy.viewport(width, 900)
      cy.get('.header-center').then(($center) => {
        const center = $center[0].getBoundingClientRect()
        cy.get('.header-actions').then(($actions) => {
          const actions = $actions[0].getBoundingClientRect()
          const separated = center.right <= actions.left
            || actions.right <= center.left
            || center.bottom <= actions.top
            || actions.bottom <= center.top
          expect(separated, `header navigation/actions do not overlap at ${width}px`).to.equal(true)
        })
      })
    })
    cy.viewport(1200, 900)
    cy.contains('nav a', 'Projects').click()
    cy.location('pathname').should('eq', '/projects')
    cy.contains('h1', 'Selected work').should('be.visible')
    cy.contains('No projects are available yet.').should('be.visible')
    cy.screenshot('01-public-projects')

    cy.contains('nav a', 'Education').click()
    cy.location('pathname').should('eq', '/education')
    cy.contains('h1', 'Learning that shapes the work.').should('be.visible')
    cy.contains('No qualifications are available yet.').should('be.visible')
    cy.screenshot('02-public-education')

    cy.contains('nav a', 'Home').click()
    cy.location('pathname').should('eq', '/')
    cy.contains('h1', 'Riasat Raihan Noor').should('be.visible')
    cy.contains('This portfolio showcases my full-stack web development projects, technical skills, and practical experience with React, Node.js, Express, and MongoDB.').should('be.visible')
    cy.screenshot('03-home-navigation')
  })

  it('registers a User, signs in, and blocks the Admin dashboard', () => {
    const email = `user-${Date.now()}-${Math.floor(Math.random() * 100000)}@cypress.example.com`
    const password = `Cypress-${Date.now()}-${Math.floor(Math.random() * 100000)}!`
    cy.visit('/signup')
    cy.get('input[name="name"]').type('Cypress Regular User')
    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type(password, { log: false })
    cy.get('form').contains('button', 'Create account').click()
    cy.contains('Account created. Sign in to continue.').should('be.visible')
    cy.screenshot('04-user-registration')

    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type(password, { log: false })
    cy.get('form').contains('button', 'Sign in').click()
    cy.location('pathname').should('eq', '/')
    cy.contains('button', 'Sign out').should('be.visible')
    cy.get('header').contains('a', 'Admin').should('not.exist')
    cy.visit('/admin')
    cy.location('pathname').should('eq', '/')
    cy.contains('h1', 'Portfolio dashboard.').should('not.exist')
    cy.screenshot('05-user-admin-blocked')
    cy.contains('button', 'Sign out').click()
    cy.get('header').contains('a', 'Sign in').should('be.visible')
  })

  it('submits the public contact form without signing in', () => {
    cy.clock()
    cy.intercept('POST', '/api/contacts/message').as('message')
    cy.visit('/contact')
    cy.get('input[name="firstName"]').type('Cypress')
    cy.get('input[name="lastName"]').type('Visitor')
    cy.get('input[name="phone"]').type('555-0101')
    cy.get('input[name="email"]').type('visitor@cypress.example.com')
    cy.get('textarea[name="message"]').type('Disposable contact message.')
    cy.contains('button', 'Send message').click()
    cy.wait('@message').its('response.statusCode').should('eq', 201)
    cy.get('[role="status"]').should('contain', 'Thanks—the message was saved.')
    cy.screenshot('06-public-contact')
  })

  it('creates, edits, and deletes an Admin contact', () => {
    signInAsAdmin()
    cy.contains('.admin-resource-tabs button', 'Contacts').click()
    fillCoreFields()
    cy.get('input[name="details.phone"]').type('555-0123')
    cy.get('textarea[name="details.message"]').type('Admin contact test')
    cy.contains('button', 'Create record').click()
    cy.contains('[role="status"]', 'Contact created.').should('be.visible')
    cy.contains('.admin-record-select', 'Cypress Tester').click()
    cy.get('input[name="details.phone"]').clear().type('555-0199')
    cy.contains('button', 'Save changes').click()
    cy.contains('[role="status"]', 'Contact updated.').should('be.visible')
    cy.screenshot('07-admin-contact-updated')
    cy.contains('li', 'Cypress Tester').contains('button', 'Delete').click()
    cy.contains('[role="status"]', 'Contact deleted.').should('be.visible')
    cy.contains('.admin-record-select', 'Cypress Tester').should('not.exist')
  })

  it('creates, edits, displays, and deletes an Admin project', () => {
    signInAsAdmin()
    cy.get('input[name="title"]').type('Cypress Project')
    fillCoreFields()
    cy.get('textarea[name="description"]').type('Disposable project description.')
    cy.get('input[name="details.slug"]').type('cypress-project')
    cy.contains('button', 'Create record').click()
    cy.contains('[role="status"]', 'Project created.').should('be.visible')
    cy.contains('.admin-record-select', 'Cypress Project').click()
    cy.get('input[name="details.category"]').type('Updated category')
    cy.contains('button', 'Save changes').click()
    cy.contains('[role="status"]', 'Project updated.').should('be.visible')
    cy.screenshot('08-admin-project-updated')

    cy.visit('/projects')
    cy.contains('h2', 'Cypress Project').should('be.visible')
    cy.contains('Updated category').should('be.visible')
    cy.screenshot('09-public-project-data')
    cy.visit('/admin')
    cy.contains('li', 'Cypress Project').contains('button', 'Delete').click()
    cy.contains('[role="status"]', 'Project deleted.').should('be.visible')
    cy.contains('.admin-record-select', 'Cypress Project').should('not.exist')
  })

  it('creates, edits, displays, and deletes an Admin qualification', () => {
    signInAsAdmin()
    cy.contains('.admin-resource-tabs button', 'Qualifications').click()
    cy.get('input[name="title"]').type('Cypress Qualification')
    fillCoreFields()
    cy.get('textarea[name="description"]').type('Disposable qualification description.')
    cy.get('input[name="details.institution"]').type('Cypress College')
    cy.contains('button', 'Create record').click()
    cy.contains('[role="status"]', 'Qualification created.').should('be.visible')
    cy.contains('.admin-record-select', 'Cypress Qualification').click()
    cy.get('input[name="details.institution"]').clear().type('Updated College')
    cy.contains('button', 'Save changes').click()
    cy.contains('[role="status"]', 'Qualification updated.').should('be.visible')
    cy.screenshot('10-admin-qualification-updated')

    cy.visit('/education')
    cy.contains('h2', 'Cypress Qualification').should('be.visible')
    cy.contains('Updated College').should('be.visible')
    cy.screenshot('11-public-qualification-data')
    cy.visit('/admin')
    cy.contains('.admin-resource-tabs button', 'Qualifications').click()
    cy.contains('li', 'Cypress Qualification').contains('button', 'Delete').click()
    cy.contains('[role="status"]', 'Qualification deleted.').should('be.visible')
    cy.contains('.admin-record-select', 'Cypress Qualification').should('not.exist')
  })
})
