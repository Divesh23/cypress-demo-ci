/// <reference types="cypress" />

import CartPage from '../pages/CartPage';
import InventoryPage from '../pages/InventoryPage';

describe('Cart — Shopping Cart', () => {
  beforeEach(() => {
    cy.loginAsStandardUser();
  });

  // ─── Page Structure ──────────────────────────────────────────────────────────

  context('Page structure', () => {
    it('should display empty cart correctly', () => {
      CartPage.visit();
      CartPage.verifyOnCartPage();
      CartPage.verifyCartIsEmpty();
      CartPage.continueShoppingBtn.should('be.visible');
      CartPage.checkoutBtn.should('be.visible');
    });

    it('should display cart items with quantity, name, and price', () => {
      cy.addToCart('sauce-labs-backpack');
      CartPage.visit();
      CartPage.cartItems.first().within(() => {
        cy.get('.cart_quantity').should('have.text', '1');
        cy.get('.inventory_item_name').should('be.visible');
        cy.get('.inventory_item_price').should('be.visible');
        cy.get('[data-test^="remove"]').should('be.visible');
      });
    });
  });

  // ─── Item Persistence ────────────────────────────────────────────────────────

  context('Item persistence', () => {
    it('should show item added from inventory in cart', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      CartPage.visit();
      CartPage.verifyCartItemCount(1);
      CartPage.verifyItemInCart('Sauce Labs Backpack');
    });

    it('should show correct price for item in cart', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      CartPage.visit();
      CartPage.verifyItemPrice('Sauce Labs Backpack', '29.99');
    });

    it('should persist cart items after navigating away and back', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.addProductToCart('sauce-labs-bike-light');
      cy.visit('/inventory.html'); // navigate away
      CartPage.visit();
      CartPage.verifyCartItemCount(2);
    });

    it('should show correct count for multiple items', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.addProductToCart('sauce-labs-bike-light');
      InventoryPage.addProductToCart('sauce-labs-bolt-t-shirt');
      CartPage.visit();
      CartPage.verifyCartItemCount(3);
    });
  });

  // ─── Remove Items ────────────────────────────────────────────────────────────

  context('Removing items', () => {
    it('should remove an item from the cart', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      CartPage.visit();
      CartPage.removeItem('sauce-labs-backpack');
      CartPage.verifyCartIsEmpty();
      CartPage.cartBadge.should('not.exist');
    });

    it('should remove one of multiple items', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.addProductToCart('sauce-labs-bike-light');
      CartPage.visit();
      CartPage.removeItemByName('Sauce Labs Backpack');
      CartPage.verifyCartItemCount(1);
      CartPage.verifyItemInCart('Sauce Labs Bike Light');
      CartPage.verifyItemNotInCart('Sauce Labs Backpack');
    });

    it('should update badge count after removing from cart', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.addProductToCart('sauce-labs-bike-light');
      CartPage.visit();
      CartPage.removeItem('sauce-labs-backpack');
      CartPage.cartBadge.should('have.text', '1');
    });
  });

  // ─── Navigation ──────────────────────────────────────────────────────────────

  context('Navigation', () => {
    it('should navigate back to inventory via Continue Shopping', () => {
      CartPage.visit();
      CartPage.continueShopping();
      cy.url().should('include', '/inventory.html');
    });

    it('should navigate to checkout step one via Checkout button', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      CartPage.visit();
      CartPage.proceedToCheckout();
      cy.url().should('include', '/checkout-step-one.html');
    });

    it('should navigate to checkout even with empty cart', () => {
      CartPage.visit();
      CartPage.proceedToCheckout();
      cy.url().should('include', '/checkout-step-one.html');
    });
  });

  // ─── Item Quantities ─────────────────────────────────────────────────────────

  context('Item quantities', () => {
    it('should show quantity of 1 for each added item', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      CartPage.visit();
      CartPage.verifyItemQuantity('Sauce Labs Backpack', '1');
    });
  });
});
