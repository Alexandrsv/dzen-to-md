import { join } from "node:path";
import { closeBrowser, createBrowser } from "./browser.ts";
import { DEFAULT_CONFIG } from "./config.ts";
import { parseArticleContent } from "./parser/article.ts";
import { parseChannelArticles } from "./parser/channel.ts";
import {
	ensureOutputDir,
	getArticleFilename,
	mergeArticles,
	saveArticle,
	saveIndex,
} from "./utils/files.ts";
import { delay, extractChannelId } from "./utils/helpers.ts";

/**
 * Главная функция парсера
 */
async function main(): Promise<void> {
	const channelUrl = process.argv[2];

	if (!channelUrl) {
		console.error("❌ Использование: bun run start <URL канала Дзен>");
		console.error(
			"   Пример: bun run start https://dzen.ru/id/684ea66733562a4b41c6e5cd",
		);
		process.exit(1);
	}

	const channelId = extractChannelId(channelUrl);
	console.log(`🔍 ID канала: ${channelId}`);

	const outputDir = join(process.cwd(), "output", channelId);
	await ensureOutputDir(outputDir);
	console.log(`📁 Папка для статей: ${outputDir}`);

	console.log("🚀 Запуск браузера...");
	const { browser, context } = await createBrowser();

	try {
		// Получаем список статей
		const articles = await parseChannelArticles(context, channelUrl);

		// Сохраняем индекс
		await saveIndex(outputDir, articles);
		console.log("📋 Индекс сохранён в index.md");

		// Парсим каждую статью
		for (const [i, article] of articles.entries()) {
			console.log(
				`\n📖 Парсинг статьи ${i + 1}/${articles.length}: ${article.title}`,
			);

			try {
				const content = await parseArticleContent(context, article.url);
				const filename = getArticleFilename(i, article.title);

				await saveArticle(outputDir, filename, article, content);
				console.log(`   ✅ Сохранено: ${filename}`);

				await delay(DEFAULT_CONFIG.requestDelay);
			} catch (error) {
				console.error(`   ❌ Ошибка при парсинге: ${error}`);
			}
		}

		// Склеиваем все статьи
		console.log("\n📚 Склеиваем все статьи...");
		await mergeArticles(outputDir, articles);

		console.log(`\n🎉 Готово! Все статьи сохранены в ${outputDir}`);
	} finally {
		await closeBrowser(browser);
	}
}

main().catch(console.error);
