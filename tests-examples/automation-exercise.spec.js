// @ts-check
const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://automationexercise.com';

test.describe('Automation Exercise guest shopping', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/products`);
    await expect(page.getByRole('heading', { name: 'All Products' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Signup \/ Login/ })).toBeVisible();
  });

  test('shows the product catalog without signing in', async ({ page }) => {
    await expect(page.locator('.single-products').first()).toBeVisible();
    await expect(page.getByPlaceholder('Search Product')).toBeVisible();
  });

  test('searches the catalog for a product', async ({ page }) => {
    await page.getByPlaceholder('Search Product').fill('Blue Top');
    await page.locator('#submit_search').click();

    await expect(page.getByRole('heading', { name: 'Searched Products' })).toBeVisible();
    const matchingProduct = page.locator('.single-products').filter({ hasText: 'Blue Top' });
    await expect(matchingProduct).toHaveCount(1);
  });

  test('adds a product to the cart as a guest', async ({ page }) => {
    const blueTop = page.locator('.single-products').filter({ hasText: 'Blue Top' }).first();
    await blueTop.locator('.productinfo a.add-to-cart').click();

    await expect(page.locator('.modal-body')).toContainText('Your product has been added to cart.');
    await page.locator('.modal-body').getByRole('link', { name: 'View Cart' }).click();

    const cartRow = page.locator('#cart_info tbody tr#product-1');
    await expect(cartRow.getByRole('link', { name: 'Blue Top' })).toBeVisible();
    await expect(cartRow.locator('.cart_quantity button')).toHaveText('1');
  });
});
