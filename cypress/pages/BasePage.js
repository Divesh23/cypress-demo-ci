/**
 * BasePage — shared selectors and actions inherited by all page objects.
 */
class BasePage {
  // ─── Header / Nav ───────────────────────────────────────────────────────────
  get burgerMenuBtn()    { return cy.get('#react-burger-menu-btn'); }
  get burgerMenuClose()  { return cy.get('#react-burger-close-btn'); }
  get navAllItems()      { return cy.get('#inventory_sidebar_link'); }
  get navAbout()         { return cy.get('#about_sidebar_link'); }
  get navLogout()        { return cy.get('#logout_sidebar_link'); }
  get navResetAppState() { return cy.get('#reset_sidebar_link'); }
  get cartIcon()         { return cy.get('.shopping_cart_link'); }
  get cartBadge()        { return cy.get('.shopping_cart_badge'); }
  get pageTitle()        { return cy.get('.title'); }

  // ─── Actions ────────────────────────────────────────────────────────────────

  openMenu() {
    this.burgerMenuBtn.click();
    cy.get('.bm-menu-wrap').should('be.visible');
    return this;
  }

  closeMenu() {
    this.burgerMenuClose.click();
    return this;
  }

  goToCart() {
    this.cartIcon.click();
    return this;
  }

  logout() {
    this.openMenu();
    this.navLogout.click();
    return this;
  }

  resetAppState() {
    this.openMenu();
    this.navResetAppState.click();
    this.closeMenu();
    return this;
  }

  goToAllItems() {
    this.openMenu();
    this.navAllItems.click();
    return this;
  }

  getCartCount() {
    return cy.get('body').then(($body) => {
      if ($body.find('.shopping_cart_badge').length > 0) {
        return cy.get('.shopping_cart_badge').invoke('text').then(Number);
      }
      return cy.wrap(0);
    });
  }
}

module.exports = BasePage;
