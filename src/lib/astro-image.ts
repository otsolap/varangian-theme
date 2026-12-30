/** Width steps for a photo srcset. Never wider than the file or the slot. */
const STEPS = [640, 750, 828, 960, 1080, 1280, 1600, 1920] as const;

export type AstroImageFrame =
	| 'hero-full'
	| 'hero-split'
	| 'article-header'
	| 'post'
	| 'page'
	| 'image'
	| 'gallery'
	| 'carousel';

const FRAMES: Record<AstroImageFrame, { sizes: string; cap: number }> = {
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

export function astroImageFrame(frame: AstroImageFrame): {
	sizes: string;
	cap: number;
} {
	return FRAMES[frame];
}

export function astroImageWidths(
	originalWidth: number | undefined,
	cap: number,
): number[] {
	const original =
		originalWidth && originalWidth > 0 ? Math.round(originalWidth) : undefined;
	const limit = original ? Math.min(original, cap) : cap;
	if (!(limit >= 1)) return [];

	const widths = STEPS.filter((step) => step <= limit);
	if (!widths.includes(limit)) widths.push(limit);
	return widths.sort((left, right) => left - right);
}

/** Absolute URL for a same-origin CMS file. Other addresses stay as they are. */
export function mediaAbsolute(src: string, origin: string): string {
	if (/^https?:\/\//i.test(src)) return src;
	if (!src.startsWith('/') || src.startsWith('//') || !origin) return src;

	try {
		const resolved = new URL(src, origin);
		if (resolved.origin !== new URL(origin).origin) return src;
		return resolved.href;
	} catch {
		return src;
	}
}
