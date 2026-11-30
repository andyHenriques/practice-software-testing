import { expect, test } from '@playwright/test';
import { LoginPage } from '../_docker/pages/LoginPage';
import { loginUsers } from '../test-data/loginUsers';

test.describe('Login Feature', () => {
  for (const user of loginUsers) {
    test(`signs in: ${user.name}`, async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.signIn(user.username, user.password);

      if (user.isValid) {
        await expect(loginPage.userTitle).toHaveText(user.expectedTitle, { timeout: 15000 });
        await expect(loginPage.errorMessage).toBeHidden();
      } else {
        await expect(loginPage.errorMessage)
          .toContainText('Invalid email or password');
        await expect(loginPage.emailError).toBeHidden();
        await expect(loginPage.passwordError).toBeHidden();
        await expect(loginPage.userTitle).toBeHidden();
      }
    });
  }

  test('shows required field validation for empty credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.loginSubmitButton.click();

    await expect(loginPage.emailError).toHaveText('Email is required');
    await expect(loginPage.passwordError).toHaveText('Password is required');
    await expect(loginPage.invalidEmailInput).toBeVisible();
    await expect(loginPage.invalidPasswordInput).toBeVisible();
  });

  test('rejects malformed email and a password below the minimum length', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.signIn('not-an-email', 'ab');

    await expect(loginPage.emailError).toHaveText('Email format is invalid');
    await expect(loginPage.passwordError).toHaveText('Password length is invalid');
    await expect(loginPage.invalidEmailInput).toBeVisible();
    await expect(loginPage.invalidPasswordInput).toBeVisible();
    await expect(loginPage.errorMessage).toBeHidden();
  });
});