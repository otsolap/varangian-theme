import { expect, test } from 'vitest';
import { fillToken, withDefaults } from '../src/lib/labels';

test('withDefaults ignores an undefined override', () => {
	expect(
		withDefaults({ title: 'About cookies' }, { title: undefined }),
	).toEqual({
		title: 'About cookies',
	});
});

test('fillToken keeps a dollar sign in the value', () => {
	expect(fillToken('Price: {cost}', '{cost}', '$12')).toBe('Price: $12');
});
