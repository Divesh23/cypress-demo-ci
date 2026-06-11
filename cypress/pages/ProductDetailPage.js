const BasePage = require('./BasePage');

/**
 * ProductDetailPage — covers /inventory-item.html
 */
class ProductDetailPage extends BasePage {
  // ─── Selectors ──────────────────────────────────────────────────────────────
  get backButton()          { return cy.get('[data-test="back-to-products"]'); }
  get productName()         { return cy.get('[data-test="inventory-item-name"]'); }
  get productDescription()  { return cy.get('[data-test="inventory-item-desc"]'); }
  get productPrice()        { return cy.get('[data-test="inventory-item-price"]'); }
  get productImage()        { return cy.get('.inventory_details_img'); }
  get addToCartButton()     { return cy.get('[data-test^="add-to-cart"]'); }
  get removeButton()        { return cy.get('[data-test^="remove"]'); }

  // ─── Actions ────────────────────────────────────────────────────────────────

  goBack() {
    this.backButton.click();
    return this;
  }

  addToCart() {
    this.addToCartButton.click();
    return this;
  }

  removeFromCart() {
    this.removeButton.click();
    return this;
  }

  // ─── Assertions ─────────────────────────────────────────────────────────────

  verifyOnDetailPage() {
    cy.url().should('include', '/inventory-item.html');
    this.productName.should('be.visible');
    this.productPrice.should('be.visible');
    this.productImage.should('be.visible');
    return this;
  }

  verifyProductName(name) {
    this.productName.should('have.text', name);
    return this;
  }

  verifyProductPrice(price) {
    this.productPrice.should('contain.text', String(price));
    return this;
  }

  verifyAddToCartVisible() {
    this.addToCartButton.should('be.visible');
    return this;
  }

  verifyRemoveVisible() {
    this.removeButton.should('be.visible');
    return this;
  }
}

module.exports = new ProductDetailPage();
