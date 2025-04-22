const {Given, When, Then, AfterAll} = require('@cucumber/cucumber');
const {chromium, expect} = require('@playwright/test');

let browser;
let context;
let page;

Given('User navigates to the application', async () => {
  // Access the URL, username, and password from the environment variables
  const url = process.env.URL; // Set by the command

  browser = await chromium.launch({headless: false});
  context = await browser.newContext();
  page = await context.newPage();

  // Use the URL from the environment variable
  await page.goto(url);
});

When('I enter the username as {string}', async (inputUsername) => {
  const username = process.env.USERNAME || inputUsername;

  await page.locator('[data-id=email-field-login]').click();
  await page.locator('[data-id=email-field-login]').type(username);
});

When('I enter the password as {string}', async (inputPassword) => {
  const password = process.env.PASSWORD || inputPassword;

  await page.locator('[data-id=password-field-login]').click();
  await page.locator('[data-id=password-field-login]').type(password);
});

When('I click on login button', async () => {
  await page.locator('[data-id=submit-login-btn]').click();
});

Then('User should logged in successfully', async () => {
  const progressBar = page.locator('.sc-eulNck.jcNMUz');

// Wait for the element to be visible, with a timeout of 10 seconds
  await progressBar.waitFor({ state: 'visible', timeout: 10000 });

// Now, get the text content after it becomes visible
  const text = await progressBar.textContent();
  expect(text).toContain('verification');
});

Then('Logout from the application', async () => {
  await page.locator('[alt="DropDown Button"]').click();
  await page.locator('[data-id="nav-dropdown-logout"]').click();
});


// Ensure browser is closed after all tests are done
AfterAll(async () => {
  if (browser) {
    await browser.close(); // Close the browser after all tests are done
  }
});