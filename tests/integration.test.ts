import { expect, test } from 'vitest';
import varangianTheme from '../integration.mjs';

interface ThemePlugin {
	resolveId: (id: string) => string | undefined;
	load: (id: string) => string | undefined;
}

interface ThemeConfig {
	image?: { domains: string[] };
	vite: {
		plugins: ThemePlugin[];
	};
}

function setup(site?: string): ThemeConfig {
	const theme = varangianTheme();
	let next: ThemeConfig | undefined;

	theme.hooks['astro:config:setup']({
		config: { site },
		updateConfig(patch: ThemeConfig) {
			next = patch;
		},
	});

	if (!next) throw new Error('updateConfig was not called');
	return next;
}

test('the site hostname is an image domain', () => {
	const next = setup('https://varjaginkaarti.fi');
	expect(next.image?.domains).toEqual(['varjaginkaarti.fi']);
});

test('a site value that is not a URL adds no image key', () => {
	expect(setup('not a url').image).toBeUndefined();
	expect(setup(undefined).image).toBeUndefined();
});

test('the Vite plugin resolves the virtual image and icon modules', () => {
	const imagesId = '\0virtual:varangian-theme/images';
	const iconsId = '\0virtual:varangian-theme/icons';
	const plugin = setup('https://example.com').vite.plugins[0];

	expect(plugin.resolveId('virtual:varangian-theme/images')).toBe(imagesId);
	expect(plugin.resolveId('virtual:varangian-theme/icons')).toBe(iconsId);
	expect(plugin.load(imagesId)).toBe(
		"export const imageModules = import.meta.glob('/src/assets/images/**/*.{jpeg,jpg,png,gif,webp,avif}', { eager: true });",
	);
	expect(plugin.load(iconsId)).toBe(
		"export const icons = import.meta.glob('/src/assets/images/icons/*.svg', { eager: true });",
	);
});
