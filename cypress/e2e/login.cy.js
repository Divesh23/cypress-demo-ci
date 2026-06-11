/// <reference types="cypress" />

import LoginPage from '../pages/LoginPage';

describe('Login — Authentication', () => {
  beforeEach(() => {
    LoginPage.visit();
  });

  // ─── Page Elements ──────────────────────────────────────────────────────────

  context('Page elements', () => {
    it('should display all login page elements', () => {
      LoginPage.loginLogo.should('be.visible').and('contain.text', 'Swag Labs');
      LoginPage.usernameInput.should('be.visible');
      LoginPage.passwordInput.should('be.visible');
      LoginPage.loginButton.should('be.visible').and('have.value', 'Login');
      LoginPage.botImage.should('be.visible');
    });

    it('should display accepted usernames in the credentials box', () => {
      LoginPage.credentialsBox.should('be.visible').and('contain.text', 'standard_user');
    });
  });

  // ─── Valid Login ─────────────────────────────────────────────────────────────

  context('Valid login', () => {
    it('should login successfully with standard_user', () => {
      LoginPage.login(
        Cypress.env('standard_user'),
        Cypress.env('password')
      );
      cy.url().should('include', '/inventory.html');
    });

    it('should login successfully with performance_glitch_user', () => {
      LoginPage.login(
        Cypress.env('performance_glitch_user'),
        Cypress.env('password')
      );
      cy.url().should('include', '/inventory.html', { timeout: 15000 });
    });

    it('should login successfully with problem_user', () => {
      LoginPage.login(
        Cypress.env('problem_user'),
        Cypress.env('password')
      );
      cy.url().should('include', '/inventory.html');
    });

    it('should login successfully with error_user', () => {
      LoginPage.login(
        Cypress.env('error_user'),
        Cypress.env('password')
      );
      cy.url().should('include', '/inventory.html');
    });
  });

  // ─── Invalid Login ───────────────────────────────────────────────────────────

  context('Invalid login', () => {
    it('should show error for locked_out_user', () => {
      LoginPage.login(Cypress.env('locked_out_user'), Cypress.env('password'));
      LoginPage.verifyErrorMessage('Epic sadface: Sorry, this user has been locked out.');
      cy.url().should('not.include', '/inventory');
    });

    it('should show error for empty username', () => {
      LoginPage.enterPassword(Cypress.env('password')).clickLogin();
      LoginPage.verifyErrorMessage('Epic sadface: Username is required');
    });

    it('should show error for empty password', () => {
      LoginPage.enterUsername(Cypress.env('standard_user')).clickLogin();
      LoginPage.verifyErrorMessage('Epic sadface: Password is required');
    });

    it('should show error when both fields are empty', () => {
      LoginPage.clickLogin();
      LoginPage.verifyErrorMessage('Epic sadface: Username is required');
    });

    it('should show error for wrong password', () => {
      LoginPage.login(Cypress.env('standard_user'), 'wrong_password');
      LoginPage.verifyErrorMessage(
        'Epic sadface: Username and password do not match any user in this service'
      );
    });

    it('should show error for non-existent user', () => {
      LoginPage.login('fake_user', Cypress.env('password'));
      LoginPage.verifyErrorMessage(
        'Epic sadface: Username and password do not match any user in this service'
      );
    });

    it('should add error class to input fields on failed login', () => {
      LoginPage.login('bad_user', 'bad_pass');
      LoginPage.usernameInput.should('have.class', 'error');
      LoginPage.passwordInput.should('have.class', 'error');
    });
  });

  // ─── Error Dismissal ─────────────────────────────────────────────────────────

  context('Error dismissal', () => {
    it('should dismiss error message when X button is clicked', () => {
      LoginPage.clickLogin();
      LoginPage.verifyErrorMessage('Epic sadface: Username is required');
      LoginPage.dismissError();
      LoginPage.errorMessage.should('not.exist');
    });
  });

  // ─── Redirect Protection ─────────────────────────────────────────────────────

  context('Route protection', () => {
    it('should redirect to login when accessing inventory without auth', () => {
      cy.visit('/inventory.html');
      cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
    });

    it('should redirect to login when accessing cart without auth', () => {
      cy.visit('/cart.html');
      cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
    });

    it('should redirect to login when accessing checkout without auth', () => {
      cy.visit('/checkout-step-one.html');
      cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
    });
  });

  // ─── Logout ──────────────────────────────────────────────────────────────────

  context('Logout', () => {
    it('should logout successfully and redirect to login', () => {
      LoginPage.login(Cypress.env('standard_user'), Cypress.env('password'));
      cy.url().should('include', '/inventory.html');
      LoginPage.logout();
      cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
      LoginPage.usernameInput.should('be.visible');
    });
  });

  // ─── Data-driven login ───────────────────────────────────────────────────────

  context('Data-driven invalid login scenarios', () => {
    const invalidCases = [
      { username: '',               password: 'secret_sauce', error: 'Username is required' },
      { username: 'standard_user',  password: '',             error: 'Password is required' },
      { username: '',               password: '',             error: 'Username is required' },
      { username: 'locked_out_user',password: 'secret_sauce', error: 'Sorry, this user has been locked out' },
    ];

    invalidCases.forEach(({ username, password, error }) => {
      it(`should show error: "${error}"`, () => {
        if (username) LoginPage.enterUsername(username);
        if (password) LoginPage.enterPassword(password);
        LoginPage.clickLogin();
        LoginPage.verifyErrorMessage(error);
      });
    });
  });
});
