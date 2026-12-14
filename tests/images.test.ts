import { expect, test, vi } from 'vitest';
import {
	hasRenderableImage,
	imageView,
	remoteImageSrc,
	resolveLocalImage,
} from '../src/lib/images';

test('http and https addresses are remote', () => {
	expect(remoteImageSrc('https://cdn.example/a.jpg')).toBe(
		'https://cdn.example/a.jpg',
	);
	expect(remoteImageSrc('http://cdn.example/a.jpg')).toBe(
		'http://cdn.example/a.jpg',
	);
});

test('an emdash path is remote', () => {
	expect(remoteImageSrc('/_emdash/photo.jpg')).toBe('/_emdash/photo.jpg');
});

test('a local image resolves through the asset key', () => {
	const hero = resolveLocalImage('/images/hero.jpg');

	expect(hero).toBe(resolveLocalImage('hero.jpg'));
	expect(hero).toBe(resolveLocalImage('src/assets/images/hero.jpg'));
	expect(hero).toMatchObject({ src: '/src/assets/images/hero.jpg' });
});

test('a missing local file does not resolve', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

	expect(resolveLocalImage('/images/missing.jpg')).toBeUndefined();
	expect(warn).toHaveBeenCalledOnce();

	warn.mockRestore();
});

test('imageView reports show from the lookup', () => {
	expect(imageView('https://cdn.example/a.jpg')).toEqual({
		source: 'https://cdn.example/a.jpg',
		remote: 'https://cdn.example/a.jpg',
		show: true,
	});
	expect(imageView('/images/hero.jpg').show).toBe(true);
	expect(imageView('/images/hero.jpg').remote).toBeUndefined();
	expect(hasRenderableImage(undefined)).toBe(false);
	expect(imageView(undefined)).toEqual({
		source: '',
		remote: undefined,
		show: false,
	});
});
