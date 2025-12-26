import { type Browser, type BrowserContext, chromium } from "playwright";
import { DEFAULT_CONFIG } from "./config.ts";
import type { ParserConfig } from "./types.ts";

/**
 * Создаёт и настраивает браузер и контекст
 */
export async function createBrowser(
	config: ParserConfig = DEFAULT_CONFIG,
): Promise<{ browser: Browser; context: BrowserContext }> {
	const browser = await chromium.launch({ headless: true });
	const context = await browser.newContext({
		userAgent: config.userAgent,
	});

	return { browser, context };
}

/**
 * Закрывает браузер
 */
export async function closeBrowser(browser: Browser): Promise<void> {
	await browser.close();
}
