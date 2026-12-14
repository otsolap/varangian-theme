import assert from 'node:assert/strict';
import { test } from 'vitest';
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
	assert.ok(next);
	return next;
}

test('the site hostname is an image domain', () => {
	const next = setup('https://varjaginkaarti.fi');
	assert.deepEqual(next.image?.domains, ['varjaginkaarti.fi']);
});

test('a site value that is not a URL adds no image key', () => {
	assert.equal(setup('not a url').image, undefined);
	assert.equal(setup(undefined).image, undefined);
});

test('the Vite plugin resolves the virtual image and icon modules', () => {
	const plugin = setup('https://example.com').vite.plugins[0];
	assert.equal(
		plugin.resolveId('virtual:varangian-theme/images'),
		'\0virtual:varangian-theme/images',
	);
	assert.equal(
		plugin.resolveId('virtual:varangian-theme/icons'),
		'\0virtual:varangian-theme/icons',
	);
	assert.equal(
		plugin.load('\0virtual:varangian-theme/images'),
		"export const imageModules = import.meta.glob('/src/assets/images/**/*.{jpeg,jpg,png,gif,webp,avif}', { eager: true });",
	);
	assert.equal(
		plugin.load('\0virtual:varangian-theme/icons'),
		"export const icons = import.meta.glob('/src/assets/images/icons/*.svg', { eager: true });",
	);
});
