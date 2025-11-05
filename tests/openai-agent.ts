import OpenAI from 'openai';
import { Page } from '@playwright/test';

export class OpenAITestAgent {
  private openai: OpenAI;
  private conversationHistory: Array<{ role: string; content: string }> = [];

  constructor(azureEndpoint: string, azureApiKey: string, azureDeployment: string, azureApiVersion?: string) {
    // Azure OpenAI configuration only
    const apiVersion = azureApiVersion || process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview';
    
    this.openai = new OpenAI({
      apiKey: azureApiKey,
      baseURL: `${azureEndpoint}/openai/deployments/${azureDeployment}`,
      defaultQuery: { 'api-version': apiVersion },
      defaultHeaders: { 'api-key': azureApiKey },
    });
    console.log(`✅ Using Azure OpenAI (API Version: ${apiVersion})`);
  }

  /**
   * Ask OpenAI agent to analyze the page and provide testing instructions
   */
  async analyzePageAndGetInstructions(
    page: Page,
    task: string
  ): Promise<string> {
    // Get visible text content
    const textContent = await page.evaluate(() => {
      return document.body.innerText;
    });

    // Get all input fields with their attributes
    const inputFields = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      return inputs.map(input => ({
        placeholder: input.placeholder,
        type: input.type,
        name: input.name,
        id: input.id,
      }));
    });

    const prompt = `You are an intelligent test automation agent. 
    
Task: ${task}

Current page text content:
${textContent.substring(0, 2000)}

Available input fields on the page:
${JSON.stringify(inputFields, null, 2)}

IMPORTANT SELECTOR RULES:
1. For Corporate ID field: Use 'input[placeholder*="Corporate ID"]' (case-insensitive partial match)
2. For User ID field: Use 'input[placeholder*="user ID"]' or 'input[placeholder*="User ID"]'
3. For Password field: Use 'input[type="password"]'
4. For submit button: Use 'button[type="submit"]'
5. Always use partial matches with *= for placeholders
6. Keep selectors simple and reliable

Based on this page, provide specific Playwright commands to accomplish the task.
Format your response as a JSON array of actions like:
[
  { "action": "fill", "selector": "input[placeholder*=\\"Corporate ID\\"]", "value": "123" },
  { "action": "fill", "selector": "input[placeholder*=\\"user ID\\"]", "value": "admin" },
  { "action": "fill", "selector": "input[type=\\"password\\"]", "value": "admin123" },
  { "action": "click", "selector": "button[type=\\"submit\\"]" }
]

Only respond with the JSON array, no additional text.`;

    this.conversationHistory.push({
      role: 'user',
      content: prompt,
    });

    const response = await this.openai.chat.completions.create({
      model: process.env.AZURE_OPENAI_DEPLOYMENT || '',
      messages: this.conversationHistory as any,
      temperature: 0.3,
    });

    const assistantMessage = response.choices[0].message.content || '';
    
    this.conversationHistory.push({
      role: 'assistant',
      content: assistantMessage,
    });

    return assistantMessage;
  }

  /**
   * Execute the actions suggested by OpenAI
   */
  async executeActions(page: Page, actionsJson: string): Promise<void> {
    try {
      const actions = JSON.parse(actionsJson);

      for (const action of actions) {
        console.log(`Executing: ${action.action} on ${action.selector}`);
        
        switch (action.action) {
          case 'fill':
            try {
              await page.fill(action.selector, action.value, { timeout: 5000 });
            } catch (error) {
              // Fallback: Try common selectors if the AI selector fails
              console.log(`Primary selector failed, trying fallbacks...`);
              
              if (action.value === '123') {
                // Corporate ID field
                await page.fill('input[placeholder*="Corporate ID"]', action.value);
              } else if (action.value === 'admin') {
                // User ID field
                await page.fill('input[placeholder*="user ID"]', action.value);
              } else {
                // Password field
                await page.fill('input[type="password"]', action.value);
              }
            }
            await page.waitForTimeout(500);
            break;
          
          case 'click':
            try {
              await page.click(action.selector, { timeout: 5000 });
            } catch (error) {
              // Fallback strategies based on context
              console.log(`Primary selector failed, trying fallback...`);
              
              // Check if this is a logout button
              const selectorLower = action.selector.toLowerCase();
              if (selectorLower.includes('logout') || selectorLower.includes('keluar') || selectorLower.includes('登出')) {
                // Try multiple logout button selectors
                try {
                  await page.click('button:has-text("Keluar")');
                } catch {
                  try {
                    await page.click('button:has-text("Logout")');
                  } catch {
                    await page.click('button:has-text("登出")');
                  }
                }
              } else {
                // Default fallback to submit button
                await page.click('button[type="submit"]');
              }
            }
            await page.waitForTimeout(1000);
            break;
          
          case 'select':
            await page.selectOption(action.selector, action.value);
            await page.waitForTimeout(500);
            break;
          
          case 'type':
            await page.type(action.selector, action.value);
            await page.waitForTimeout(500);
            break;
          
          case 'wait':
            await page.waitForSelector(action.selector);
            break;
          
          default:
            console.warn(`Unknown action: ${action.action}`);
        }
      }
    } catch (error) {
      console.error('Error executing actions:', error);
      throw error;
    }
  }

  /**
   * Verify the result with OpenAI
   */
  async verifyResult(page: Page, expectedResult: string): Promise<boolean> {
    const textContent = await page.evaluate(() => {
      return document.body.innerText;
    });

    const prompt = `You are verifying test results.

Expected Result: ${expectedResult}

Current page content:
${textContent.substring(0, 2000)}

Does the current page show the expected result? 

IMPORTANT: 
- Focus on the main content and visible elements
- Ignore navigation, headers, or surrounding UI elements
- Look for key indicators mentioned in the expected result

Respond with only "YES" or "NO" followed by a brief explanation.`;

    this.conversationHistory.push({
      role: 'user',
      content: prompt,
    });

    const response = await this.openai.chat.completions.create({
      model: process.env.AZURE_OPENAI_DEPLOYMENT || '',
      messages: this.conversationHistory as any,
      temperature: 0.1,
    });

    const assistantMessage = response.choices[0].message.content || '';
    
    this.conversationHistory.push({
      role: 'assistant',
      content: assistantMessage,
    });

    console.log('AI Verification result:', assistantMessage);

    return assistantMessage.toUpperCase().startsWith('YES');
  }

  /**
   * Get smart selectors for elements
   */
  async getElementSelector(page: Page, elementDescription: string): Promise<string> {
    const pageContent = await page.evaluate(() => {
      return document.body.innerHTML.substring(0, 5000);
    });

    const prompt = `Given this HTML snippet and element description, provide the best CSS selector.

HTML:
${pageContent}

Element Description: ${elementDescription}

Respond with only the CSS selector, nothing else.`;

    const response = await this.openai.chat.completions.create({
      model: process.env.AZURE_OPENAI_DEPLOYMENT || '',
      messages: [{ role: 'user', content: prompt }] as any,
      temperature: 0.1,
    });

    return response.choices[0].message.content?.trim() || '';
  }

  /**
   * Reset conversation history
   */
  resetConversation(): void {
    this.conversationHistory = [];
  }
}