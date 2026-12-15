const GA4_ID = /^G-[A-Za-z0-9]+$/;
const GTM_ID = /^GTM-[A-Za-z0-9]+$/;
const MATOMO_ID = /^[1-9][0-9]*$/;

export interface Ga4Tag {
	vendor: 'ga4';
	id: string;
}

export interface GtmTag {
	vendor: 'gtm';
	id: string;
}

export interface MatomoTag {
	vendor: 'matomo';
	url: string;
	id: string;
}

export type AnalyticsTag = Ga4Tag | GtmTag | MatomoTag;

function isRecord(value: unknown): value is Record<string, unknown> {
	return !!value && typeof value === 'object';
}

function matomoUrl(value: unknown): string | undefined {
	if (typeof value !== 'string') return undefined;
	let url: URL;
	try {
		url = new URL(value);
	} catch {
		return undefined;
	}
	if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined;
	if (url.username || url.password || url.search || url.hash) return undefined;
	const path = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
	return `${url.origin}${path}`;
}

/** One ga4, gtm, or matomo tag, or `undefined` when the value is not one. */
export function analyticsTag(value: unknown): AnalyticsTag | undefined {
	if (!isRecord(value) || typeof value.id !== 'string') return undefined;
	const { id } = value;
	switch (value.vendor) {
		case 'ga4':
			if (!GA4_ID.test(id)) return undefined;
			return { vendor: 'ga4', id };
		case 'gtm':
			if (!GTM_ID.test(id)) return undefined;
			return { vendor: 'gtm', id };
		case 'matomo': {
			const url = matomoUrl(value.url);
			if (!url || !MATOMO_ID.test(id)) return undefined;
			return { vendor: 'matomo', url, id };
		}
		default:
			return undefined;
	}
}
