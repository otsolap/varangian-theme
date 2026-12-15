import { expect, test } from 'vitest';
import {
	COOKIE_ROW_NAMES,
	cookiePageCopy,
	cookiePageRows,
	cookiePageText,
	fillToken,
	withDefaults,
} from '../src/lib/labels';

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

test('cookiePageText with no input matches the English defaults', () => {
	const text = cookiePageText();

	expect(text).toEqual({
		...cookiePageCopy,
		rows: cookiePageRows,
	});
	expect(Object.keys(text.rows)).toEqual([...COOKIE_ROW_NAMES]);
});

test('a row purpose override keeps that row lifetime', () => {
	const text = cookiePageText({
		rows: {
			_ga: { purpose: 'Counts visits.' },
		},
	});

	expect(text.rows._ga.purpose).toBe('Counts visits.');
	expect(text.rows._ga.lifetime).toBe(cookiePageRows._ga.lifetime);
	expect(text.rows.PREF).toEqual(cookiePageRows.PREF);
	expect(text.title).toBe(cookiePageCopy.title);
});
