import TurndownService from "turndown";

/**
 * Создаёт настроенный экземпляр Turndown для конвертации HTML → Markdown
 */
function createTurndownService(): TurndownService {
	const turndown = new TurndownService({
		headingStyle: "atx",
		codeBlockStyle: "fenced",
		bulletListMarker: "-",
	});

	// Удаляем script, style, noscript
	turndown.addRule("removeScripts", {
		filter: ["script", "style", "noscript"],
		replacement: () => "",
	});

	// Обработка изображений
	turndown.addRule("images", {
		filter: "img",
		replacement: (_content, node) => {
			const img = node as Element;
			const alt = img.getAttribute("alt") || "";
			const src = img.getAttribute("src") || img.getAttribute("data-src") || "";
			return src ? `![${alt}](${src})\n\n` : "";
		},
	});

	return turndown;
}

// Singleton экземпляр
const turndownService = createTurndownService();

/**
 * Конвертирует HTML в Markdown
 */
export function htmlToMarkdown(html: string): string {
	return turndownService.turndown(html);
}
