import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  
  test('should redirect unauthenticated user to login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login');
    
    await page.getByLabel('Email').fill('wrong@example.com');
    await page.getByLabel('Password').fill('ShowMeTheError123!');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByText('Invalid email or password')).toBeVisible();
  });

  // Note: For success test, we would need a seeded user.
  // In a real env, we'd use the TestHelper to seed a user first.
  // For this run, we'll verify the failure cases and UI presence first.
});
