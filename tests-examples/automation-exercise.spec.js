const { test: base } = require('@playwright/test');
const { AutomationExercise } = require('../support/automation-exercise');

const test = base.extend({
  shop: async ({ page }, use) => {
    const shop = new AutomationExercise(page);
    try {
      await shop.initialize();
      await shop.home();
      await use(shop);
    } finally {
      await shop.cleanup();
    }
  },
});

test.describe('Automation Exercise', () => {
  test.describe.configure({ mode: 'default', timeout: 180000 });

  test.describe('Account @account', () => {
    test('TC01 Register user', async ({ shop }) => {
      await shop.register();
      await shop.expectLoggedIn();
      await shop.deleteAccount();
    });

    test('TC02 Login with correct credentials', async ({ shop }) => {
      await shop.register();
      await shop.logout();
      await shop.login();
      await shop.deleteAccount();
    });

    test('TC03 Login with incorrect credentials', async ({ shop }) => {
      await shop.invalidLogin();
    });

    test('TC04 Logout user', async ({ shop }) => {
      await shop.register();
      await shop.logout();
    });

    test('TC05 Register with existing email', async ({ shop }) => {
      await shop.register();
      await shop.logout();
      await shop.duplicateSignup();
    });
  });

  test.describe('Navigation @navigation', () => {
    test('TC06 Contact us form', async ({ shop }) => {
      await shop.contact();
    });

    test('TC07 Test cases page', async ({ shop }) => {
      await shop.testCases();
    });

    test('TC25 Scroll up using arrow', async ({ shop }) => {
      await shop.bottom();
      await shop.top(true);
    });

    test('TC26 Scroll up without arrow', async ({ shop }) => {
      await shop.bottom();
      await shop.top(false);
    });
  });

  test.describe('Products @products', () => {
    test('TC08 Products and product details', async ({ shop }) => {
      await shop.products();
      await shop.details();
    });

    test('TC09 Search product', async ({ shop }) => {
      await shop.products();
      await shop.search('top');
    });

    test('TC18 Category products', async ({ shop }) => {
      await shop.categories();
    });

    test('TC19 Brand products', async ({ shop }) => {
      await shop.products();
      await shop.brands();
    });

    test('TC21 Add review', async ({ shop }) => {
      await shop.products();
      await shop.details();
      await shop.review();
    });
  });

  test.describe('Cart @cart', () => {
    test('TC10 Subscription on home page', async ({ shop }) => {
      await shop.subscribe();
    });

    test('TC11 Subscription on cart page', async ({ shop }) => {
      await shop.cart();
      await shop.subscribe();
    });

    test('TC12 Add products to cart', async ({ shop }) => {
      await shop.products();
      await shop.addTwo();
      await shop.expectTwo();
    });

    test('TC13 Product quantity in cart', async ({ shop }) => {
      await shop.products();
      await shop.details();
      await shop.quantity(4);
    });

    test('TC17 Remove product from cart', async ({ shop }) => {
      await shop.products();
      await shop.add(1);
      await shop.modalCart();
      await shop.remove();
    });

    test('TC20 Search products and retain cart after login', async ({ shop }) => {
      await shop.register();
      await shop.logout();
      await shop.products();
      await shop.search('top');
      await shop.addSearchResults();
      await shop.login();
      await shop.cart();
      await shop.expectSearchCart();
    });

    test('TC22 Add recommended item', async ({ shop }) => {
      await shop.recommended();
    });
  });

  test.describe('Checkout @checkout', () => {
    test('TC14 Place order registering during checkout', async ({ shop }) => {
      await shop.products();
      await shop.add(1);
      await shop.modalCart();
      await shop.checkout();
      await shop.registerAtCheckout();
      await shop.pay();
    });

    test('TC15 Place order registering before checkout', async ({ shop }) => {
      await shop.register();
      await shop.products();
      await shop.add(1);
      await shop.modalCart();
      await shop.checkout();
      await shop.pay();
    });

    test('TC16 Place order logging in before checkout', async ({ shop }) => {
      await shop.register();
      await shop.logout();
      await shop.login();
      await shop.products();
      await shop.add(1);
      await shop.modalCart();
      await shop.checkout();
      await shop.pay();
    });

    test('TC23 Address details at checkout', async ({ shop }) => {
      await shop.register();
      await shop.products();
      await shop.add(1);
      await shop.modalCart();
      await shop.checkout();
      await shop.expectAddresses();
    });

    test('TC24 Download invoice after purchase', async ({ shop }) => {
      await shop.products();
      await shop.add(1);
      await shop.modalCart();
      await shop.checkout();
      await shop.registerAtCheckout();
      await shop.pay();
      await shop.invoice();
    });
  });
});
