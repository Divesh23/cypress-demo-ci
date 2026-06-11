// ─────────────────────────────────────────────────────────────────────────────
// Global Support File — loaded before every spec
// ─────────────────────────────────────────────────────────────────────────────

import './commands';
import 'cypress-mochawesome-reporter/register';

// ─── Global hooks ─────────────────────────────────────────────────────────────

/**
 * Log the test name before each test for cleaner terminal output.
 */
beforeEach(function () {
  const testTitle = this.currentTest?.fullTitle();
  if (testTitle) {
    cy.log(`▶ ${testTitle}`);
  }
});

/**
 * Take a screenshot on test failure (in addition to Cypress default).
 */
afterEach(function () {
  if (this.currentTest?.state === 'failed') {
    const sanitized = (this.currentTest?.fullTitle() || 'unknown')
      .replace(/[^a-zA-Z0-9-_ ]/g, '')
      .replace(/\s+/g, '_')
      .slice(0, 100);
    cy.screenshot(`FAILED_${sanitized}`, { capture: 'fullPage' });
  }
});

// ─── Uncaught exception handling ──────────────────────────────────────────────
// SauceDemo may throw JS errors we don't want to fail unrelated tests
Cypress.on('uncaught:exception', (err) => {
  // Ignore cross-origin / third-party script errors
  if (err.message.includes('ResizeObserver loop')) return false;
  return true; // let other errors bubble up
});
