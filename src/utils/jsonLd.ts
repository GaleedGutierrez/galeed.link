import type { Graph, Thing, WithContext } from 'schema-dts';

/**
 * Serialize structured data for a `<script type="application/ld+json">`.
 * HTML entities aren't decoded inside a script, so quotes and ampersands stay
 * as JSON writes them. Only `<` is escaped, as a JSON escape: no text can then
 * close the element.
 * @param data - The JSON-LD document.
 * @returns JSON safe to use as the script's content.
 */
export const toJsonLd = (data: Graph | WithContext<Thing>): string =>
	JSON.stringify(data).replaceAll('<', String.raw`\u003c`);
