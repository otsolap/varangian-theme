import { expect, test } from 'vitest';
import {
	astroImageFrame,
	astroImageWidths,
	mediaAbsolute,
	type AstroImageFrame,
} from '../src/lib/astro-image';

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
	carousel: {
		sizes:
			'(width >= 1024px) calc((min(90rem, 100vw) - 7rem) / 3.5), (width >= 768px) calc((100vw - 6rem) / 2.5), calc((100vw - 5rem) / 1.5)',
		cap: 960,
	},
};

test('each frame returns its sizes string and cap', () => {
	for (const frame of Object.keys(frames) as AstroImageFrame[]) {
		expect(astroImageFrame(frame)).toEqual(frames[frame]);
	}
});

test('a missing width uses the cap', () => {
	expect(astroImageWidths(undefined, 1920)).toEqual([
		640, 750, 828, 960, 1080, 1280, 1600, 1920,
	]);
	expect(astroImageWidths(0, 1280)).toEqual([640, 750, 828, 960, 1080, 1280]);
	expect(astroImageWidths(-20, 960)).toEqual([640, 750, 828, 960]);
	expect(astroImageWidths(0.4, 960)).toEqual([640, 750, 828, 960]);
});

test('the list stops at the smaller of the file width and the cap', () => {
	expect(astroImageWidths(1000, 1920)).toEqual([640, 750, 828, 960, 1000]);
	expect(astroImageWidths(2000, 1600)).toEqual([
		640, 750, 828, 960, 1080, 1280, 1600,
	]);
	expect(astroImageWidths(100, 1920)).toEqual([100]);
});

test('the limit itself is in the list when it is not a step', () => {
	expect(astroImageWidths(640, 1920)).toEqual([640]);
	expect(astroImageWidths(undefined, 100)).toEqual([100]);
});

test('a limit below 1 returns an empty list', () => {
	expect(astroImageWidths(undefined, 0)).toEqual([]);
	expect(astroImageWidths(undefined, -5)).toEqual([]);
	expect(astroImageWidths(10, 0.5)).toEqual([]);
});

test('an https URL and a protocol-relative URL stay as they are', () => {
	expect(
		mediaAbsolute('https://cdn.example/a.jpg', 'https://example.com'),
	).toBe('https://cdn.example/a.jpg');
	expect(mediaAbsolute('//cdn.example/a.jpg', 'https://example.com')).toBe(
		'//cdn.example/a.jpg',
	);
});

test('a root path with an origin becomes that origin', () => {
	expect(mediaAbsolute('/_emdash/photo.jpg', 'https://varjaginkaarti.fi')).toBe(
		'https://varjaginkaarti.fi/_emdash/photo.jpg',
	);
});

test('a bad origin or an empty origin stays as the input', () => {
	expect(mediaAbsolute('/_emdash/photo.jpg', 'not a url')).toBe(
		'/_emdash/photo.jpg',
	);
	expect(mediaAbsolute('/_emdash/photo.jpg', '')).toBe('/_emdash/photo.jpg');
});
