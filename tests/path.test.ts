import { expect, test } from 'vitest';
import { isCurrentPath, sameHref } from '../src/lib/path';

test('an absolute href is not the current page', () => {
	expect(isCurrentPath('/contact', 'https://example.com/contact')).toBe(false);
	expect(isCurrentPath('/contact', 'http://example.com/contact')).toBe(false);
	expect(isCurrentPath('/contact', 'mailto:a@example.com')).toBe(false);
});

test('query and hash do not change the page match', () => {
	expect(isCurrentPath('/blog/', '/blog?page=2#top')).toBe(true);
	expect(isCurrentPath('/blog?page=2', '/blog')).toBe(true);
	expect(isCurrentPath('/blog#top', '/blog')).toBe(true);
});

test('a trailing slash matches the same path', () => {
	expect(isCurrentPath('/blog/', '/blog')).toBe(true);
	expect(isCurrentPath('/', '/')).toBe(true);
	expect(isCurrentPath('/', '/blog')).toBe(false);
});

test('sameHref keeps an absolute URL', () => {
	expect(
		sameHref('https://example.com/contact', 'https://example.com/contact'),
	).toBe(true);
	expect(
		sameHref('https://example.com/contact/', 'https://example.com/contact'),
	).toBe(true);
});

test('an absolute call to action is not the same href as the site path', () => {
	expect(sameHref('https://example.com/about', '/about')).toBe(false);
});
