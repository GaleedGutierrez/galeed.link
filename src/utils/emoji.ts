/** One emoji: a pictograph plus its modifiers, variation selectors and ZWJ parts. */
const EMOJI =
	/(\p{Extended_Pictographic}(?:\p{Emoji_Modifier}|️|‍\p{Extended_Pictographic})*)/u;

/**
 * Splits text around its emoji so they can be hidden from screen readers.
 * @param text - Plain text that may contain emoji.
 * @returns The parts in order: text at even indexes, emoji at odd ones.
 */
export const splitEmoji = (text: string): string[] => text.split(EMOJI);
