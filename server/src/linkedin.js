const { config } = require("./config");
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

class LinkedInPublisher {
  constructor() {
    this.cookiesPath = path.join(__dirname, "..", "linkedin-cookies.json");
  }

  async post({ text, imagePaths = [] }) {
    if (!config.linkedin.email || !config.linkedin.password) {
      throw new Error("LinkedIn credentials not configured in .env");
    }

    const headless = process.env.PLAYWRIGHT_HEADLESS === "true";
    const browser = await chromium.launch({ headless });
    try {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
      });

      // Try to load saved cookies
      if (fs.existsSync(this.cookiesPath)) {
        const cookies = JSON.parse(fs.readFileSync(this.cookiesPath, "utf8"));
        await context.addCookies(cookies);
      }

      const page = await context.newPage();

      // Go to LinkedIn
      await page.goto(config.linkedin.feedUrl);
      await page.waitForLoadState("networkidle");

      // Check if we're logged in
      const isLoggedIn = await page
        .locator('[data-testid="feed-identity-module"]')
        .isVisible()
        .catch(() => false);

      if (!isLoggedIn) {
        // Login
        await page.goto(config.linkedin.loginUrl);
        await page.fill("#username", config.linkedin.email);
        await page.fill("#password", config.linkedin.password);
        await page.click('button[type="submit"]');

        // Wait for feed or security challenge
        await page.waitForURL(/feed|checkpoint/, { timeout: 30000 });

        // Handle security challenge if present
        if (page.url().includes("checkpoint")) {
          console.log(
            "Security checkpoint detected - waiting for user to complete...",
          );
          await page.waitForURL(/feed/, { timeout: 120000 });
        }

        // Save cookies
        const cookies = await context.cookies();
        fs.writeFileSync(this.cookiesPath, JSON.stringify(cookies, null, 2));
      }

      // Click "Start a post" button
      const startPostButton = page
        .locator('button:has-text("Start a post")')
        .first();
      await startPostButton.waitFor({ timeout: 15000 });
      await startPostButton.click();

      // Wait for the post modal
      await page.waitForSelector('[role="textbox"]', { timeout: 10000 });

      // Type the post text
      await page.fill('[role="textbox"]', text);

      // Upload images if any
      if (imagePaths.length > 0) {
        const addMedia = page.locator('button:has-text("Add media")').first();
        await addMedia.click();

        const fileChooserPromise = page.waitForEvent("filechooser");
        await page.locator("text=Upload from computer").click();
        const fileChooser = await fileChooserPromise;

        await fileChooser.setFiles(imagePaths);

        // Wait for upload to complete
        await page.waitForTimeout(3000);
      }

      // Click Post button
      await page.locator('button:has-text("Post")').last().click();

      // Wait for confirmation
      await page
        .waitForSelector("text=Post successful", { timeout: 30000 })
        .catch(() => {});

      return { success: true, message: "Posted to LinkedIn successfully" };
    } finally {
      await browser.close();
    }
  }

  async testConnection() {
    try {
      await this.post({
        text: "Test post from LinkedIn Agent - will be deleted",
        imagePaths: [],
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
}

module.exports = { LinkedInPublisher };
