import { describe, expect, it } from 'vitest';

import { splitEmoji } from '@/utils/emoji';

describe('splitEmoji', () => {
	it('puts each emoji at an odd index', () => {
		expect(
			splitEmoji('Landing page de Apeperia 🚀, una startup. 🌐'),
		).toStrictEqual([
			'Landing page de Apeperia ',
			'🚀',
			', una startup. ',
			'🌐',
			'',
		]);
	});

	it('keeps joined and variation-selector emoji whole', () => {
		expect(splitEmoji('un programador 👨‍💻 y un pincel 🖌️')).toStrictEqual([
			'un programador ',
			'👨‍💻',
			' y un pincel ',
			'🖌️',
			'',
		]);
	});

	it('returns text without emoji as is', () => {
		expect(splitEmoji('Lista de tareas.')).toStrictEqual([
			'Lista de tareas.',
		]);
	});
});
