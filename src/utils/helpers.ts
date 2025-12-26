/**
 * Извлекает ID канала из URL Дзен
 * @throws Error если ID не найден
 */
export function extractChannelId(url: string): string {
	const match = url.match(/\/id\/([a-f0-9]+)/i);
	if (!match?.[1]) {
		throw new Error(`Не удалось извлечь ID канала из URL: ${url}`);
	}
	return match[1];
}

/**
 * Очищает строку для использования в качестве имени файла
 */
export function sanitizeFilename(title: string): string {
	return title
		.replace(/[<>:"/\\|?*]/g, "")
		.replace(/\s+/g, "_")
		.slice(0, 100);
}

/**
 * Форматирует номер статьи с ведущими нулями
 */
export function formatArticleNumber(index: number): string {
	return String(index + 1).padStart(3, "0");
}

/**
 * Создаёт задержку
 */
export function delay(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}
