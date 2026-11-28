import { test, expect } from '@playwright/test';

test('products: search, sort low to high, add to cart', async ({ page }) => {
  await page.goto('/products');
  const cards = page.locator('.add-to-cart-btn');
  await expect(cards.first()).toBeVisible({ timeout: 30000 });
  await page.getByLabel('Sort products').selectOption('price-asc');
  const prices = await page.locator('.current-price').allInnerTexts();
  const nums = prices.map(t => parseFloat((t.match(/\d+(\.\d+)?/) || ['NaN'])[0])).filter(n => !isNaN(n));
  expect(nums.length).toBeGreaterThan(3);
  const first = nums.slice(0, 5);
  expect([...first].sort((a, b) => a - b)).toEqual(first);
  await page.getByLabel('Search products').fill('mascara');
  await expect(page.locator('.card-title').first()).toContainText(/mascara/i);
  await page.locator('.add-to-cart-btn').first().click();
  await page.goto('/cart');
  await expect(page.locator('body')).toContainText(/mascara/i);
});
