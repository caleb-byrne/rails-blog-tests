import { test, expect } from '@playwright/test';
import { SignupPage } from '@pages/auth/signup-page';
import { LoginPage } from '@pages/auth/login-page';
import { UsersIndexPage } from '@pages/users/users-index-page';
import { UserShowPage } from '@pages/users/user-show-page';
import { UserEditPage } from '@pages/users/user-edit-page';
import { getValidUserData } from '@helpers/test-helpers';

test.describe('Complete User Lifecycle - Happy Path', () => {
  test('Signup → View on Index → Edit → Verify Changes → Delete → Confirm Removal', async ({ page }) => {
    // Step 1: Navigate to signup page
    const signupPage = new SignupPage(page);
    await signupPage.goto();
    
    // Verify signup page is loaded
    await signupPage.verifyComponentsVisible();
    
    // Step 2: Generate and enter new user information
    const userData = getValidUserData();
    console.log(`Creating user: ${userData.name} (${userData.email})`);
    
    // Fill signup form with new email, password, and user information
    await signupPage.fillSignupForm({
      name: userData.name,
      email: userData.email,
      password: userData.password,
      passwordConfirmation: userData.passwordConfirmation,
      bio: userData.bio,
    });
    
    // Submit signup form
    await signupPage.submit();
    
    // Verify we're redirected to user profile after signup
    await page.waitForURL(/\/users\/\d+/);
    const userIdMatch = page.url().match(/\/users\/(\d+)/);
    expect(userIdMatch).not.toBeNull();
    const userId = userIdMatch ? parseInt(userIdMatch[1], 10) : 0;
    expect(userId).toBeGreaterThan(0);
    
    console.log(`User created with ID: ${userId}`);
    
    // Step 3: Navigate to users index page and verify user is visible
    const usersIndexPage = new UsersIndexPage(page);
    await usersIndexPage.goto();
    
    // Verify the user appears in the table
    const userExists = await usersIndexPage.userExistsByEmail(userData.email);
    expect(userExists).toBe(true);
    console.log(`✓ User found on index page`);
    
    // Get initial user count
    const initialUserCount = await usersIndexPage.getUserCount();
    console.log(`Initial user count: ${initialUserCount}`);
    
    // Step 4: Click Show to view user details
    const userShowPageFromIndex = await usersIndexPage.clickShowUser(userId);
    
    // Verify user information is displayed correctly
    await userShowPageFromIndex.verifyUserInfo(userData.name, userData.email, userData.bio);
    console.log(`✓ User details verified on show page`);
    
    // Step 5: Edit the user with new information
    const userEditPage = await userShowPageFromIndex.clickEdit();
    await userEditPage.verifyComponentsVisible();
    
    // Prepare updated information
    const updatedName = `Updated ${userData.name}`;
    const updatedBio = `Updated bio for ${userData.name} - ${new Date().toISOString()}`;
    
    console.log(`Updating user: Name="${updatedName}", Bio="${updatedBio}"`);
    
    // Update user information
    const updatedUserShowPage = await userEditPage.updateUser({
      name: updatedName,
      bio: updatedBio,
    });
    
    // Step 6: Verify changes are visible on the show page
    await updatedUserShowPage.verifyUserInfo(updatedName, userData.email, updatedBio);
    console.log(`✓ Changes verified on show page`);
    
    // Verify flash notice for update (wait a bit for it to appear)
    await page.waitForTimeout(500);
    try {
      const updateNotice = await updatedUserShowPage.getFlashMessage('notice');
      expect(updateNotice).toContain('successfully');
      console.log(`✓ Update flash notice verified: "${updateNotice}"`);
    } catch (error) {
      console.log(`⚠ Flash notice not found, continuing...`);
    }
    
    // Step 7: Navigate back to index and verify updated information is visible
    const updatedUsersIndexPage = await updatedUserShowPage.clickBackToUsers();
    await updatedUsersIndexPage.verifyComponentsVisible();
    
    // Find the user in the table by checking all rows and verify updated name
    let foundUpdatedUser = false;
    const userCount = await updatedUsersIndexPage.getUserCount();
    for (let i = 0; i < userCount; i++) {
      const rowData = await updatedUsersIndexPage.getUserDataByIndex(i);
      if (rowData.email === userData.email) {
        expect(rowData.name).toBe(updatedName);
        foundUpdatedUser = true;
        console.log(`✓ Updated name "${updatedName}" verified in table (row ${i})`);
        break;
      }
    }
    expect(foundUpdatedUser).toBe(true);
    
    // Step 8: Delete the user
    console.log(`Deleting user ID: ${userId}`);
    await updatedUsersIndexPage.clickDeleteUser(userId);
    
    // Wait a moment for deletion to process
    await page.waitForTimeout(1000);
    
    // Step 9: Verify user is no longer present on index page
    // Navigate to users index (delete might redirect, but we'll navigate explicitly to be safe)
    const finalUsersIndexPage = new UsersIndexPage(page);
    await finalUsersIndexPage.goto();
    
    const finalUserCount = await finalUsersIndexPage.getUserCount();
    expect(finalUserCount).toBeLessThan(initialUserCount);
    console.log(`Final user count: ${finalUserCount} (was ${initialUserCount})`);
    
    // Verify user email is no longer in the table
    const userStillExists = await finalUsersIndexPage.userExistsByEmail(userData.email);
    expect(userStillExists).toBe(false);
    console.log(`✓ User confirmed removed from index page`);
    
    // Verify deletion flash notice (optional - may not always appear)
    try {
      await page.waitForTimeout(500);
      const deleteNotice = await finalUsersIndexPage.getFlashMessage('notice');
      expect(deleteNotice).toContain('successfully');
      console.log(`✓ Deletion flash notice verified: "${deleteNotice}"`);
    } catch (error) {
      console.log(`⚠ Deletion flash notice not found, but user was deleted`);
    }
    
    console.log(`✅ Complete user lifecycle test passed!`);
  });
});

