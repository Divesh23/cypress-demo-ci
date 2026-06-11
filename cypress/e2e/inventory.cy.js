/// <reference types="cypress" />

import InventoryPage from '../pages/InventoryPage';
import ProductDetailPage from '../pages/ProductDetailPage';

describe('Inventory — Product Listing', () => {
  beforeEach(() => {
    cy.loginAsStandardUser();
  });

  // ─── Page Structure ──────────────────────────────────────────────────────────

  context('Page structure', () => {
    it('should display the inventory page correctly', () => {
      InventoryPage.verifyOnInventoryPage();
    });

    it('should display all 6 products', () => {
      InventoryPage.verifyProductCount(6);
    });

    it('should display each product with name, description, price, and image', () => {
      cy.get('.inventory_item').each(($item) => {
        cy.wrap($item).find('.inventory_item_name').should('be.visible');
        cy.wrap($item).find('.inventory_item_desc').should('be.visible');
        cy.wrap($item).find('.inventory_item_price').should('be.visible');
        cy.wrap($item).find('img.inventory_item_img').should('be.visible');
        cy.wrap($item).find('[data-test^="add-to-cart"]').should('be.visible');
      });
    });

    it('should show all prices formatted as currency', () => {
      InventoryPage.itemPrices.each(($price) => {
        expect($price.text()).to.match(/^\$\d+\.\d{2}$/);
      });
    });
  });

  // ─── Sorting ─────────────────────────────────────────────────────────────────

  context('Sorting', () => {
    it('should sort products A to Z by default', () => {
      InventoryPage.verifySortedByNameAZ();
    });

    it('should sort products Z to A', () => {
      InventoryPage.sortBy('za');
      InventoryPage.verifySortedByNameZA();
    });

    it('should sort products by price low to high', () => {
      InventoryPage.sortBy('lohi');
      InventoryPage.verifySortedByPriceLowHigh();
    });

    it('should sort products by price high to low', () => {
      InventoryPage.sortBy('hilo');
      InventoryPage.verifySortedByPriceHighLow();
    });
  });

  // ─── Add to Cart ─────────────────────────────────────────────────────────────

  context('Add to cart', () => {
    it('should add a product to cart from inventory', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.verifyCartBadge(1);
    });

    it('should change Add to Cart button to Remove after adding', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      cy.get('[data-test="remove-sauce-labs-backpack"]').should('be.visible');
      cy.get('[data-test="add-to-cart-sauce-labs-backpack"]').should('not.exist');
    });

    it('should add multiple products to cart', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.addProductToCart('sauce-labs-bike-light');
      InventoryPage.addProductToCart('sauce-labs-bolt-t-shirt');
      InventoryPage.verifyCartBadge(3);
    });

    it('should add all 6 products to cart', () => {
      InventoryPage.addAllProductsToCart();
      InventoryPage.verifyCartBadge(6);
    });
  });

  // ─── Remove from Cart ────────────────────────────────────────────────────────

  context('Remove from cart', () => {
    it('should remove a product from cart via inventory page', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.verifyCartBadge(1);
      InventoryPage.removeProductFromCart('sauce-labs-backpack');
      InventoryPage.verifyCartBadge(0);
    });

    it('should decrement cart badge when removing items', () => {
      InventoryPage.addProductToCart('sauce-labs-backpack');
      InventoryPage.addProductToCart('sauce-labs-bike-light');
      InventoryPage.verifyCartBadge(2);
      InventoryPage.removeProductFromCart('sauce-labs-backpack');
      InventoryPage.verifyCartBadge(1);
    });
  });

  // ─── Product Navigation ───────────────────────────────────────────────────────

  context('Product detail navigation', () => {
    it('should navigate to product detail page when clicking product name', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      ProductDetailPage.verifyOnDetailPage();
      ProductDetailPage.verifyProductName('Sauce Labs Backpack');
    });

    it('should navigate to product detail page when clicking product image', () => {
      cy.get('.inventory_item').first().find('img').click();
      ProductDetailPage.verifyOnDetailPage();
    });

    it('should navigate back to inventory from product detail', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      ProductDetailPage.goBack();
      InventoryPage.verifyOnInventoryPage();
    });

    it('should display correct price on detail page', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      ProductDetailPage.verifyProductPrice('29.99');
    });

    it('should add item to cart from product detail page', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      ProductDetailPage.addToCart();
      ProductDetailPage.verifyRemoveVisible();
      ProductDetailPage.cartBadge.should('have.text', '1');
    });
  });

  // ─── Cart Icon Navigation ────────────────────────────────────────────────────

  context('Cart icon', () => {
    it('should navigate to cart when clicking cart icon', () => {
      InventoryPage.goToCart();
      cy.url().should('include', '/cart.html');
    });

    it('should show no badge when cart is empty', () => {
      InventoryPage.cartBadge.should('not.exist');
    });
  });
});
