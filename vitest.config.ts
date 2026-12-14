import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		alias: {
			'virtual:varangian-theme/images': fileURLToPath(
				new URL('./tests/stubs/images.ts', import.meta.url),
			),
		},
	},
	test: {
		environment: 'node',
		include: ['tests/**/*.test.ts'],
	},
});
