const { Given, When, Then, After, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('@playwright/test');
const { AutomationExercise } = require('../../../support/automation-exercise');

setDefaultTimeout(90000);

Given('a visitor opens Automation Exercise', async function () {
  this.browser = await chromium.launch({ headless: true });
  this.page = await this.browser.newPage();
  this.shop = new AutomationExercise(this.page);
  await this.shop.initialize();
  await this.shop.home();
});

When('the visitor registers a disposable account', async function () {
  await this.shop.register();
});
Then('the visitor is logged in', async function () {
  await this.shop.expectLoggedIn();
});
Then('the visitor can delete the account', async function () {
  await this.shop.deleteAccount();
});
When('the visitor logs out', async function () {
  await this.shop.logout();
});
When('the visitor logs in with the registered credentials', async function () {
  await this.shop.login();
});
Then('an invalid login is rejected', async function () {
  await this.shop.invalidLogin();
});
Then('the visitor can log out to the login page', async function () {
  await this.shop.logout();
});
Then('signup with the same email is rejected', async function () {
  await this.shop.duplicateSignup();
});
Then('the visitor can submit a contact form with an attachment', async function () {
  await this.shop.contact();
});
Then('the visitor can open the test cases page', async function () {
  await this.shop.testCases();
});
When('the visitor opens the products page', async function () {
  await this.shop.products();
});
Then('the first product shows its full details', async function () {
  await this.shop.details();
});
When('the visitor opens the first product', async function () {
  await this.shop.details();
});
Then('searching for {string} returns matching products', async function (term) {
  await this.shop.search(term);
});
When('the visitor opens the cart', async function () {
  await this.shop.cart();
});
Then('the visitor can subscribe to updates', async function () {
  await this.shop.subscribe();
});
When('the visitor adds two products to the cart', async function () {
  await this.shop.addTwo();
});
Then('the cart shows both products with correct prices and totals', async function () {
  await this.shop.expectTwo();
});
Then('adding quantity {int} gives the correct cart quantity and total', async function (quantity) {
  await this.shop.quantity(quantity);
});
When('the visitor adds a product and opens the cart', async function () {
  await this.shop.products();
  await this.shop.add(1);
  await this.shop.modalCart();
});
When('the visitor proceeds to checkout', async function () {
  await this.shop.checkout();
});
When('the visitor registers from checkout', async function () {
  await this.shop.registerAtCheckout();
});
Then('a simulated payment confirms the order', async function () {
  await this.shop.pay();
});
Then('removing the product leaves an empty cart', async function () {
  await this.shop.remove();
});
Then('the visitor can browse women and men categories', async function () {
  await this.shop.categories();
});
Then('the visitor can browse Polo and Biba brands', async function () {
  await this.shop.brands();
});
When('the visitor adds all search results to the cart', async function () {
  await this.shop.addSearchResults();
});
Then('the searched products remain in the cart', async function () {
  await this.shop.expectSearchCart();
});
Then('a product review can be submitted', async function () {
  await this.shop.review();
});
Then('a recommended product can be added to the cart', async function () {
  await this.shop.recommended();
});
Then('delivery and billing match the registered address', async function () {
  await this.shop.expectAddresses();
});
Then('the invoice can be downloaded and read', async function () {
  await this.shop.invoice();
});
When('the visitor scrolls to the subscription section', async function () {
  await this.shop.bottom();
});
Then('the scroll-up arrow returns to the top', async function () {
  await this.shop.top(true);
});
Then('scrolling without the arrow returns to the top', async function () {
  await this.shop.top(false);
});

After(async function ({ result }) {
  try {
    try {
      if (result?.status === Status.FAILED && this.page && !this.page.isClosed()) {
        await this.attach(await this.page.screenshot(), 'image/png');
      }
    } finally {
      if (this.shop) await this.shop.cleanup();
    }
  } finally {
    if (this.browser) await this.browser.close();
  }
});
