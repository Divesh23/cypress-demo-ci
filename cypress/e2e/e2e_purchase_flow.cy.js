/// <reference types="cypress" />

import LoginPage from '../pages/LoginPage';
import InventoryPage from '../pages/InventoryPage';
import CartPage from '../pages/CartPage';
import CheckoutPage from '../pages/CheckoutPage';

/**
 * Full end-to-end purchase flow tests.
 * These cover the critical happy path and key user journeys.
 */
describe('E2E — Complete Purchase Flows', () => {
  // ─── Single Item Purchase ─────────────────────────────────────────────────────

  describe('Happy path: Single item purchase', () => {
    it('should complete a full purchase from login to confirmation', () => {
      // 1. Login
      LoginPage.login(
        Cypress.env('standard_user'),
        Cypress.env('password')
      );
      cy.url().should('include', '/inventory.html');

      // 2. Add product
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.verifyCartBadge(1);

      // 3. View cart
      InventoryPage.goToCart();
      CartPage.verifyOnCartPage();
      CartPage.verifyCartItemCount(1);
      CartPage.verifyItemInCart('Sauce Labs Backpack');

      // 4. Proceed to checkout
      CartPage.proceedToCheckout();
      CheckoutPage.verifyOnStepOne();

      // 5. Fill info
      CheckoutPage.fillInfo({ firstName: 'John', lastName: 'Doe', postalCode: '94105' });
      CheckoutPage.clickContinue();
      CheckoutPage.verifyOnStepTwo();

      // 6. Verify order summary
      cy.contains('.inventory_item_name', 'Sauce Labs Backpack').should('be.visible');
      CheckoutPage.itemTotal.should('contain.text', '29.99');

      // 7. Finish
      CheckoutPage.clickFinish();
      CheckoutPage.verifyOnComplete();
      CheckoutPage.verifyOrderConfirmation();

      // 8. Return home — cart should be cleared
      CheckoutPage.clickBackHome();
      InventoryPage.verifyOnInventoryPage();
      InventoryPage.cartBadge.should('not.exist');
    });
  });

  // ─── Multi-Item Purchase ──────────────────────────────────────────────────────

  describe('Happy path: Multi-item purchase', () => {
    beforeEach(() => {
      cy.loginAsStandardUser();
    });

    it('should complete purchase with multiple items', () => {
      // Add 3 items
      InventoryPage.addProductToCart('sauce-labs-backpack');       // $29.99
      InventoryPage.addProductToCart('sauce-labs-bike-light');     // $9.99
      InventoryPage.addProductToCart('sauce-labs-bolt-t-shirt');   // $15.99
      InventoryPage.verifyCartBadge(3);

      // Cart
      InventoryPage.goToCart();
      CartPage.verifyCartItemCount(3);

      // Checkout
      CartPage.proceedToCheckout();
      CheckoutPage.fillInfo({ firstName: 'Jane', lastName: 'Smith', postalCode: '10001' });
      CheckoutPage.clickContinue();
      CheckoutPage.verifyOnStepTwo();

      // Verify subtotal
      CheckoutPage.getItemTotal().then((subtotal) => {
        expect(subtotal).to.be.closeTo(55.97, 0.01); // 29.99 + 9.99 + 15.99
      });

      // Verify math
      CheckoutPage.getItemTotal().then((sub) => {
        CheckoutPage.getTaxAmount().then((tax) => {
          CheckoutPage.getTotalAmount().then((total) => {
            expect(total).to.be.closeTo(sub + tax, 0.01);
          });
        });
      });

      // Finish
      CheckoutPage.clickFinish();
      CheckoutPage.verifyOnComplete();
      CheckoutPage.verifyOrderConfirmation();
    });

    it('should complete purchase after removing one item from cart', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.addProductToCart('sauce-labs-bike-light');
      InventoryPage.goToCart();

      // Remove one
      CartPage.removeItemByName('Sauce Labs Backpack');
      CartPage.verifyCartItemCount(1);
      CartPage.verifyItemInCart('Sauce Labs Bike Light');

      // Complete checkout
      CartPage.proceedToCheckout();
      CheckoutPage.fillInfo({ firstName: 'Bob', lastName: 'Test', postalCode: '90210' });
      CheckoutPage.clickContinue();
      CheckoutPage.verifyOnStepTwo();

      CheckoutPage.verifyItemTotalContains('9.99');
      CheckoutPage.clickFinish();
      CheckoutPage.verifyOnComplete();
    });
  });

  // ─── Navigation Flows ─────────────────────────────────────────────────────────

  describe('Navigation: Cart ↔ Inventory', () => {
    beforeEach(() => {
      cy.loginAsStandardUser();
    });

    it('should allow user to return to shopping from cart and add more items', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.goToCart();
      CartPage.verifyCartItemCount(1);

      // Continue shopping and add another
      CartPage.continueShopping();
      InventoryPage.verifyOnInventoryPage();
      InventoryPage.addProductToCart('sauce-labs-bike-light');
      InventoryPage.verifyCartBadge(2);

      // Back to cart
      InventoryPage.goToCart();
      CartPage.verifyCartItemCount(2);
    });
  });

  // ─── Checkout Abandonment ─────────────────────────────────────────────────────

  describe('Checkout abandonment', () => {
    beforeEach(() => {
      cy.loginAsStandardUser();
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.goToCart();
      CartPage.proceedToCheckout();
    });

    it('should preserve cart contents when cancelling checkout step one', () => {
      CheckoutPage.clickCancelStepOne();
      CartPage.verifyOnCartPage();
      CartPage.verifyCartItemCount(1);
    });

    it('should navigate to inventory when cancelling checkout step two', () => {
      CheckoutPage.fillInfo({ firstName: 'John', lastName: 'Doe', postalCode: '12345' });
      CheckoutPage.clickContinue();
      CheckoutPage.verifyOnStepTwo();
      CheckoutPage.clickCancelStepTwo();
      cy.url().should('include', '/inventory.html');
    });
  });

  // ─── Product Detail → Cart → Checkout ────────────────────────────────────────

  describe('Product detail to checkout', () => {
    beforeEach(() => {
      cy.loginAsStandardUser();
    });

    it('should allow adding from detail page and completing checkout', () => {
      InventoryPage.clickProductByName('Sauce Labs Fleece Jacket');

      cy.url().should('include', '/inventory-item.html');
      cy.get('[data-test^="add-to-cart"]').click();
      cy.get('.shopping_cart_badge').should('have.text', '1');

      InventoryPage.goToCart();
      CartPage.verifyItemInCart('Sauce Labs Fleece Jacket');

      CartPage.proceedToCheckout();
      CheckoutPage.fillInfo({ firstName: 'Alice', lastName: 'QA', postalCode: '00001' });
      CheckoutPage.clickContinue();

      CheckoutPage.verifyItemTotalContains('49.99');
      CheckoutPage.clickFinish();
      CheckoutPage.verifyOrderConfirmation();
    });
  });

  // ─── Sort → Purchase ──────────────────────────────────────────────────────────

  describe('Sort then purchase cheapest item', () => {
    beforeEach(() => {
      cy.loginAsStandardUser();
    });

    it('should sort by price low to high and purchase the cheapest item', () => {
      InventoryPage.sortBy('lohi');
      InventoryPage.verifySortedByPriceLowHigh();

      // Add the first (cheapest) item
      InventoryPage.addToCartButtons.first().click();
      InventoryPage.verifyCartBadge(1);

      InventoryPage.goToCart();
      CartPage.proceedToCheckout();
      CheckoutPage.fillInfo({ firstName: 'Cheap', lastName: 'Charlie', postalCode: '11111' });
      CheckoutPage.clickContinue();
      CheckoutPage.clickFinish();
      CheckoutPage.verifyOnComplete();
    });
  });
});
