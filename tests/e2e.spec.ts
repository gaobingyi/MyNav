import { test, expect } from '@playwright/test';

test.describe('MyNav dashboard', () => {
  test('loads search bars', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByPlaceholder('Search Google...')).toBeVisible();
    await expect(page.getByPlaceholder('Ask ChatGPT...')).toBeVisible();
    await expect(page.getByPlaceholder('Google Translate...')).toBeVisible();
  });

  test('can add a group and a link', async ({ page }) => {
    await page.addInitScript(() => {
      window.prompt = () => 'Test Group';
    });

    await page.goto('/');
    await page.getByRole('button', { name: 'Add Group' }).click();

    const groupHeading = page.getByRole('heading', { name: 'Test Group' });
    await expect(groupHeading).toBeVisible();

    const groupCard = groupHeading.locator('..').locator('..');
    await groupCard.getByText('Add', { exact: true }).click();

    await expect(page.getByRole('heading', { name: 'Add Link' })).toBeVisible();
    await page.locator('input[placeholder="My Example Site"]').fill('Example');
    await page.locator('input[placeholder="example.com"]').fill('example.com');
    await page.getByRole('button', { name: 'Add Link' }).click();

    await expect(groupCard.getByText('Example', { exact: true })).toBeVisible();
  });

  test('can open settings and switch to dark', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Open settings').click();
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await page.getByRole('button', { name: 'dark' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });
});
