const BasePage = require('./BasePage');

/**
 * CartPage — covers /cart.html
 */
class CartPage extends BasePage {
  // ─── Selectors ──────────────────────────────────────────────────────────────
  get cartItems()           { return cy.get('.cart_item'); }
  get cartItemNames()       { return cy.get('.inventory_item_name'); }
  get cartItemPrices()      { return cy.get('.inventory_item_price'); }
  get cartItemQuantities()  { return cy.get('.cart_quantity'); }
  get continueShoppingBtn() { return cy.get('[data-test="continue-shopping"]'); }
  get checkoutBtn()         { return cy.get('[data-test="checkout"]'); }
  get removeButtons()       { return cy.get('[data-test^="remove"]'); }

  removeItemBtn(productId) {
    return cy.get(`[data-test="remove-${productId}"]`);
  }

  // ─── Actions ────────────────────────────────────────────────────────────────

  visit() {
    cy.visit('/cart.html');
    return this;
  }

  continueShopping() {
    this.continueShoppingBtn.click();
    return this;
  }

  proceedToCheckout() {
    this.checkoutBtn.click();
    return this;
  }

  removeItem(productId) {
    this.removeItemBtn(productId).click();
    return this;
  }

  removeItemByName(name) {
    cy.contains('.inventory_item_name', name)
      .parents('.cart_item')
      .within(() => {
        cy.get('[data-test^="remove"]').click();
      });
    return this;
  }

  // ─── Assertions ─────────────────────────────────────────────────────────────

  verifyOnCartPage() {
    cy.url().should('include', '/cart.html');
    this.pageTitle.should('have.text', 'Your Cart');
    return this;
  }

  verifyCartItemCount(count) {
    if (count === 0) {
      this.cartItems.should('not.exist');
    } else {
      this.cartItems.should('have.length', count);
    }
    return this;
  }

  verifyItemInCart(name) {
    this.cartItemNames.should('contain.text', name);
    return this;
  }

  verifyItemNotInCart(name) {
    this.cartItemNames.should('not.contain.text', name);
    return this;
  }

  verifyCartIsEmpty() {
    this.cartItems.should('not.exist');
    return this;
  }

  verifyItemPrice(name, price) {
    cy.contains('.inventory_item_name', name)
      .parents('.cart_item')
      .find('.inventory_item_price')
      .should('contain.text', String(price));
    return this;
  }

  verifyItemQuantity(name, qty) {
    cy.contains('.inventory_item_name', name)
      .parents('.cart_item')
      .find('.cart_quantity')
      .should('have.text', String(qty));
    return this;
  }
}

module.exports = new CartPage();
