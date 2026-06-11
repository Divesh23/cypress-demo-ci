/// <reference types="cypress" />

import CheckoutPage from '../pages/CheckoutPage';
import InventoryPage from '../pages/InventoryPage';
import CartPage from '../pages/CartPage';

describe('Checkout — Purchase Flow', () => {
  beforeEach(() => {
    cy.loginAsStandardUser();
    // Add a product so checkout is accessible
    InventoryPage.addProductToCart('sauce-labs-backpack');
    CartPage.visit();
    CartPage.proceedToCheckout();
  });

  // ─── Step One: Customer Information ──────────────────────────────────────────

  context('Step One — Customer Information', () => {
    it('should display checkout step one page', () => {
      CheckoutPage.verifyOnStepOne();
    });

    it('should display all required input fields', () => {
      CheckoutPage.firstNameInput.should('be.visible');
      CheckoutPage.lastNameInput.should('be.visible');
      CheckoutPage.postalCodeInput.should('be.visible');
      CheckoutPage.continueBtn.should('be.visible');
      CheckoutPage.cancelBtn.should('be.visible');
    });

    it('should show error when first name is missing', () => {
      CheckoutPage.fillInfo({ lastName: 'Doe', postalCode: '12345' });
      CheckoutPage.clickContinue();
      CheckoutPage.verifyErrorMessage('Error: First Name is required');
    });

    it('should show error when last name is missing', () => {
      CheckoutPage.fillInfo({ firstName: 'John', postalCode: '12345' });
      CheckoutPage.clickContinue();
      CheckoutPage.verifyErrorMessage('Error: Last Name is required');
    });

    it('should show error when postal code is missing', () => {
      CheckoutPage.fillInfo({ firstName: 'John', lastName: 'Doe' });
      CheckoutPage.clickContinue();
      CheckoutPage.verifyErrorMessage('Error: Postal Code is required');
    });

    it('should show error when all fields are empty', () => {
      CheckoutPage.clickContinue();
      CheckoutPage.verifyErrorMessage('Error: First Name is required');
    });

    it('should proceed to step two with valid information', () => {
      CheckoutPage.fillInfo({ firstName: 'John', lastName: 'Doe', postalCode: '12345' });
      CheckoutPage.clickContinue();
      CheckoutPage.verifyOnStepTwo();
    });

    it('should navigate back to cart when Cancel is clicked', () => {
      CheckoutPage.clickCancelStepOne();
      cy.url().should('include', '/cart.html');
    });

    it('should clear error when user starts typing after error', () => {
      CheckoutPage.clickContinue();
      CheckoutPage.verifyErrorMessage('Error: First Name is required');
      CheckoutPage.firstNameInput.type('J');
      // Error dismissal by clicking X
      CheckoutPage.errorMessage.find('.error-button').click();
      CheckoutPage.errorMessage.should('not.exist');
    });
  });

  // ─── Step Two: Order Overview ─────────────────────────────────────────────────

  context('Step Two — Order Overview', () => {
    beforeEach(() => {
      CheckoutPage.fillInfo({ firstName: 'John', lastName: 'Doe', postalCode: '12345' });
      CheckoutPage.clickContinue();
    });

    it('should display checkout step two page', () => {
      CheckoutPage.verifyOnStepTwo();
    });

    it('should display the ordered item', () => {
      CheckoutPage.orderItems.should('have.length.gte', 1);
      cy.contains('.inventory_item_name', 'Sauce Labs Backpack').should('be.visible');
    });

    it('should display item total, tax, and total amount', () => {
      CheckoutPage.itemTotal.should('be.visible');
      CheckoutPage.taxAmount.should('be.visible');
      CheckoutPage.totalAmount.should('be.visible');
    });

    it('should show correct item subtotal for Sauce Labs Backpack ($29.99)', () => {
      CheckoutPage.verifyItemTotalContains('29.99');
    });

    it('should calculate total = subtotal + tax', () => {
      CheckoutPage.getItemTotal().then((subtotal) => {
        CheckoutPage.getTaxAmount().then((tax) => {
          CheckoutPage.getTotalAmount().then((total) => {
            expect(total).to.be.closeTo(subtotal + tax, 0.01);
          });
        });
      });
    });

    it('should navigate back to inventory when Cancel is clicked on step two', () => {
      CheckoutPage.clickCancelStepTwo();
      cy.url().should('include', '/inventory.html');
    });

    it('should proceed to confirmation when Finish is clicked', () => {
      CheckoutPage.clickFinish();
      CheckoutPage.verifyOnComplete();
    });
  });

  // ─── Step Three: Order Confirmation ──────────────────────────────────────────

  context('Step Three — Order Confirmation', () => {
    beforeEach(() => {
      CheckoutPage.fillInfo({ firstName: 'John', lastName: 'Doe', postalCode: '12345' });
      CheckoutPage.clickContinue();
      CheckoutPage.clickFinish();
    });

    it('should display the confirmation page', () => {
      CheckoutPage.verifyOnComplete();
    });

    it('should display the thank you message', () => {
      CheckoutPage.verifyOrderConfirmation();
    });

    it('should display the pony express image', () => {
      CheckoutPage.ponyExpressImg.should('be.visible');
    });

    it('should display the confirmation text', () => {
      CheckoutPage.confirmationText.should('contain.text', 'Your order has been dispatched');
    });

    it('should navigate back to inventory when Back Home is clicked', () => {
      CheckoutPage.clickBackHome();
      cy.url().should('include', '/inventory.html');
    });

    it('should have an empty cart after completing order', () => {
      CheckoutPage.clickBackHome();
      CheckoutPage.cartBadge.should('not.exist');
    });
  });

  // ─── Data-driven validation ───────────────────────────────────────────────────

  context('Data-driven form validation', () => {
    const invalidCases = [
      { firstName: '',      lastName: 'Doe',   postalCode: '12345', error: 'Error: First Name is required' },
      { firstName: 'John',  lastName: '',       postalCode: '12345', error: 'Error: Last Name is required' },
      { firstName: 'John',  lastName: 'Doe',   postalCode: '',      error: 'Error: Postal Code is required' },
    ];

    invalidCases.forEach(({ firstName, lastName, postalCode, error }) => {
      it(`should show: "${error}"`, () => {
        CheckoutPage.fillInfo({ firstName, lastName, postalCode });
        CheckoutPage.clickContinue();
        CheckoutPage.verifyErrorMessage(error);
      });
    });
  });
});
