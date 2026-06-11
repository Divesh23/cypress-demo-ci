const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://www.saucedemo.com',
    specPattern: 'cypress/e2e/**/*.cy.{js,ts}',
    supportFile: 'cypress/support/e2e.js',
    fixturesFolder: 'cypress/fixtures',
    screenshotsFolder: 'cypress/screenshots',
    videosFolder: 'cypress/videos',
    downloadsFolder: 'cypress/downloads',

    // Viewport
    viewportWidth: 1280,
    viewportHeight: 800,

    // Timeouts
    defaultCommandTimeout: 8000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    pageLoadTimeout: 30000,

    // Run settings
    retries: {
      runMode: 2,
      openMode: 0,
    },
    video: false,
    screenshotOnRunFailure: true,
    chromeWebSecurity: false,

    // Reporter
    reporter: 'cypress-mochawesome-reporter',
    reporterOptions: {
      charts: true,
      reportPageTitle: 'SauceDemo Test Report',
      embeddedScreenshots: true,
      inlineAssets: true,
      saveAllAttempts: false,
      reportDir: 'cypress/reports/html',
    },

    setupNodeEvents(on, config) {
      require('cypress-mochawesome-reporter/plugin')(on);

      // Environment-based config overrides
      const env = config.env.environment || 'production';
      console.log(`Running tests against environment: ${env}`);
      return config;
    },
  },

  env: {
    // Users — mirrors SauceDemo's test accounts
    standard_user: 'standard_user',
    locked_out_user: 'locked_out_user',
    problem_user: 'problem_user',
    performance_glitch_user: 'performance_glitch_user',
    error_user: 'error_user',
    visual_user: 'visual_user',
    password: 'secret_sauce',

    // URLs
    loginUrl: '/',
    inventoryUrl: '/inventory.html',
    cartUrl: '/cart.html',
    checkoutStepOneUrl: '/checkout-step-one.html',
    checkoutStepTwoUrl: '/checkout-step-two.html',
    checkoutCompleteUrl: '/checkout-complete.html',
  },
});
