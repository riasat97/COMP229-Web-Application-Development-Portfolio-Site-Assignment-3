
describe('Portfolio Navigation Test', () => {
  it('displays the Projects page correctly', () => {
    cy.visit('/projects')

    // Verify the Projects page heading
    cy.contains('Selected work').should('be.visible');

    // Verify the correct URL
    cy.url().should('include', '/projects');
  });
});
