import type { BrowserContext } from "playwright";
import { DEFAULT_CONFIG, SELECTORS } from "../config.ts";
import type { ParserConfig } from "../types.ts";
import { htmlToMarkdown } from "../utils/markdown.ts";

/**
 * Парсит содержимое статьи и конвертирует в Markdown
 */
export async function parseArticleContent(
	context: BrowserContext,
	articleUrl: string,
	config: ParserConfig = DEFAULT_CONFIG,
): Promise<string> {
	const page = await context.newPage();

	try {
		await page.goto(articleUrl, { waitUntil: "domcontentloaded" });

		// Ждём загрузки контента статьи
		await page.waitForSelector(SELECTORS.articleContent.join(", "), {
			timeout: config.selectorTimeout,
		});

		// Даём время на рендеринг
		await page.waitForTimeout(config.renderDelay);

		// Извлекаем HTML контента статьи
		const contentHtml = await page.evaluate(
			({ contentSelectors, removeSelector }) => {
				for (const selector of contentSelectors) {
					const element = document.querySelector(selector);
					if (element) {
						const clone = element.cloneNode(true) as HTMLElement;
						for (const el of clone.querySelectorAll(removeSelector)) {
							el.remove();
						}
						return clone.innerHTML;
					}
				}
				return "";
			},
			{
				contentSelectors: SELECTORS.articleContent,
				removeSelector: SELECTORS.removeFromArticle,
			},
		);

		return htmlToMarkdown(contentHtml);
	} finally {
		await page.close();
	}
}
