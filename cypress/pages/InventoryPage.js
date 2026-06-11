const BasePage = require('./BasePage');

/**
 * InventoryPage — covers /inventory.html (product listing).
 */
class InventoryPage extends BasePage {
  // ─── Selectors ──────────────────────────────────────────────────────────────
  get inventoryContainer()  { return cy.get('.inventory_container'); }
  get inventoryItems()      { return cy.get('.inventory_item'); }
  get sortDropdown()        { return cy.get('[data-test="product-sort-container"]'); }
  get itemNames()           { return cy.get('.inventory_item_name'); }
  get itemPrices()          { return cy.get('.inventory_item_price'); }
  get addToCartButtons()    { return cy.get('[data-test^="add-to-cart"]'); }
  get removeButtons()       { return cy.get('[data-test^="remove"]'); }

  // ─── Dynamic selectors ──────────────────────────────────────────────────────

  /**
   * Add-to-cart button for a specific product by its data-test suffix.
   * @param {string} productId  e.g. 'sauce-labs-backpack'
   */
  addToCartBtn(productId) {
    return cy.get(`[data-test="add-to-cart-${productId}"]`);
  }

  removeBtn(productId) {
    return cy.get(`[data-test="remove-${productId}"]`);
  }

  itemByName(name) {
    return cy.contains('.inventory_item_name', name)
      .parents('.inventory_item');
  }

  // ─── Actions ────────────────────────────────────────────────────────────────

  visit() {
    cy.visit('/inventory.html');
    return this;
  }

  sortBy(option) {
    this.sortDropdown.select(option);
    return this;
  }

  addProductToCart(productId) {
    this.addToCartBtn(productId).click();
    return this;
  }

  removeProductFromCart(productId) {
    this.removeBtn(productId).click();
    return this;
  }

  addProductToCartByName(name) {
    this.itemByName(name).within(() => {
      cy.get('[data-test^="add-to-cart"]').click();
    });
    return this;
  }

  clickProductByName(name) {
    cy.contains('.inventory_item_name', name).click();
    return this;
  }

  addAllProductsToCart() {
    this.addToCartButtons.each(($btn) => cy.wrap($btn).click());
    return this;
  }

  // ─── Assertions ─────────────────────────────────────────────────────────────

  verifyOnInventoryPage() {
    cy.url().should('include', '/inventory.html');
    this.inventoryContainer.should('be.visible');
    this.pageTitle.should('have.text', 'Products');
    return this;
  }

  verifyProductCount(count) {
    this.inventoryItems.should('have.length', count);
    return this;
  }

  verifyCartBadge(count) {
    if (count === 0) {
      this.cartBadge.should('not.exist');
    } else {
      this.cartBadge.should('be.visible').and('have.text', String(count));
    }
    return this;
  }

  verifySortedByNameAZ() {
    this.itemNames.then(($names) => {
      const names = [...$names].map((el) => el.innerText);
      const sorted = [...names].sort();
      expect(names).to.deep.equal(sorted);
    });
    return this;
  }

  verifySortedByNameZA() {
    this.itemNames.then(($names) => {
      const names = [...$names].map((el) => el.innerText);
      const sorted = [...names].sort().reverse();
      expect(names).to.deep.equal(sorted);
    });
    return this;
  }

  verifySortedByPriceLowHigh() {
    this.itemPrices.then(($prices) => {
      const prices = [...$prices].map((el) => parseFloat(el.innerText.replace('$', '')));
      const sorted = [...prices].sort((a, b) => a - b);
      expect(prices).to.deep.equal(sorted);
    });
    return this;
  }

  verifySortedByPriceHighLow() {
    this.itemPrices.then(($prices) => {
      const prices = [...$prices].map((el) => parseFloat(el.innerText.replace('$', '')));
      const sorted = [...prices].sort((a, b) => b - a);
      expect(prices).to.deep.equal(sorted);
    });
    return this;
  }
}

module.exports = new InventoryPage();
