/// <reference types="cypress" />

import InventoryPage from '../pages/InventoryPage';

describe('Navigation — Burger Menu & Routing', () => {
  beforeEach(() => {
    cy.loginAsStandardUser();
  });

  context('Burger menu', () => {
    it('should open and close the burger menu', () => {
      InventoryPage.openMenu();
      cy.get('.bm-menu-wrap').should('be.visible');
      cy.get('#inventory_sidebar_link').should('be.visible');
      cy.get('#about_sidebar_link').should('be.visible');
      cy.get('#logout_sidebar_link').should('be.visible');
      cy.get('#reset_sidebar_link').should('be.visible');

      InventoryPage.closeMenu();
      cy.get('.bm-menu-wrap').should('not.be.visible');
    });

    it('should navigate to All Items via menu', () => {
      InventoryPage.goToCart(); // leave inventory first
      InventoryPage.openMenu();
      cy.get('#inventory_sidebar_link').click();
      cy.url().should('include', '/inventory.html');
    });

    it('should logout via menu', () => {
      InventoryPage.logout();
      cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
    });

    it('should reset app state via menu', () => {
      cy.addToCart('sauce-labs-backpack');
      cy.get('.shopping_cart_badge').should('have.text', '1');
      InventoryPage.resetAppState();
      cy.get('.shopping_cart_badge').should('not.exist');
    });
  });

  context('Header cart icon', () => {
    it('should show cart badge count', () => {
      cy.addToCart('sauce-labs-backpack');
      cy.get('.shopping_cart_badge').should('have.text', '1');
    });

    it('should navigate to cart page', () => {
      InventoryPage.goToCart();
      cy.url().should('include', '/cart.html');
    });
  });
});
