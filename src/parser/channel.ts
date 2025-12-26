import type { BrowserContext } from "playwright";
import { DATE_PATTERN, DEFAULT_CONFIG, SELECTORS } from "../config.ts";
import type { ArticlePreview, ParserConfig } from "../types.ts";

/**
 * Парсит список статей с канала Дзен
 * Выполняет бесконечный скролл для загрузки всех статей
 */
export async function parseChannelArticles(
	context: BrowserContext,
	channelUrl: string,
	config: ParserConfig = DEFAULT_CONFIG,
): Promise<ArticlePreview[]> {
	console.log(`📡 Парсинг канала: ${channelUrl}`);

	const page = await context.newPage();

	try {
		await page.goto(channelUrl, { waitUntil: "domcontentloaded" });

		// Ждём загрузки карточек статей
		await page.waitForSelector(SELECTORS.articleCard, {
			timeout: config.selectorTimeout,
		});

		// Скроллим до конца страницы для загрузки всех статей
		let previousCount = 0;
		let currentCount = 0;
		let noChangeAttempts = 0;

		while (noChangeAttempts < config.maxNoChangeAttempts) {
			await page.evaluate(() => {
				window.scrollTo(0, document.body.scrollHeight);
			});

			await page.waitForTimeout(config.scrollDelay);

			currentCount = await page.locator(SELECTORS.articleCard).count();
			console.log(`📄 Найдено статей: ${currentCount}`);

			if (currentCount === previousCount) {
				noChangeAttempts++;
			} else {
				noChangeAttempts = 0;
			}

			previousCount = currentCount;
		}

		// Извлекаем данные о статьях
		const articles = await page.evaluate(
			({ selectors, datePattern }) => {
				const cards = document.querySelectorAll(selectors.articleCard);
				const result: { title: string; url: string; date: string }[] = [];
				const dateRegex = new RegExp(datePattern);

				for (const card of cards) {
					const titleLink = card.querySelector(selectors.titleLink);
					const metaSpans = card.querySelectorAll(selectors.meta);

					if (titleLink) {
						const title = titleLink.textContent?.trim() || "";
						const url = (titleLink as HTMLAnchorElement).href || "";

						let date = "";
						for (const span of metaSpans) {
							const text = span.textContent || "";
							if (dateRegex.test(text)) {
								date = text.trim();
								break;
							}
						}

						if (url && title) {
							result.push({ title, url, date });
						}
					}
				}

				return result;
			},
			{
				selectors: {
					articleCard: SELECTORS.articleCard,
					titleLink: SELECTORS.titleLink,
					meta: SELECTORS.meta,
				},
				datePattern: DATE_PATTERN.source,
			},
		);

		console.log(`✅ Всего найдено ${articles.length} статей`);
		return articles;
	} finally {
		await page.close();
	}
}