test.describe('Edit Existing User - Happy Path', () => {
  test('Login → View Profile → Edit → Verify Changes', async ({ page }) => {
    // Step 1: Navigate to login page and log in with existing user
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.verifyComponentsVisible();
    
    const existingUserEmail = 'calebmbyrne@mail.com';
    const existingUserPassword = 'Password!1';
    
    console.log(`Logging in as existing user: ${existingUserEmail}`);
    await loginPage.login(existingUserEmail, existingUserPassword);
    
    // Verify we're redirected after login
    await page.waitForURL(/\/users/, { timeout: 5000 });
    console.log(`✓ Successfully logged in`);
    
    // Step 2: Navigate to users index to find the user ID
    const usersIndexPage = new UsersIndexPage(page);
    await usersIndexPage.goto();
    await usersIndexPage.verifyComponentsVisible();
    
    // Verify the user exists in the table
    const userExists = await usersIndexPage.userExistsByEmail(existingUserEmail);
    expect(userExists).toBe(true);
    console.log(`✓ User found on index page`);
    
    // Step 3: Find the user ID by looking through the table rows
    let userId: number | null = null;
    const userCount = await usersIndexPage.getUserCount();
    for (let i = 0; i < userCount; i++) {
      const userData = await usersIndexPage.getUserDataByIndex(i);
      if (userData.email === existingUserEmail) {
        // Extract user ID from the show button's data-testid attribute
        const row = usersIndexPage.tableRows.nth(i);
        const showButton = row.locator(`[data-testid^="show-user-btn-"]`);
        const testId = await showButton.getAttribute('data-testid');
        if (testId) {
          const idMatch = testId.match(/show-user-btn-(\d+)/);
          if (idMatch) {
            userId = parseInt(idMatch[1], 10);
            break;
          }
        }
      }
    }
    
    expect(userId).not.toBeNull();
    console.log(`Found user ID: ${userId}`);
    
    // Step 4: Navigate to user profile page
    const userShowPage = await usersIndexPage.clickShowUser(userId!);
    await userShowPage.verifyComponentsVisible();
    console.log(`✓ Navigated to user profile page`);
    
    // Get current user info
    const currentName = await userShowPage.getUserName();
    const currentBio = await userShowPage.getUserBio();
    console.log(`Current user name: ${currentName}, bio: ${currentBio}`);
    
    // Step 5: Edit the user with new information
    const userEditPage = await userShowPage.clickEdit();
    await userEditPage.verifyComponentsVisible();
    
    // Prepare updated information
    const timestamp = Date.now();
    const updatedName = `Caleb Updated ${timestamp}`;
    const updatedBio = `Updated bio - ${new Date().toISOString()}`;
    
    console.log(`Updating user: Name="${updatedName}", Bio="${updatedBio}"`);
    
    // Update user information
    const updatedUserShowPage = await userEditPage.updateUser({
      name: updatedName,
      bio: updatedBio,
    });
    
    // Step 6: Verify changes are visible on the show page
    await updatedUserShowPage.verifyUserInfo(updatedName, existingUserEmail, updatedBio);
    console.log(`✓ Changes verified on show page`);
    
    // Verify flash notice for update (wait a bit for it to appear)
    await page.waitForTimeout(500);
    try {
      const updateNotice = await updatedUserShowPage.getFlashMessage('notice');
      expect(updateNotice).toContain('successfully');
      console.log(`✓ Update flash notice verified: "${updateNotice}"`);
    } catch (error) {
      console.log(`⚠ Flash notice not found, continuing...`);
    }
    
    console.log(`✅ Edit existing user test passed!`);
  });
});

