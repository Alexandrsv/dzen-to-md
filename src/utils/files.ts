import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ArticlePreview } from "../types.ts";
import { formatArticleNumber, sanitizeFilename } from "./helpers.ts";

/**
 * Создаёт директорию для вывода
 */
export async function ensureOutputDir(outputDir: string): Promise<void> {
	await mkdir(outputDir, { recursive: true });
}

/**
 * Генерирует имя файла для статьи
 */
export function getArticleFilename(index: number, title: string): string {
	return `${formatArticleNumber(index)}_${sanitizeFilename(title)}.md`;
}

/**
 * Сохраняет статью в файл
 */
export async function saveArticle(
	outputDir: string,
	filename: string,
	article: ArticlePreview,
	content: string,
): Promise<void> {
	const fullContent = [
		`# ${article.title}`,
		"",
		`> [Источник](${article.url})`,
		`>`,
		`> Дата: ${article.date || "неизвестна"}`,
		"",
		"---",
		"",
		content,
		"",
	].join("\n");

	await writeFile(join(outputDir, filename), fullContent);
}

/**
 * Сохраняет индексный файл со списком статей
 */
export async function saveIndex(
	outputDir: string,
	articles: ArticlePreview[],
): Promise<void> {
	const indexContent = articles
		.map(
			(a, i) =>
				`${i + 1}. [${a.title}](${a.url}) — ${a.date || "дата неизвестна"}`,
		)
		.join("\n");

	await writeFile(
		join(outputDir, "index.md"),
		`# Статьи канала\n\n${indexContent}\n`,
	);
}

/**
 * Читает все файлы статей и возвращает их содержимое
 */
export async function readArticleFiles(
	outputDir: string,
	articles: ArticlePreview[],
): Promise<string[]> {
	const contents: string[] = [];

	for (let i = 0; i < articles.length; i++) {
		const article = articles[i];
		if (!article) continue;

		const filename = getArticleFilename(i, article.title);
		try {
			const content = await readFile(join(outputDir, filename), "utf-8");
			contents.push(content);
		} catch {
			console.log(`   ⚠️ Пропущен: ${filename}`);
		}
	}

	return contents;
}

/**
 * Склеивает все статьи в один файл
 */
export async function mergeArticles(
	outputDir: string,
	articles: ArticlePreview[],
): Promise<void> {
	const contents = await readArticleFiles(outputDir, articles);
	const separator = "\n\n---\n\n";

	// Прямой порядок
	await writeFile(join(outputDir, "all_articles.md"), contents.join(separator));
	console.log("   ✅ Сохранено: all_articles.md (прямой порядок)");

	// Обратный порядок
	await writeFile(
		join(outputDir, "all_articles_reversed.md"),
		[...contents].reverse().join(separator),
	);
	console.log("   ✅ Сохранено: all_articles_reversed.md (обратный порядок)");
}
