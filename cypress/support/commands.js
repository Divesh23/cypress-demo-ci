// ─────────────────────────────────────────────────────────────────────────────
// Custom Cypress Commands
// ─────────────────────────────────────────────────────────────────────────────

/**
 * cy.login(username, password)
 * Full UI login. Use cy.loginSession() for faster test setup.
 */
Cypress.Commands.add('login', (username, password) => {
  cy.visit('/');
  cy.get('[data-test="username"]').type(username);
  cy.get('[data-test="password"]').type(password, { log: false });
  cy.get('[data-test="login-button"]').click();
});

/**
 * cy.loginSession(username?, password?)
 * Uses cy.session for cached, fast login across tests.
 */
Cypress.Commands.add('loginSession', (
  username = Cypress.env('standard_user'),
  password = Cypress.env('password')
) => {
  cy.session(
    [username, password],
    () => {
      cy.login(username, password);
      cy.url().should('include', '/inventory.html');
    },
    { cacheAcrossSpecs: true }
  );
  cy.visit('/inventory.html');
});

/**
 * cy.loginAsStandardUser()
 * Convenience shorthand.
 */
Cypress.Commands.add('loginAsStandardUser', () => {
  cy.loginSession(Cypress.env('standard_user'), Cypress.env('password'));
});

/**
 * cy.addToCart(productId)
 * Adds a product by its data-test ID suffix.
 */
Cypress.Commands.add('addToCart', (productId) => {
  cy.get(`[data-test="add-to-cart-${productId}"]`).click();
});

/**
 * cy.removeFromCart(productId)
 */
Cypress.Commands.add('removeFromCart', (productId) => {
  cy.get(`[data-test="remove-${productId}"]`).click();
});

/**
 * cy.getCartCount()
 * Returns the cart badge number, or 0 if empty.
 */
Cypress.Commands.add('getCartCount', () => {
  return cy.get('body').then(($body) => {
    if ($body.find('.shopping_cart_badge').length > 0) {
      return cy.get('.shopping_cart_badge').invoke('text').then(Number);
    }
    return cy.wrap(0);
  });
});

/**
 * cy.fillCheckoutInfo(firstName, lastName, postalCode)
 */
Cypress.Commands.add('fillCheckoutInfo', (firstName, lastName, postalCode) => {
  if (firstName) cy.get('[data-test="firstName"]').type(firstName);
  if (lastName)  cy.get('[data-test="lastName"]').type(lastName);
  if (postalCode) cy.get('[data-test="postalCode"]').type(postalCode);
});

/**
 * cy.verifyUrl(path)
 */
Cypress.Commands.add('verifyUrl', (path) => {
  cy.url().should('include', path);
});

/**
 * cy.resetApp()
 * Opens menu → Reset App State → closes menu.
 */
Cypress.Commands.add('resetApp', () => {
  cy.get('#react-burger-menu-btn').click();
  cy.get('#reset_sidebar_link').click();
  cy.get('#react-burger-close-btn').click();
});

/**
 * cy.sortInventory(option)
 * @param {string} option — 'az' | 'za' | 'lohi' | 'hilo'
 */
Cypress.Commands.add('sortInventory', (option) => {
  cy.get('[data-test="product-sort-container"]').select(option);
});
