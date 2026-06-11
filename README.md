# SauceDemo Cypress Test Framework

A complete, production-ready Cypress E2E test framework for [SauceDemo (Swag Labs)](https://www.saucedemo.com/) — the industry-standard demo e-commerce app.

---

## 📁 Project Structure

```
saucedemo-cypress/
├── cypress/
│   ├── e2e/                          # Test specs
│   │   ├── login.cy.js               # Authentication tests (26 tests)
│   │   ├── inventory.cy.js           # Product listing tests (20 tests)
│   │   ├── cart.cy.js                # Shopping cart tests (16 tests)
│   │   ├── checkout.cy.js            # Checkout flow tests (18 tests)
│   │   ├── navigation.cy.js          # Menu & routing tests (7 tests)
│   │   └── e2e_purchase_flow.cy.js   # Full E2E journeys (10 tests)
│   │
│   ├── pages/                        # Page Object Models
│   │   ├── BasePage.js               # Shared selectors & actions
│   │   ├── LoginPage.js
│   │   ├── InventoryPage.js
│   │   ├── ProductDetailPage.js
│   │   ├── CartPage.js
│   │   └── CheckoutPage.js
│   │
│   ├── support/
│   │   ├── commands.js               # Custom Cypress commands
│   │   └── e2e.js                    # Global hooks & setup
│   │
│   └── fixtures/
│       ├── users.json                # Test user data
│       ├── products.json             # Product catalogue data
│       └── checkout.json            # Checkout test data
│
├── cypress.config.js                 # Cypress configuration
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Open Cypress Test Runner (interactive)

```bash
npm run cy:open
```

### 3. Run all tests headlessly

```bash
npm run cy:run
```

---

## 🧪 Test Coverage

| Area | File | Tests |
|------|------|-------|
| Login / Auth | `login.cy.js` | 26 |
| Inventory / Products | `inventory.cy.js` | 20 |
| Shopping Cart | `cart.cy.js` | 16 |
| Checkout | `checkout.cy.js` | 18 |
| Navigation | `navigation.cy.js` | 7 |
| E2E Purchase Flows | `e2e_purchase_flow.cy.js` | 10 |
| **Total** | | **~97** |

### Key scenarios covered

- ✅ Valid login with all supported user types
- ✅ Locked-out user, wrong password, empty field validation
- ✅ Route protection (unauthenticated redirects)
- ✅ All 4 sort orders (A→Z, Z→A, low→high, high→low)
- ✅ Add / remove products from inventory and cart
- ✅ Product detail page navigation
- ✅ Cart persistence across navigation
- ✅ Checkout form validation (all required fields)
- ✅ Total = subtotal + tax calculation
- ✅ Full happy-path single & multi-item purchases
- ✅ Checkout abandonment (cancel on step 1 & 2)
- ✅ Post-order cart clearing
- ✅ Burger menu (open/close, all links, reset app state)
- ✅ Logout

---

## 🎯 Running Specific Suites

```bash
# Individual spec files
npm run cy:run:login
npm run cy:run:inventory
npm run cy:run:cart
npm run cy:run:checkout
npm run cy:run:e2e

# Specific browser
npm run cy:run:chrome
npm run cy:run:firefox

# Headed (watch tests run)
npm run cy:run:headed
```

---

## 📊 Reports

This project uses [cypress-mochawesome-reporter](https://github.com/LironEr/cypress-mochawesome-reporter) for HTML reports with embedded screenshots on failure.

```bash
npm run cy:run        # Tests run and generate report automatically
# Report output: cypress/reports/html/index.html
```

---

## 🏗 Architecture

### Page Object Model (POM)

All page interactions are encapsulated in page objects under `cypress/pages/`. Each page exposes:
- **Getter selectors** — lazy Cypress element queries
- **Action methods** — chainable methods that perform interactions
- **Assertion methods** — reusable verification helpers

```js
// Example usage in a test
import InventoryPage from '../../pages/InventoryPage';
import CartPage from '../../pages/CartPage';

InventoryPage.addProductToCart('sauce-labs-backpack');
InventoryPage.verifyCartBadge(1);
InventoryPage.goToCart();
CartPage.verifyItemInCart('Sauce Labs Backpack');
```

### Custom Commands

Global commands in `cypress/support/commands.js`:

| Command | Description |
|---------|-------------|
| `cy.login(user, pass)` | Full UI login |
| `cy.loginSession(user, pass)` | Session-cached login (fast) |
| `cy.loginAsStandardUser()` | Standard user shorthand |
| `cy.addToCart(productId)` | Add by data-test ID |
| `cy.removeFromCart(productId)` | Remove by data-test ID |
| `cy.getCartCount()` | Returns badge number or 0 |
| `cy.fillCheckoutInfo(f, l, zip)` | Fill checkout form |
| `cy.resetApp()` | Reset via burger menu |
| `cy.sortInventory(option)` | Sort by `az`/`za`/`lohi`/`hilo` |

### cy.session — Fast Login

Tests use `cy.loginAsStandardUser()` which leverages `cy.session()` to cache the authenticated state. This means only the first test in a run performs a full login UI flow — subsequent tests restore the session instantly.

---

## 👥 Test Users

| Username | Password | Notes |
|----------|----------|-------|
| `standard_user` | `secret_sauce` | Normal user ✅ |
| `locked_out_user` | `secret_sauce` | Cannot login 🔒 |
| `problem_user` | `secret_sauce` | UI bugs present 🐛 |
| `performance_glitch_user` | `secret_sauce` | Slow page loads 🐢 |
| `error_user` | `secret_sauce` | Triggers errors ⚠️ |
| `visual_user` | `secret_sauce` | Visual testing 👁 |

---

## ⚙️ Configuration

All config lives in `cypress.config.js`. Key settings:

```js
baseUrl: 'https://www.saucedemo.com'
viewportWidth: 1280
viewportHeight: 800
defaultCommandTimeout: 8000
retries: { runMode: 2, openMode: 0 }
```

Environment variables (set via `cypress.env` or `--env` CLI flag):

```bash
cypress run --env standard_user=standard_user,password=secret_sauce
```

---

## 🔄 CI/CD Integration

### GitHub Actions example

```yaml
name: Cypress Tests
on: [push, pull_request]
jobs:
  cypress-run:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run cy:run
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: cypress-reports
          path: cypress/reports/
```

---

## 📝 Contributing

1. Follow the POM pattern — add new selectors/actions to the relevant page object
2. Use `cy.loginAsStandardUser()` (session-based) in `beforeEach` instead of full UI login
3. Group related tests inside `context()` blocks
4. Keep assertions in page objects when they are reusable; inline for one-off checks
5. Run `npm run cy:run` before opening a PR
