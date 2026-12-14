import assert from 'node:assert/strict';
import test from 'node:test';
import {
	astroImageFrame,
	astroImageWidths,
	mediaAbsolute,
	type AstroImageFrame,
} from '../src/lib/astro-image.ts';

const frames: Record<AstroImageFrame, { sizes: string; cap: number }> = {
	'hero-full': {
		sizes: '(width >= 1280px) 90rem, 100vw',
		cap: 1920,
	},
	'hero-split': {
		sizes: '(width >= 1280px) 45rem, (width >= 768px) 50vw, 100vw',
		cap: 1600,
	},
	'article-header': {
		sizes: '(width >= 1280px) 41.75rem, (width >= 768px) 50vw, 100vw',
		cap: 1600,
	},
	post: {
		sizes: '(width >= 768px) 22.5rem, min(100vw, 56.25rem)',
		cap: 1280,
	},
	page: {
		sizes:
			'(width >= 1280px) 42rem, (width >= 1024px) 50vw, (width >= 768px) 25rem, 18.75rem',
		cap: 1600,
	},
	image: {
		sizes:
			'(width >= 768px) min(84rem, calc(100vw - 6rem)), min(18rem, calc(100vw - 6rem))',
		cap: 1920,
	},
	gallery: {
		sizes:
			'(width >= 1280px) 21rem, (width >= 768px) calc(50vw - 2.5rem), min(20rem, calc(100vw - 4rem))',
		cap: 960,
	},
};

test('each frame returns its sizes string and cap', () => {
	for (const [frame, expected] of Object.entries(frames) as [
		AstroImageFrame,
		{ sizes: string; cap: number },
	][]) {
		assert.deepEqual(astroImageFrame(frame), expected);
	}
});

test('a missing width uses the cap', () => {
	assert.deepEqual(
		astroImageWidths(undefined, 1920),
		[640, 750, 828, 960, 1080, 1280, 1600, 1920],
	);
	assert.deepEqual(astroImageWidths(0, 1280), [640, 750, 828, 960, 1080, 1280]);
	assert.deepEqual(astroImageWidths(-20, 960), [640, 750, 828, 960]);
	assert.deepEqual(astroImageWidths(0.4, 960), [640, 750, 828, 960]);
});

test('the list stops at the smaller of the file width and the cap', () => {
	assert.deepEqual(astroImageWidths(1000, 1920), [640, 750, 828, 960, 1000]);
	assert.deepEqual(
		astroImageWidths(2000, 1600),
		[640, 750, 828, 960, 1080, 1280, 1600],
	);
	assert.deepEqual(astroImageWidths(100, 1920), [100]);
});

test('the limit itself is in the list when it is not a step', () => {
	assert.deepEqual(astroImageWidths(640, 1920), [640]);
	assert.deepEqual(astroImageWidths(undefined, 100), [100]);
});

test('a limit below 1 returns an empty list', () => {
	assert.deepEqual(astroImageWidths(undefined, 0), []);
	assert.deepEqual(astroImageWidths(undefined, -5), []);
	assert.deepEqual(astroImageWidths(10, 0.5), []);
});

test('an https URL and a protocol-relative URL stay as they are', () => {
	assert.equal(
		mediaAbsolute('https://cdn.example/a.jpg', 'https://example.com'),
		'https://cdn.example/a.jpg',
	);
	assert.equal(
		mediaAbsolute('//cdn.example/a.jpg', 'https://example.com'),
		'//cdn.example/a.jpg',
	);
});

test('a root path with an origin becomes that origin', () => {
	assert.equal(
		mediaAbsolute('/_emdash/photo.jpg', 'https://varjaginkaarti.fi'),
		'https://varjaginkaarti.fi/_emdash/photo.jpg',
	);
});

test('a bad origin or an empty origin stays as the input', () => {
	assert.equal(
		mediaAbsolute('/_emdash/photo.jpg', 'not a url'),
		'/_emdash/photo.jpg',
	);
	assert.equal(mediaAbsolute('/_emdash/photo.jpg', ''), '/_emdash/photo.jpg');
});
