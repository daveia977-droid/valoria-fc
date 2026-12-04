import { test, expect } from '@playwright/test';

test('desktop: cart responds to hover and keyboard without moving the button', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#shop-catalogue');
  const cart = page.locator('#shop-cart-open');
  const icon = cart.locator('svg');
  await cart.scrollIntoViewIfNeeded();
  await expect(icon).toHaveCSS('translate', 'none');
  const before = await cart.boundingBox();
  await cart.hover();
  await expect(icon).toHaveCSS('translate', '0px -2px');
  expect(await cart.boundingBox()).toEqual(before);
  await page.mouse.move(0, 0);
  await page.keyboard.press('Tab');
  await cart.focus();
  await expect.poll(() => cart.evaluate(el => { const s = getComputedStyle(el); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; })).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.locator('#shop-cart-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#shop-cart-dialog')).not.toBeVisible();
});

test('manual pause and OS reduced motion shut off new positional effects', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const cart = page.locator('#shop-cart-open');
  const icon = cart.locator('svg');
  await expect(page.locator('#pause')).toBeEnabled();
  await page.locator('#pause').click();
  await expect(page.locator('html')).toHaveClass(/static-motion/);
  await cart.hover();
  await expect(icon).toHaveCSS('translate', 'none');
  await page.locator('#pause').click();
  await expect(page.locator('html')).not.toHaveClass(/static-motion/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveClass(/static-motion/);
  await cart.hover();
  await expect(icon).toHaveCSS('translate', 'none');
  await cart.click();
  await expect(page.locator('#shop-cart-dialog')).toBeVisible();
});

test('touch: mobile menu, photo rail and ticket remain clickable', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.locator('#menu-open').tap();
  const menu = page.locator('#mobile-menu');
  await expect(menu).toBeVisible();
  await menu.locator('a[href="#campagne"]').tap();
  await expect(menu).not.toBeVisible();
  await page.locator('#campaign-v8-next').tap();
  await expect(page.locator('#campaign-v8-current')).toHaveText('02');
  await page.locator('#featured-open').tap();
  await expect(page.locator('#match-dialog')).toBeVisible();
  expect(errors).toEqual([]);
  await page.close();
});

test('the public academic page states the same target without loading the showcase stylesheet', async ({ page }) => {
  await page.goto('/management.html');
  await expect(page.locator('#actions')).toContainText('à J+60, au moins 90 % des demandes courantes et campagnes budgétées ≤ 300 € traitées sous 48 h');
  await expect(page.locator('#pouvoir')).toContainText('jusqu’à 300 € relève de Messie après avis de Charel');
  expect(await page.locator('style[data-vite-dev-id*="showcase-motion"]').count()).toBe(0);
});
