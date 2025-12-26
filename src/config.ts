import type { ParserConfig } from "./types.ts";

/**
 * Конфигурация парсера по умолчанию
 */
export const DEFAULT_CONFIG: ParserConfig = {
	userAgent:
		"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
	selectorTimeout: 30000,
	requestDelay: 500,
	renderDelay: 2000,
	scrollDelay: 1500,
	maxNoChangeAttempts: 3,
};

/**
 * CSS-селекторы для парсинга страниц Дзен
 */
export const SELECTORS = {
	/** Карточка статьи на странице канала */
	articleCard: '[class*="channel--card-article__cardWrapper"]',
	/** Ссылка с заголовком статьи */
	titleLink: 'a[class*="titleLink"]',
	/** Мета-информация (дата, просмотры) */
	meta: '[class*="channel--meta__meta"] span',
	/** Контент статьи — селекторы в порядке приоритета */
	articleContent: [
		'article [class*="article-render"]',
		'[class*="article__content"]',
		'[class*="article-render"]',
		"article",
		"main",
	],
	/** Элементы для удаления из статьи */
	removeFromArticle:
		'button, [class*="reactions"], [class*="share"], [class*="subscribe"]',
} as const;

/**
 * Регулярное выражение для определения даты в мета-информации
 */
export const DATE_PATTERN = /назад|вчера|сегодня|часов|минут|дней|недел|месяц/;
