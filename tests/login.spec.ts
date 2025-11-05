import { test, expect } from '@playwright/test';
import { OpenAITestAgent } from './openai-agent';

// Load Azure OpenAI configuration from environment
const AZURE_OPENAI_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT || '';
const AZURE_OPENAI_API_KEY = process.env.AZURE_OPENAI_API_KEY || '';
const AZURE_OPENAI_DEPLOYMENT = process.env.AZURE_OPENAI_DEPLOYMENT || '';
const AZURE_OPENAI_API_VERSION = process.env.AZURE_OPENAI_API_VERSION || '';

test.describe('Qlola Login Tests with OpenAI Agent', () => {
  let agent: OpenAITestAgent;

  test.beforeEach(async ({ page }) => {
    // Initialize Azure OpenAI agent
    if (AZURE_OPENAI_ENDPOINT && AZURE_OPENAI_API_KEY && AZURE_OPENAI_DEPLOYMENT) {
      agent = new OpenAITestAgent(
        AZURE_OPENAI_ENDPOINT, 
        AZURE_OPENAI_API_KEY, 
        AZURE_OPENAI_DEPLOYMENT,
        AZURE_OPENAI_API_VERSION
      );
      console.log('🔷 Using Azure OpenAI Service');
    } else {
      console.log('⚠️  Azure OpenAI not configured - AI tests will be skipped');
    }
    
    // Navigate to login page
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
  });

  test('01 - Should load login page correctly', async ({ page }) => {
    console.log('🔍 Verifying login page loads correctly...');
    
    // Verify page title
    await expect(page).toHaveTitle(/Qlola by BRI/i);

    // Check if logo is visible
    await expect(page.locator('img[alt*="BRI"]').first()).toBeVisible();

    // Check if login form is visible
    await expect(page.locator('text=LOGIN')).toBeVisible();
    
    // Check language options exist in header
    const header = page.locator('header');
    await expect(header).toContainText('ID');
    await expect(header).toContainText('EN');
    await expect(header).toContainText('中文');

    console.log('✅ Login page loaded successfully');
  });

  test('02 - AI Agent: Should login successfully with correct credentials', async ({ page }) => {
    test.skip(!AZURE_OPENAI_API_KEY, 'Azure OpenAI API key not provided');

    console.log('🤖 Starting AI-powered login test...');

    // Ask AI agent to analyze and login
    const instructions = await agent.analyzePageAndGetInstructions(
      page,
      'Login to the application with Corporate ID: 123, User ID: admin, Password: admin123'
    );

    console.log('AI Instructions:', instructions);

    // Execute AI-suggested actions
    await agent.executeActions(page, instructions);

    // Wait for navigation or success message
    await page.waitForTimeout(2000);

    // Verify with AI
    const verified = await agent.verifyResult(
      page,
      'User should see a success message indicating successful login'
    );

    expect(verified).toBeTruthy();
    
    // Additional verification
    await expect(page.locator('text=Login Successful').or(page.locator('text=Login Berhasil'))).toBeVisible({ timeout: 5000 });
    
    console.log('✅ AI-powered login test passed');
  });

  test('03 - Manual: Should login successfully with correct credentials', async ({ page }) => {
    console.log('🔐 Testing manual login...');

    // Fill in Corporate ID
    await page.fill('input[placeholder*="Corporate ID"]', '123');
    
    // Fill in User ID
    await page.fill('input[placeholder*="user ID"]', 'admin');
    
    // Fill in Password
    await page.fill('input[type="password"]', 'admin123');
    
    // Click login button
    await page.click('button[type="submit"]');
    
    // Wait for success page
    await page.waitForTimeout(1000);
    
    // Verify success message is visible
    await expect(page.locator('text=Login Berhasil').or(page.locator('text=Login Successful'))).toBeVisible();
    
    // Verify welcome message
    await expect(page.locator('text=Qlola by BRI')).toBeVisible();
    
    // Verify user info is displayed
    await expect(page.locator('text=123')).toBeVisible();
    await expect(page.locator('text=admin')).toBeVisible();

    console.log('✅ Manual login test passed');
  });

  test('04 - Should show error with incorrect credentials', async ({ page }) => {
    console.log('❌ Testing login with wrong credentials...');

    // Fill in wrong credentials
    await page.fill('input[placeholder*="Corporate ID"]', 'wrong');
    await page.fill('input[placeholder*="user ID"]', 'wrong');
    await page.fill('input[type="password"]', 'wrong');
    
    // Click login button
    await page.click('button[type="submit"]');
    
    // Wait for error message
    await page.waitForTimeout(500);
    
    // Verify error message is visible (in any language)
    const errorVisible = await page.locator('text=salah').or(
      page.locator('text=Invalid')
    ).or(
      page.locator('text=错误')
    ).isVisible();
    
    expect(errorVisible).toBeTruthy();

    console.log('✅ Error message displayed correctly');
  });

  test('05 - Should switch languages correctly', async ({ page }) => {
    console.log('🌍 Testing language switching...');

    // Test Indonesian (default)
    await expect(page.locator('label:has-text("Kata Sandi")')).toBeVisible();
    await expect(page.locator('button:has-text("Masuk")')).toBeVisible();

    // Switch to English
    await page.click('button:has-text("EN")');
    await page.waitForTimeout(300);
    await expect(page.locator('label:has-text("Password")')).toBeVisible();
    await expect(page.locator('button:has-text("Login")')).toBeVisible();

    // Switch to Chinese
    await page.click('button:has-text("中文")');
    await page.waitForTimeout(300);
    await expect(page.locator('label:has-text("密码")')).toBeVisible();
    await expect(page.locator('button:has-text("登录")')).toBeVisible();

    // Switch back to Indonesian
    await page.click('button:has-text("ID")');
    await page.waitForTimeout(300);
    await expect(page.locator('label:has-text("Kata Sandi")')).toBeVisible();

    console.log('✅ Language switching works correctly');
  });

  test('06 - Should toggle password visibility', async ({ page }) => {
    console.log('👁️ Testing password visibility toggle...');

    const passwordInput = page.locator('input[type="password"]').or(page.locator('input[type="text"]')).first();
    const toggleButton = page.locator('button[aria-label*="password"]').last();

    // Fill password
    await passwordInput.fill('test123');

    // Click toggle to show password
    await toggleButton.click();
    await page.waitForTimeout(200);

    // Password should now be type="text"
    const inputType = await page.locator('input[placeholder*="kata sandi"]').or(page.locator('input[placeholder*="password"]')).getAttribute('type');
    expect(inputType).toBe('text');

    // Click toggle to hide password again
    await toggleButton.click();
    await page.waitForTimeout(200);

    console.log('✅ Password visibility toggle works');
  });

  test('07 - AI Agent: Complete user journey with logout', async ({ page }) => {
    test.skip(!AZURE_OPENAI_API_KEY, 'Azure OpenAI API key not provided');

    console.log('🤖 Testing complete user journey with AI...');

    // Step 1: AI-powered login
    console.log('🤖 AI: Performing login...');
    const loginInstructions = await agent.analyzePageAndGetInstructions(
      page,
      'Fill in the login form with Corporate ID: 123, User ID: admin, Password: admin123, then click the submit button to login'
    );

    console.log('AI Login Instructions:', loginInstructions);
    await agent.executeActions(page, loginInstructions);
    
    await page.waitForTimeout(2000);

    // Step 2: Verify success page with AI
    console.log('🤖 AI: Verifying login success...');
    const loginVerified = await agent.verifyResult(
      page,
      'User successfully logged in and sees a success message or welcome message'
    );
    expect(loginVerified).toBeTruthy();
    console.log('✅ AI confirmed: Login successful');

    // Step 3: AI-powered logout
    console.log('🤖 AI: Performing logout...');
    const logoutInstructions = await agent.analyzePageAndGetInstructions(
      page,
      'Find and click the logout button. The logout button might be labeled as "Keluar" (Indonesian), "Logout" (English), or "登出" (Chinese)'
    );

    console.log('AI Logout Instructions:', logoutInstructions);
    await agent.executeActions(page, logoutInstructions);
    
    await page.waitForTimeout(2000);

    // Step 4: Verify back to login page with AI
    console.log('🤖 AI: Verifying logout and return to login page...');
    const logoutVerified = await agent.verifyResult(
      page,
      'User has been logged out and is now back on the login page. The page should show the LOGIN heading and the login form with Corporate ID, User ID, and Password fields'
    );
    expect(logoutVerified).toBeTruthy();
    console.log('✅ AI confirmed: Successfully logged out and returned to login page');

    console.log('✅ Complete AI-powered user journey test passed');
  });

  test('08 - Should maintain language preference after login', async ({ page }) => {
    console.log('🌍 Testing language persistence...');

    // Switch to English
    await page.click('button:has-text("EN")');
    await page.waitForTimeout(300);

    // Login
    await page.fill('input[placeholder*="Corporate ID"]', '123');
    await page.fill('input[placeholder*="user ID"]', 'admin');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(1000);

    // Verify English is still selected on success page
    await expect(page.locator('text=Login Successful')).toBeVisible();
    await expect(page.locator('text=Welcome to Qlola')).toBeVisible();

    console.log('✅ Language preference maintained');
  });

  test('09 - Responsive design test', async ({ page }) => {
    console.log('📱 Testing responsive design...');

    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Check if elements are still visible on mobile
    await expect(page.locator('img[alt*="BRI"]').first()).toBeVisible();
    await expect(page.locator('text=LOGIN')).toBeVisible();
    await expect(page.locator('input[placeholder*="Corporate ID"]')).toBeVisible();

    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();
    await page.waitForLoadState('networkidle');

    await expect(page.locator('text=LOGIN')).toBeVisible();

    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.reload();
    await page.waitForLoadState('networkidle');

    await expect(page.locator('text=LOGIN')).toBeVisible();

    console.log('✅ Responsive design test passed');
  });

  test('10 - Performance test', async ({ page }) => {
    console.log('⚡ Testing page performance...');

    const startTime = Date.now();
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;

    console.log(`Page load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(5000); // Should load in less than 5 seconds

    console.log('✅ Performance test passed');
  });
});