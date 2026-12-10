import type { ImageMetadata } from 'astro';
import { imageModules } from 'virtual:varangian-theme/images';

function toAssetKey(src: string): string {
	if (src.startsWith('/src/assets/')) return src;
	if (src.startsWith('src/assets/')) return `/${src}`;
	if (src.startsWith('/images/')) return `/src/assets${src}`;
	return `/src/assets/images/${src.replace(/^\//, '')}`;
}

/** A photo URL from the CMS or another host. Repo files stay on the local lookup. */
export function remoteImageSrc(src: string): string | undefined {
	if (/^https?:\/\//i.test(src)) return src;
	if (src.startsWith('/_emdash/')) return src;
	return undefined;
}

/** Map a JSON `image.src` such as `/images/hero.jpg` to `src/assets/images/hero.jpg`. */
export function resolveLocalImage(src: string): ImageMetadata | undefined {
	if (remoteImageSrc(src)) return undefined;

	const key = toAssetKey(src);
	const match = imageModules[key];

	if (!match) {
		console.warn(
			`[images] "${src}" not found. Add the file under src/assets/images/ (looked up as ${key}).`,
		);
		return undefined;
	}

	return match.default;
}

export function hasRenderableImage(src: string | undefined): boolean {
	if (!src) return false;
	if (remoteImageSrc(src)) return true;
	return Boolean(resolveLocalImage(src));
}

/** One lookup for a block image. A missing local file warns once. */
export function imageView(src: string | undefined): {
	source: string;
	remote: string | undefined;
	show: boolean;
} {
	const source = src ?? '';
	return {
		source,
		remote: remoteImageSrc(source),
		show: hasRenderableImage(source),
	};
}
