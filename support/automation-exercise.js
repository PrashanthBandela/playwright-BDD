// @ts-check
const { randomUUID } = require('node:crypto');
const { setTimeout: delay } = require('node:timers/promises');
const { expect } = require('@playwright/test');

const BASE_URL = 'https://automationexercise.com';

class AutomationExercise {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.email = `pw-${randomUUID()}@example.com`;
    this.password = `Test-${randomUUID()}`;
    this.name = 'Automation User';
    this.accountPending = false;
    this.accountCreated = false;
    this.orderTotal = '';
    /** @type {string[]} */
    this.cartIds = [];
  }

  async initialize() {
    this.page.setDefaultTimeout(15000);
    this.page.setDefaultNavigationTimeout(45000);
    await this.page.route(/^https?:\/\/(?:[^/]+\.)?(?:doubleclick\.net|googlesyndication\.com|googleadservices\.com)\//,
      route => route.abort());
    await this.page.addLocatorHandler(this.page.locator('.fc-consent-root .fc-dialog:visible').first(), async () => {
      const reject = this.page.getByRole('button', { name: /^(Reject all|Do not consent|Reject optional)$/ }).first();
      if (await reject.isVisible()) {
        await reject.click();
      } else {
        await this.page.getByRole('button', { name: 'Manage options', exact: true }).click();
        const choices = this.page.locator('.fc-consent-root input[type="checkbox"]:visible');
        for (const choice of await choices.all()) {
          await choice.uncheck();
        }
        await this.page.getByRole('button', { name: 'Confirm choices', exact: true }).click();
      }
    });
  }

  /** @param {string} path */
  async open(path) {
    const response = await this.page.goto(`${BASE_URL}${path}`, { waitUntil: 'domcontentloaded' });
    await this.assertSiteAvailable(response);
  }

  /** @param {import('@playwright/test').Response | null} response */
  async assertSiteAvailable(response) {
    const text = await this.page.locator('body').innerText();
    if (/please wait while your request is being verified/i.test(text)) {
      throw new Error('Automation Exercise is showing a request verification page; the test cannot proceed.');
    }
    if (/queue full|website is under heavy load/i.test(text)) {
      throw new Error('Automation Exercise is unavailable: the server queue is full.');
    }
    if (response && response.status() >= 400) {
      throw new Error(`Automation Exercise returned HTTP ${response.status()} for ${new URL(response.url()).pathname}.`);
    }
    if (/web server is returning an unknown error/i.test(text)) {
      throw new Error('Automation Exercise is unavailable: the web server returned an unknown error.');
    }
  }

  async home() {
    await this.open('/');
    await expect(this.page.locator('header a[href="/products"]')).toBeVisible();
  }

  async products() {
    await this.page.locator('header a[href="/products"]').click();
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.getByRole('heading', { name: 'All Products', exact: true })).toBeVisible();
  }

  async loginPage() {
    await this.page.locator('header a[href="/login"]').click();
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.getByRole('heading', { name: 'Login to your account' })).toBeVisible();
  }

  async register() {
    await this.loginPage();
    await this.completeRegistration();
  }

  async completeRegistration() {
    await this.page.locator('[data-qa="signup-name"]').fill(this.name);
    await this.page.locator('[data-qa="signup-email"]').fill(this.email);
    await this.page.locator('[data-qa="signup-button"]').click();
    await expect(this.page.getByText('Enter Account Information', { exact: true })).toBeVisible();
    await this.page.locator('#id_gender1').check();
    await this.page.locator('#password').fill(this.password);
    await this.page.locator('#days').selectOption('10');
    await this.page.locator('#months').selectOption('5');
    await this.page.locator('#years').selectOption('1990');
    await this.page.locator('#newsletter').check();
    await this.page.locator('#optin').check();
    await this.page.locator('#first_name').fill('Automation');
    await this.page.locator('#last_name').fill('User');
    await this.page.locator('#company').fill('Test Company');
    await this.page.locator('#address1').fill('100 Test Street');
    await this.page.locator('#address2').fill('Suite 2');
    await this.page.locator('#country').selectOption('Canada');
    await this.page.locator('#state').fill('Ontario');
    await this.page.locator('#city').fill('Toronto');
    await this.page.locator('#zipcode').fill('M5V 2T6');
    await this.page.locator('#mobile_number').fill('4165550100');
    this.accountPending = true;
    await this.page.locator('[data-qa="create-account"]').click();
    await expect(this.page.locator('[data-qa="account-created"]')).toHaveText('Account Created!');
    this.accountCreated = true;
    await this.page.locator('[data-qa="continue-button"]').click();
    await this.expectLoggedIn();
  }

  async expectLoggedIn() {
    await expect(this.page.locator('header')).toContainText(`Logged in as ${this.name}`);
  }

  async login() {
    await this.loginPage();
    await this.page.locator('[data-qa="login-email"]').fill(this.email);
    await this.page.locator('[data-qa="login-password"]').fill(this.password);
    await this.page.locator('[data-qa="login-button"]').click();
    await this.expectLoggedIn();
  }

  async logout() {
    /** @type {import('@playwright/test').Response | null} */
    let response = null;
    /** @param {import('@playwright/test').Response} current */
    const captureResponse = current => {
      if (current.request().isNavigationRequest() && current.frame() === this.page.mainFrame()) {
        response = current;
      }
    };
    this.page.on('response', captureResponse);
    try {
      await this.page.locator('header a[href="/logout"]').click();
      await this.page.waitForLoadState('domcontentloaded');
      await this.assertSiteAvailable(response);
      await expect(this.page).toHaveURL(`${BASE_URL}/login`);
      await expect(this.page.getByRole('heading', { name: 'Login to your account' })).toBeVisible();
    } finally {
      this.page.removeListener('response', captureResponse);
    }
  }

  async invalidLogin() {
    await this.loginPage();
    await this.page.locator('[data-qa="login-email"]').fill(this.email);
    await this.page.locator('[data-qa="login-password"]').fill('incorrect-password');
    await this.page.locator('[data-qa="login-button"]').click();
    await expect(this.page.locator('form[action="/login"]')).toContainText('Your email or password is incorrect!');
  }

  async duplicateSignup() {
    await this.page.locator('[data-qa="signup-name"]').fill('Duplicate User');
    await this.page.locator('[data-qa="signup-email"]').fill(this.email);
    await this.page.locator('[data-qa="signup-button"]').click();
    await expect(this.page.locator('form[action="/signup"]')).toContainText('Email Address already exist!');
  }

  async deleteAccount() {
    await this.page.locator('header a[href="/delete_account"]').click();
    await expect(this.page.locator('[data-qa="account-deleted"]')).toHaveText('Account Deleted!');
    this.accountPending = false;
    this.accountCreated = false;
  }

  async cleanup() {
    if (!this.accountPending) return;
    const remove = () => this.page.request.delete(`${BASE_URL}/api/deleteAccount`, {
      form: { email: this.email, password: this.password }, timeout: 15000,
    });
    let response = await remove();
    for (let attempt = 1; attempt < 3 && (response.status() === 429 || response.status() >= 500); attempt++) {
      console.warn(`Account cleanup returned HTTP ${response.status()}; retrying (${attempt}/2).`);
      await delay(attempt * 1000);
      response = await remove();
    }
    expect(response.ok(), `Account cleanup HTTP ${response.status()}`).toBeTruthy();
    const result = await response.json();
    if (!this.accountCreated && result.responseCode === 404) {
      console.warn('Registration did not complete; the disposable account does not exist.');
    } else {
      expect(result.responseCode, 'Disposable account must be deleted').toBe(200);
      expect(result.message).toBe('Account deleted!');
    }
    this.accountPending = false;
  }

  async contact() {
    await this.page.locator('header a[href="/contact_us"]').click();
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.getByRole('heading', { name: 'Get In Touch' })).toBeVisible();
    await this.page.locator('[data-qa="name"]').fill(this.name);
    await this.page.locator('[data-qa="email"]').fill(this.email);
    await this.page.locator('[data-qa="subject"]').fill('Automation exercise test');
    await this.page.locator('[data-qa="message"]').fill('Test submission from the browser automation suite.');
    await this.page.locator('input[name="upload_file"]').setInputFiles({
      name: 'test-attachment.txt', mimeType: 'text/plain', buffer: Buffer.from('Automation exercise attachment'),
    });
    this.page.once('dialog', dialog => dialog.accept());
    await this.page.locator('[data-qa="submit-button"]').click();
    await expect(this.page.locator('.contact-form .status')).toHaveText('Success! Your details have been submitted successfully.');
    await this.page.locator('#form-section a[href="/"]').click();
    await expect(this.page.locator('header a[href="/products"]')).toBeVisible();
  }

  async testCases() {
    await this.page.locator('header a[href="/test_cases"]').click();
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page).toHaveURL(`${BASE_URL}/test_cases`);
    await expect(this.page.locator('h2.title')).toHaveText('Test Cases');
  }

  /** @param {number} id */
  async details(id = 1) {
    await this.page.locator(`a[href="/product_details/${id}"]`).first().click();
    await this.page.waitForLoadState('domcontentloaded');
    const info = this.page.locator('.product-information');
    await expect(info).toBeVisible();
    for (const text of ['Blue Top', 'Category:', 'Rs.', 'Availability:', 'Condition:', 'Brand:']) {
      await expect(info).toContainText(text);
    }
  }

  /** @param {string} term */
  async search(term) {
    await this.page.locator('#search_product').fill(term);
    await this.page.locator('#submit_search').click();
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.getByRole('heading', { name: 'Searched Products' })).toBeVisible();
    await expect(this.page.locator('#search_product')).toHaveValue(term);
    const names = this.page.locator('.features_items .productinfo p');
    await expect(names.first()).toBeVisible();
    expect((await names.allTextContents()).some(name => name.toLowerCase().includes(term.toLowerCase())),
      'Search should include a product matching the term').toBeTruthy();
  }

  async cart() {
    await this.page.locator('header a[href="/view_cart"]').click();
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page).toHaveURL(`${BASE_URL}/view_cart`);
  }

  async subscribe() {
    await this.bottom();
    await this.page.locator('#susbscribe_email').fill(this.email);
    await this.page.locator('#subscribe').click();
    await expect(this.page.locator('#success-subscribe')).toContainText('You have been successfully subscribed!');
  }

  /** @param {number|string} id */
  async add(id) {
    await this.page.locator(`.productinfo a.add-to-cart[data-product-id="${id}"]`).click();
    await expect(this.page.locator('#cartModal')).toBeVisible();
    await expect(this.page.locator('#cartModal')).toContainText('Your product has been added to cart.');
  }

  async continueShopping() {
    await this.page.getByRole('button', { name: 'Continue Shopping' }).click();
    await expect(this.page.locator('#cartModal')).toBeHidden();
  }

  async modalCart() {
    await this.page.locator('#cartModal').getByRole('link', { name: 'View Cart' }).click();
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.locator('#cart_info_table')).toBeVisible();
  }

  async addTwo() {
    await this.add(1);
    await this.continueShopping();
    await this.add(2);
    await this.modalCart();
  }

  async expectTwo() {
    await expect(this.page.locator('#cart_info_table tbody tr')).toHaveCount(2);
    for (const [id, name] of [[1, 'Blue Top'], [2, 'Men Tshirt']]) {
      const row = this.page.locator(`#product-${id}`);
      await expect(row).toContainText(String(name));
      await expect(row.locator('.cart_quantity button')).toHaveText('1');
      const price = (await row.locator('.cart_price').innerText()).trim();
      expect(price).toMatch(/^Rs\.\s*\d+/);
      await expect(row.locator('.cart_total')).toHaveText(price);
    }
  }

  /** @param {number} quantity */
  async quantity(quantity) {
    await this.page.locator('#quantity').fill(String(quantity));
    await this.page.locator('button.cart').click();
    await this.modalCart();
    await expect(this.page.locator('#product-1 .cart_quantity button')).toHaveText(String(quantity));
    const row = this.page.locator('#product-1');
    const total = (await row.locator('.cart_total').innerText()).match(/\d+/);
    const amount = (await row.locator('.cart_price').innerText()).match(/\d+/);
    expect(total).not.toBeNull();
    expect(amount).not.toBeNull();
    expect(Number(total?.[0])).toBe(Number(amount?.[0]) * quantity);
  }

  async checkout() {
    await this.page.getByText('Proceed To Checkout', { exact: true }).click();
  }

  async registerAtCheckout() {
    await this.page.locator('#checkoutModal').getByRole('link', { name: 'Register / Login' }).click();
    await this.page.waitForLoadState('domcontentloaded');
    await this.completeRegistration();
    await this.cart();
    await this.checkout();
  }

  async expectAddresses() {
    for (const id of ['address_delivery', 'address_invoice']) {
      const address = this.page.locator(`#${id}`);
      for (const text of ['Automation User', 'Test Company', '100 Test Street', 'Suite 2', 'Toronto Ontario M5V 2T6', 'Canada', '4165550100']) {
        await expect(address).toContainText(text);
      }
    }
    await expect(this.page.locator('#cart_info tbody tr').first()).toContainText('Blue Top');
  }

  async pay() {
    await this.expectAddresses();
    this.orderTotal = (await this.page.locator('#cart_info .cart_total_price').last().innerText()).replace(/[^\d]/g, '');
    expect(this.orderTotal).toMatch(/^\d+$/);
    await this.page.locator('textarea[name="message"]').fill('Simulated order from the automation test suite.');
    await this.page.getByRole('link', { name: 'Place Order', exact: true }).click();
    await this.page.locator('[data-qa="name-on-card"]').fill(this.name);
    await this.page.locator('[data-qa="card-number"]').fill('4111111111111111');
    await this.page.locator('[data-qa="cvc"]').fill('123');
    await this.page.locator('[data-qa="expiry-month"]').fill('12');
    await this.page.locator('[data-qa="expiry-year"]').fill(String(new Date().getFullYear() + 2));
    await this.page.locator('[data-qa="pay-button"]').click();
    await expect(this.page.locator('[data-qa="order-placed"]')).toHaveText('Order Placed!');
    await expect(this.page.getByText('Congratulations! Your order has been confirmed!')).toBeVisible();
  }

  async invoice() {
    /** @type {import('@playwright/test').Response | null} */
    let response = null;
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let timer;
    /** @param {import('@playwright/test').Response} current */
    const onResponse = current => {
      if (current.request().isNavigationRequest() && current.frame() === this.page.mainFrame()) {
        response = current;
      }
    };
    /** @type {((download: import('@playwright/test').Download) => void) | undefined} */
    let onDownload;
    /** @type {((frame: import('@playwright/test').Frame) => void) | undefined} */
    let onNavigation;
    let outcome;
    try {
      /** @type {Promise<{download: import('@playwright/test').Download | null}>} */
      const event = new Promise((resolve, reject) => {
        onDownload = download => resolve({ download });
        onNavigation = frame => {
          if (frame === this.page.mainFrame()) resolve({ download: null });
        };
        this.page.on('download', onDownload);
        this.page.on('framenavigated', onNavigation);
        this.page.on('response', onResponse);
        timer = setTimeout(() => reject(new Error('Invoice did not download or open within 30 seconds.')), 30000);
      });
      [outcome] = await Promise.all([
        event,
        this.page.getByRole('link', { name: 'Download Invoice' }).click(),
      ]);
    } finally {
      clearTimeout(timer);
      if (onDownload) this.page.removeListener('download', onDownload);
      if (onNavigation) this.page.removeListener('framenavigated', onNavigation);
      this.page.removeListener('response', onResponse);
    }
    let content;
    if (outcome.download) {
      const download = outcome.download;
      expect(await download.failure()).toBeNull();
      const stream = await download.createReadStream();
      if (!stream) throw new Error('Invoice download returned no content stream');
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      content = Buffer.concat(chunks).toString('utf8');
    } else {
      await this.page.waitForLoadState('domcontentloaded');
      await this.assertSiteAvailable(response);
      content = await this.page.locator('body').innerText();
    }
    expect(content).toContain('Automation User');
    expect(content).toContain(`Your total purchase amount is ${this.orderTotal}.`);
  }

  async remove() {
    await expect(this.page.locator('#cart_info_table tbody tr')).toHaveCount(1);
    await this.page.locator('a.cart_quantity_delete').click();
    await expect(this.page.locator('#cart_info_table tbody tr')).toHaveCount(0);
    await expect(this.page.locator('#empty_cart')).toContainText('Cart is empty!');
  }

  async categories() {
    await this.page.locator('#accordian a[href="#Women"]').click();
    await this.page.locator('#Women a[href="/category_products/1"]').click();
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.locator('h2.title')).toHaveText('Women - Dress Products');
    await expect(this.page.locator('.single-products').first()).toBeVisible();
    await this.page.locator('#accordian a[href="#Men"]').click();
    await this.page.locator('#Men a[href="/category_products/3"]').click();
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.locator('h2.title')).toHaveText('Men - Tshirts Products');
    await expect(this.page.locator('.single-products').first()).toBeVisible();
  }

  async brands() {
    for (const brand of ['Polo', 'Biba']) {
      await this.page.locator(`a[href="/brand_products/${brand}"]`).click();
      await this.page.waitForLoadState('domcontentloaded');
      await expect(this.page.locator('h2.title')).toHaveText(`Brand - ${brand} Products`);
      await expect(this.page.locator('.single-products').first()).toBeVisible();
    }
  }

  async addSearchResults() {
    this.cartIds = await this.page.locator('.productinfo a.add-to-cart').evaluateAll(elements =>
      elements.map(element => element.getAttribute('data-product-id') || ''));
    expect(this.cartIds.length).toBeGreaterThan(0);
    for (const id of this.cartIds) {
      await this.add(id);
      await this.continueShopping();
    }
    await this.cart();
    await this.expectSearchCart();
  }

  async expectSearchCart() {
    await expect(this.page.locator('#cart_info_table tbody tr')).toHaveCount(this.cartIds.length);
    for (const id of this.cartIds) {
      await expect(this.page.locator(`#product-${id}`)).toBeVisible();
    }
  }

  async review() {
    await expect(this.page.getByRole('link', { name: 'Write Your Review' })).toBeVisible();
    await this.page.locator('#name').fill(this.name);
    await this.page.locator('#email').fill(this.email);
    await this.page.locator('#review').fill('Review submitted by an automated practice-site test.');
    await this.page.locator('#button-review').click();
    await expect(this.page.locator('#review-section')).toContainText('Thank you for your review.');
  }

  async recommended() {
    const section = this.page.locator('.recommended_items');
    await section.scrollIntoViewIfNeeded();
    const button = section.locator('.item.active a.add-to-cart').first();
    const id = await button.getAttribute('data-product-id');
    expect(id).toMatch(/^\d+$/);
    await button.click();
    await this.modalCart();
    await expect(this.page.locator(`#product-${id}`)).toBeVisible();
  }

  async bottom() {
    await this.page.locator('#footer').scrollIntoViewIfNeeded();
    await expect(this.page.getByRole('heading', { name: 'Subscription', exact: true })).toBeInViewport();
  }

  /** @param {boolean} arrow */
  async top(arrow) {
    if (arrow) await this.page.locator('#scrollUp').click();
    else await this.page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => this.page.evaluate(() => window.scrollY)).toBe(0);
    await expect(this.page.locator('#slider .item.active').getByText('Full-Fledged practice website for Automation Engineers')).toBeInViewport();
  }
}

module.exports = { AutomationExercise };
