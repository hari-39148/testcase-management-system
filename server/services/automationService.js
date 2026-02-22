const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

class AutomationService {
    async runLoginTest(config) {
        const { url, username, password, successCondition, executedBy, testName } = config;
        const startTime = Date.now();
        const browser = await chromium.launch({ headless: true });
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            viewport: { width: 1280, height: 720 },
            ignoreHTTPSErrors: true
        });
        const page = await context.newPage();

        let status = 'FAIL';
        let errorMessage = null;
        let screenshotPath = null;
        let reportPath = null;

        const steps = [
            { id: 1, action: 'Navigate to Login Page', expected: 'Login page displayed', status: 'pending' },
            { id: 2, action: 'Enter valid username', expected: 'Username accepted', status: 'pending' },
            { id: 3, action: 'Enter valid password', expected: 'Password accepted', status: 'pending' },
            { id: 4, action: 'Click Login button', expected: 'Dashboard loaded', status: 'pending' }
        ];

        try {
            console.log(`Starting automation test for ${url} by ${executedBy}`);

            // Step 1: Navigate
            try {
                // Use 'domcontentloaded' but gracefully catch any network timeouts, acting blindly on what visibly loaded instead
                await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(e => console.log('Goto timed out but proceeding to check selectors:', e.message));

                // Explicitly wait for any username/email field to actually become visible in the DOM
                const usernameInput = await page.waitForSelector('input[name="email"], input[name="username"], input[type="email"], input[type="text"]', { state: 'visible', timeout: 30000 });
                if (!usernameInput) {
                    throw new Error("Could not find the username/email field on the page.");
                }

                steps[0].status = 'passed';
            } catch (e) {
                steps[0].status = 'failed';
                throw new Error(`Failed to verify page UI: ${e.message}`);
            }

            // Step 2 & 3: Find fields and fill
            const userSelectors = ['input[name="email"]', 'input[name="username"]', 'input[type="email"]', 'input[type="text"]'];
            const passSelectors = ['input[name="password"]', 'input[type="password"]'];

            let userField = null;
            for (const selector of userSelectors) {
                userField = await page.$(selector);
                if (userField) break;
            }

            if (!userField) {
                steps[1].status = 'failed';
                throw new Error("Could not find username/email field.");
            }
            await userField.fill(username);
            steps[1].status = 'passed';

            let passField = null;
            for (const selector of passSelectors) {
                passField = await page.$(selector);
                if (passField) break;
            }

            if (!passField) {
                steps[2].status = 'failed';
                throw new Error("Could not find password field.");
            }
            await passField.fill(password);
            steps[2].status = 'passed';

            // Step 4: Click Login
            const buttonSelectors = ['button[type="submit"]', 'button:has-text("Login")', 'button:has-text("Sign In")'];
            let loginBtn = null;
            for (const selector of buttonSelectors) {
                loginBtn = await page.$(selector);
                if (loginBtn) break;
            }

            if (loginBtn) {
                await loginBtn.click();
            } else {
                await page.keyboard.press('Enter');
            }

            await page.waitForLoadState('networkidle');

            const currentUrl = page.url();
            if (currentUrl.includes(successCondition)) {
                status = 'PASS';
                steps[3].status = 'passed';
            } else {
                steps[3].status = 'failed';
                throw new Error(`Success condition not met. Expected URL to contain "${successCondition}", but got "${currentUrl}"`);
            }

        } catch (err) {
            errorMessage = err.message;
            status = 'FAIL';

            const screenshotsDir = path.join(__dirname, '../screenshots');
            const reportsDir = path.join(__dirname, '../reports');

            try {
                await fs.mkdir(screenshotsDir, { recursive: true });
                await fs.mkdir(reportsDir, { recursive: true });
            } catch (e) { }

            const reportId = uuidv4();
            const screenshotName = `fail-${reportId}.png`;
            const reportName = `report-${reportId}.html`;

            const fullScreenshotPath = path.join(screenshotsDir, screenshotName);
            try {
                // Added a smaller timeout and disabled animations to prevent screenshot hanging on broken pages
                await page.screenshot({ path: fullScreenshotPath, timeout: 5000, animations: 'disabled' });
                screenshotPath = `/screenshots/${screenshotName}`;
            } catch (screenshotErr) {
                console.error("Failed to capture failure screenshot:", screenshotErr.message);
                screenshotPath = null;
            }

            // Matching UI Style from Screenshot
            const reportContent = `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <title>Execution: ${testName || 'Automation Run'}</title>
                    <style>
                        :root {
                            --primary: #6366f1;
                            --secondary: #94a3b8;
                            --success: #22c55e;
                            --failed: #ef4444;
                            --bg: #f8fafc;
                        }
                        body { font-family: 'Inter', system-ui, -apple-system, sans-serif; background: var(--bg); color: #1e293b; margin: 0; padding: 40px; }
                        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; }
                        .title-section h1 { font-size: 24px; font-weight: 800; margin: 0; display: flex; align-items: center; gap: 12px; color: #0f172a; }
                        .title-section p { color: var(--secondary); margin: 4px 0 0 36px; font-size: 14px; }
                        .progress-section { display: flex; align-items: center; gap: 16px; font-size: 14px; font-weight: 600; }
                        .finish-btn { background: #94a3b8; color: white; padding: 10px 20px; border-radius: 8px; font-weight: bold; border: none; opacity: 0.7; }
                        
                        .content-grid { display: grid; grid-template-cols: 1.5fr 0.5fr; gap: 32px; }
                        
                        .card { background: white; border-radius: 24px; padding: 32px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05); }
                        .card-title { font-size: 20px; font-weight: 800; margin-bottom: 32px; color: #334155; }
                        
                        .step { display: flex; align-items: flex-start; gap: 20px; padding: 24px 0; border-bottom: 1px solid #f1f5f9; position: relative; }
                        .step:last-child { border: none; }
                        .step-indicator { width: 12px; height: 12px; border-radius: 50%; background: #e2e8f0; margin-top: 6px; position: relative; z-index: 2; }
                        .step.passed .step-indicator { background: var(--success); }
                        .step.failed .step-indicator { background: var(--failed); }
                        
                        .step-info { flex: 1; }
                        .step-name { font-weight: 700; font-size: 15px; color: #475569; margin-bottom: 16px; }
                        .step-details { display: flex; gap: 40px; }
                        .detail-group { flex: 1; }
                        .detail-label { font-size: 11px; text-transform: uppercase; font-weight: 800; color: #94a3b8; margin-bottom: 6px; letter-spacing: 0.05em; }
                        .detail-text { font-size: 14px; color: #64748b; font-weight: 500; }
                        
                        .status-icons { display: flex; gap: 12px; }
                        .icon { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 1.5px solid #cbd5e1; font-size: 14px; color: #94a3b8; }
                        .icon.active-pass { border-color: var(--success); color: var(--success); background: #f0fdf4; }
                        .icon.active-fail { border-color: var(--failed); color: var(--failed); background: #fef2f2; }
                        
                        .sidebar-section { margin-bottom: 32px; }
                        .sidebar-label { font-size: 16px; font-weight: 800; margin-bottom: 20px; color: #334155; }
                        .status-box { display: flex; flex-direction: column; gap: 12px; }
                        .status-item { display: flex; align-items: center; gap: 12px; padding: 14px 20px; border-radius: 12px; border: 1.5px solid #f1f5f9; font-weight: 600; font-size: 14px; color: #64748b; }
                        .status-item.active { border-color: var(--failed); color: var(--failed); background: #fff1f2; }
                        
                        .result-card { margin-top: 32px; }
                        .textarea-box { width: 100%; height: 120px; background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 16px; padding: 16px; color: #64748b; font-size: 14px; resize: none; box-sizing: border-box; }
                        
                        .screenshot-section { margin-top: 32px; }
                        .screenshot-section img { width: 100%; border-radius: 16px; border: 1px solid #e2e8f0; margin-top: 16px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="title-section">
                            <h1><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg> Execution: ${testName || 'TC-LOGIN'}</h1>
                            <p>${testName || 'Verify Login with valid credentials'}</p>
                        </div>
                        <div class="progress-section">
                            <span>Progress: 100%</span>
                            <button class="finish-btn">Finish Execution</button>
                        </div>
                    </div>

                    <div class="content-grid">
                        <div class="card">
                            <div class="card-title">Test Steps</div>
                            ${steps.map(step => `
                                <div class="step ${step.status}">
                                    <div class="step-indicator"></div>
                                    <div class="step-info">
                                        <div class="step-name">Step ${step.id}</div>
                                        <div class="step-details">
                                            <div class="detail-group">
                                                <div class="detail-label">Action</div>
                                                <div class="detail-text">${step.action}</div>
                                            </div>
                                            <div class="detail-group">
                                                <div class="detail-label">Expected Result</div>
                                                <div class="detail-text">${step.expected}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="status-icons">
                                        <div class="icon ${step.status === 'passed' ? 'active-pass' : ''}">✓</div>
                                        <div class="icon ${step.status === 'failed' ? 'active-fail' : ''}">✕</div>
                                    </div>
                                </div>
                            `).join('')}
                            
                            <div class="screenshot-section">
                                <div class="detail-label">Failure Screenshot</div>
                                <img src="${screenshotPath}" alt="Screenshot">
                            </div>
                        </div>

                        <div class="sidebar">
                            <div class="card sidebar-section">
                                <div class="sidebar-label">Execution Result</div>
                                <div class="status-box">
                                    <div class="status-item">Passed</div>
                                    <div class="status-item active">Failed</div>
                                    <div class="status-item">Blocked</div>
                                </div>
                                
                                <div class="result-card">
                                    <div class="detail-label">Actual Result</div>
                                    <textarea class="textarea-box" readonly>${errorMessage}</textarea>
                                </div>
                                
                                <div class="result-card">
                                    <div class="detail-label">Time Elapsed</div>
                                    <div style="font-size: 20px; font-weight: 800; margin-top: 8px;">${(Date.now() - startTime) / 1000}s</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `;

            const fullReportPath = path.join(reportsDir, reportName);
            await fs.writeFile(fullReportPath, reportContent);
            reportPath = `/reports/${reportName}`;

        } finally {
            await browser.close();
        }

        const executionTime = Date.now() - startTime;

        return {
            status,
            executionTime,
            screenshotPath,
            reportPath,
            errorMessage
        };
    }
}

module.exports = new AutomationService();
