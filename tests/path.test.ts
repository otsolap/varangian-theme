import assert from 'node:assert/strict';
import test from 'node:test';
import { isCurrentPath, sameHref } from '../src/lib/path.ts';

test('an absolute href is not the current page', () => {
	assert.equal(isCurrentPath('/contact', 'https://example.com/contact'), false);
	assert.equal(isCurrentPath('/contact', 'http://example.com/contact'), false);
	assert.equal(isCurrentPath('/contact', 'mailto:a@example.com'), false);
});

test('query and hash do not change the page match', () => {
	assert.equal(isCurrentPath('/blog/', '/blog?page=2#top'), true);
	assert.equal(isCurrentPath('/blog?page=2', '/blog'), true);
	assert.equal(isCurrentPath('/blog#top', '/blog'), true);
});

test('a trailing slash matches the same path', () => {
	assert.equal(isCurrentPath('/blog/', '/blog'), true);
	assert.equal(isCurrentPath('/', '/'), true);
	assert.equal(isCurrentPath('/', '/blog'), false);
});

test('sameHref keeps an absolute URL', () => {
	assert.equal(
		sameHref('https://example.com/contact', 'https://example.com/contact'),
		true,
	);
	assert.equal(
		sameHref('https://example.com/contact/', 'https://example.com/contact'),
		true,
	);
});

test('an absolute call to action is not the same href as the site path', () => {
	assert.equal(sameHref('https://example.com/about', '/about'), false);
});
