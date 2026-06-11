const BasePage = require('./BasePage');

/**
 * CheckoutPage — covers all three checkout screens:
 *   - /checkout-step-one.html   (customer info)
 *   - /checkout-step-two.html   (order overview)
 *   - /checkout-complete.html   (confirmation)
 */
class CheckoutPage extends BasePage {
  // ─── Step One selectors ─────────────────────────────────────────────────────
  get firstNameInput()  { return cy.get('[data-test="firstName"]'); }
  get lastNameInput()   { return cy.get('[data-test="lastName"]'); }
  get postalCodeInput() { return cy.get('[data-test="postalCode"]'); }
  get continueBtn()     { return cy.get('[data-test="continue"]'); }
  get cancelBtn()       { return cy.get('[data-test="cancel"]'); }
  get errorMessage()    { return cy.get('[data-test="error"]'); }

  // ─── Step Two selectors ─────────────────────────────────────────────────────
  get orderItems()      { return cy.get('.cart_item'); }
  get itemTotal()       { return cy.get('.summary_subtotal_label'); }
  get taxAmount()       { return cy.get('.summary_tax_label'); }
  get totalAmount()     { return cy.get('.summary_total_label'); }
  get finishBtn()       { return cy.get('[data-test="finish"]'); }
  get cancelStep2Btn()  { return cy.get('[data-test="cancel"]'); }

  // ─── Complete selectors ──────────────────────────────────────────────────────
  get confirmationHeader() { return cy.get('.complete-header'); }
  get confirmationText()   { return cy.get('.complete-text'); }
  get ponyExpressImg()     { return cy.get('.pony_express'); }
  get backHomeBtn()        { return cy.get('[data-test="back-to-products"]'); }

  // ─── Actions — Step One ─────────────────────────────────────────────────────

  visitStepOne() {
    cy.visit('/checkout-step-one.html');
    return this;
  }

  fillCustomerInfo(firstName, lastName, postalCode) {
    if (firstName !== undefined) this.firstNameInput.clear().type(firstName || ' ').clear().type(firstName);
    if (lastName !== undefined)  this.lastNameInput.clear().type(lastName || ' ').clear().type(lastName);
    if (postalCode !== undefined) this.postalCodeInput.clear().type(postalCode || ' ').clear().type(postalCode);
    return this;
  }

  /**
   * Fill the info form safely, handling empty strings.
   */
  fillInfo({ firstName = '', lastName = '', postalCode = '' }) {
    this.firstNameInput.clear();
    if (firstName) this.firstNameInput.type(firstName);
    this.lastNameInput.clear();
    if (lastName) this.lastNameInput.type(lastName);
    this.postalCodeInput.clear();
    if (postalCode) this.postalCodeInput.type(postalCode);
    return this;
  }

  clickContinue() {
    this.continueBtn.click();
    return this;
  }

  clickCancelStepOne() {
    this.cancelBtn.click();
    return this;
  }

  // ─── Actions — Step Two ─────────────────────────────────────────────────────

  clickFinish() {
    this.finishBtn.click();
    return this;
  }

  clickCancelStepTwo() {
    this.cancelStep2Btn.click();
    return this;
  }

  // ─── Actions — Complete ──────────────────────────────────────────────────────

  clickBackHome() {
    this.backHomeBtn.click();
    return this;
  }

  // ─── Assertions ─────────────────────────────────────────────────────────────

  verifyOnStepOne() {
    cy.url().should('include', '/checkout-step-one.html');
    this.pageTitle.should('have.text', 'Checkout: Your Information');
    return this;
  }

  verifyOnStepTwo() {
    cy.url().should('include', '/checkout-step-two.html');
    this.pageTitle.should('have.text', 'Checkout: Overview');
    return this;
  }

  verifyOnComplete() {
    cy.url().should('include', '/checkout-complete.html');
    this.pageTitle.should('have.text', 'Checkout: Complete!');
    return this;
  }

  verifyErrorMessage(expectedText) {
    this.errorMessage
      .should('be.visible')
      .and('contain.text', expectedText);
    return this;
  }

  verifyOrderConfirmation() {
    this.confirmationHeader.should('have.text', 'Thank you for your order!');
    this.ponyExpressImg.should('be.visible');
    return this;
  }

  verifyItemTotalContains(amount) {
    this.itemTotal.should('contain.text', String(amount));
    return this;
  }

  verifyTotalAmountContains(amount) {
    this.totalAmount.should('contain.text', String(amount));
    return this;
  }

  /**
   * Get the numeric subtotal from the summary label.
   */
  getItemTotal() {
    return this.itemTotal.invoke('text').then((text) => {
      return parseFloat(text.replace(/[^0-9.]/g, ''));
    });
  }

  getTaxAmount() {
    return this.taxAmount.invoke('text').then((text) => {
      return parseFloat(text.replace(/[^0-9.]/g, ''));
    });
  }

  getTotalAmount() {
    return this.totalAmount.invoke('text').then((text) => {
      return parseFloat(text.replace(/[^0-9.]/g, ''));
    });
  }
}

module.exports = new CheckoutPage();
