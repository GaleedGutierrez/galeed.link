import { describe, expect, it } from 'vitest';

import { toJsonLd } from '@/utils/jsonLd';

const person = (name: string) =>
	({ '@context': 'https://schema.org', '@type': 'Person', name }) as const;

describe('toJsonLd', () => {
	it.each(['Escuela "Escolástico Zegada"', "O'Higgins & Cía."])(
		'keeps %s free of HTML entities',
		(name) => {
			const json = toJsonLd(person(name));

			expect(json).not.toMatch(/&(?:quot|apos|amp);/);
			expect(JSON.parse(json)).toStrictEqual(person(name));
		},
	);

	it('keeps text from closing the script element', () => {
		const name = '</script><!--<script>';
		const json = toJsonLd(person(name));

		expect(json).not.toContain('<');
		expect(JSON.parse(json)).toStrictEqual(person(name));
	});
});
