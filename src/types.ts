/**
 * Типы данных для парсера Дзен
 */

/** Превью статьи из списка канала */
export interface ArticlePreview {
	title: string;
	url: string;
	date: string;
}

/** Конфигурация парсера */
export interface ParserConfig {
	/** User-Agent для запросов */
	userAgent: string;
	/** Таймаут ожидания элементов (мс) */
	selectorTimeout: number;
	/** Задержка между запросами (мс) */
	requestDelay: number;
	/** Задержка для рендеринга страницы (мс) */
	renderDelay: number;
	/** Задержка при скролле (мс) */
	scrollDelay: number;
	/** Количество попыток без новых элементов перед остановкой скролла */
	maxNoChangeAttempts: number;
}
