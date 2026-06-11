const BasePage = require('./BasePage');

/**
 * LoginPage — covers the /index.html login screen.
 */
class LoginPage extends BasePage {
  // ─── Selectors ──────────────────────────────────────────────────────────────
  get usernameInput()    { return cy.get('[data-test="username"]'); }
  get passwordInput()    { return cy.get('[data-test="password"]'); }
  get loginButton()      { return cy.get('[data-test="login-button"]'); }
  get errorMessage()     { return cy.get('[data-test="error"]'); }
  get errorDismiss()     { return cy.get('[data-test="error"] .error-button'); }
  get loginLogo()        { return cy.get('.login_logo'); }
  get botImage()         { return cy.get('.bot_column'); }
  get credentialsBox()   { return cy.get('.login_credentials'); }
  get passwordInfo()     { return cy.get('.login_password'); }

  // ─── Actions ────────────────────────────────────────────────────────────────

  visit() {
    cy.visit('/');
    return this;
  }

  enterUsername(username) {
    this.usernameInput.clear().type(username);
    return this;
  }

  enterPassword(password) {
    this.passwordInput.clear().type(password);
    return this;
  }

  clickLogin() {
    this.loginButton.click();
    return this;
  }

  /**
   * Complete login flow.
   * @param {string} username
   * @param {string} password
   */
  login(username, password) {
    this.visit();
    if (username) this.enterUsername(username);
    if (password) this.enterPassword(password);
    this.clickLogin();
    return this;
  }

  /**
   * Login as standard user via cy.session for fast test setup.
   */
  loginAsStandardUser() {
    const username = Cypress.env('standard_user');
    const password = Cypress.env('password');
    cy.session(
      [username, password],
      () => {
        this.login(username, password);
        cy.url().should('include', '/inventory.html');
      },
      { cacheAcrossSpecs: true }
    );
    cy.visit('/inventory.html');
    return this;
  }

  dismissError() {
    this.errorDismiss.click();
    return this;
  }

  // ─── Assertions ─────────────────────────────────────────────────────────────

  verifyOnLoginPage() {
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
    this.loginLogo.should('be.visible');
    this.usernameInput.should('be.visible');
    this.passwordInput.should('be.visible');
    this.loginButton.should('be.visible');
    return this;
  }

  verifyErrorMessage(expectedText) {
    this.errorMessage
      .should('be.visible')
      .and('contain.text', expectedText);
    return this;
  }

  verifyNoError() {
    this.errorMessage.should('not.exist');
    return this;
  }
}

module.exports = new LoginPage();
