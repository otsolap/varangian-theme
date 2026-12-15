import assert from 'node:assert/strict';
import { afterEach, test, vi } from 'vitest';
import {
	CONSENT_EVENT,
	type ConsentChoice,
} from '../src/scripts/cookie-consent';
import { analyticsTag } from '../src/lib/head';

interface ScriptStub {
	async: boolean;
	referrerPolicy: string;
	src: string;
}

interface Harness {
	scripts: ScriptStub[];
	layersAtAppend: unknown[][];
	readonly reloaded: boolean;
	dispatch(choice: ConsentChoice): void;
}

const GA4 = { vendor: 'ga4', id: 'G-TEST' };
const GTM = { vendor: 'gtm', id: 'GTM-TEST' };
const MATOMO = {
	vendor: 'matomo',
	url: 'https://matomo.example/sub',
	id: '3',
};

function gtmEvent(entry: unknown) {
	if (typeof entry !== 'object' || entry === null || !('event' in entry))
		return undefined;
	return entry.event;
}

function isList(entry: unknown): entry is ArrayLike<unknown> {
	return (
		typeof entry === 'object' &&
		entry !== null &&
		'length' in entry &&
		typeof entry.length === 'number'
	);
}

function snapshot(dataLayer: unknown[]): unknown[] {
	return dataLayer.map((entry) => (isList(entry) ? Array.from(entry) : entry));
}

function commands(dataLayer: unknown[] | undefined): unknown[][] {
	return (dataLayer ?? []).flatMap((entry) =>
		isList(entry) ? [Array.from(entry)] : [],
	);
}

function consentState(
	statistics: 'granted' | 'denied',
	marketing: 'granted' | 'denied',
) {
	return {
		analytics_storage: statistics,
		ad_storage: marketing,
		ad_user_data: marketing,
		ad_personalization: marketing,
	};
}

function installDom(dataset: Record<string, string> = {}): Harness {
	const scripts: ScriptStub[] = [];
	const layersAtAppend: unknown[][] = [];
	const listeners = new Map<string, Array<(event: Event) => void>>();
	const dataLayer: unknown[] = [];
	let reloaded = false;

	vi.stubGlobal('window', {
		dataLayer,
		location: {
			reload() {
				reloaded = true;
			},
		},
	});
	vi.stubGlobal('document', {
		documentElement: { dataset: { ...dataset } },
		head: {
			append(script: ScriptStub) {
				scripts.push(script);
				layersAtAppend.push(snapshot(dataLayer));
			},
		},
		createElement(tag: string) {
			assert.equal(tag, 'script');
			const script: ScriptStub = { async: false, referrerPolicy: '', src: '' };
			return script;
		},
		addEventListener(type: string, listener: (event: Event) => void) {
			const list = listeners.get(type) ?? [];
			list.push(listener);
			listeners.set(type, list);
		},
		dispatchEvent(event: Event) {
			for (const listener of listeners.get(event.type) ?? []) listener(event);
			return true;
		},
	});

	return {
		scripts,
		layersAtAppend,
		get reloaded() {
			return reloaded;
		},
		dispatch(choice: ConsentChoice) {
			document.dispatchEvent(
				new CustomEvent(CONSENT_EVENT, { detail: choice }),
			);
		},
	};
}

async function start(value: unknown) {
	vi.resetModules();
	const analytics = await import('../src/scripts/analytics');
	analytics.startAnalytics(value);
	return commands(window.dataLayer);
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.resetModules();
});

test('analyticsTag keeps a ga4, gtm, or matomo tag', () => {
	assert.deepEqual(analyticsTag({ vendor: 'ga4', id: 'G-ABC123' }), {
		vendor: 'ga4',
		id: 'G-ABC123',
	});
	assert.deepEqual(analyticsTag({ vendor: 'gtm', id: 'GTM-ABC123' }), {
		vendor: 'gtm',
		id: 'GTM-ABC123',
	});
	assert.deepEqual(analyticsTag(MATOMO), {
		vendor: 'matomo',
		url: 'https://matomo.example/sub/',
		id: '3',
	});
	assert.equal(analyticsTag(undefined), undefined);
	assert.equal(analyticsTag({ vendor: 'ga4', id: '' }), undefined);
	assert.equal(analyticsTag({ vendor: 'ga4', id: 'G-' }), undefined);
	assert.equal(analyticsTag({ vendor: 'ga4', id: 'UA-123' }), undefined);
	assert.equal(analyticsTag({ vendor: 'ga4', id: 'G-abc_1' }), undefined);
	assert.equal(analyticsTag({ vendor: 'ga4', id: ' G-ABC' }), undefined);
	assert.equal(analyticsTag({ vendor: 'gtm', id: 'G-ABC123' }), undefined);
	assert.equal(analyticsTag({ vendor: 'gtm', id: 'GTM-' }), undefined);
	assert.equal(analyticsTag({ vendor: 'ga4', id: 'GTM-ABC' }), undefined);
	assert.equal(
		analyticsTag({ vendor: 'matomo', url: 'javascript:alert(1)', id: '1' }),
		undefined,
	);
	assert.equal(
		analyticsTag({
			vendor: 'matomo',
			url: 'https://user:pass@matomo.example/',
			id: '1',
		}),
		undefined,
	);
	assert.equal(
		analyticsTag({
			vendor: 'matomo',
			url: 'https://matomo.example/matomo.php?x=1',
			id: '1',
		}),
		undefined,
	);
	assert.equal(
		analyticsTag({ vendor: 'matomo', url: 'https://matomo.example/', id: '0' }),
		undefined,
	);
	assert.equal(analyticsTag({ vendor: 'other', id: '1' }), undefined);
});

test('a valid ga4 id waits for a statistics choice', async () => {
	const dom = installDom();
	const queued = await start(GA4);

	assert.equal(dom.scripts.length, 0);
	assert.deepEqual(queued, []);
	assert.equal(dom.reloaded, false);
});

test('a saved statistics choice loads ga4 and then grants storage', async () => {
	const dom = installDom({
		consentNecessary: '1',
		consentStatistics: '1',
		consentMarketing: '0',
	});
	const queued = await start(GA4);

	assert.equal(dom.scripts.length, 1);
	assert.equal(dom.scripts[0]?.async, true);
	assert.equal(dom.scripts[0]?.referrerPolicy, 'no-referrer');
	assert.equal(
		dom.scripts[0]?.src,
		'https://www.googletagmanager.com/gtag/js?id=G-TEST',
	);
	assert.deepEqual(dom.layersAtAppend, [[]]);
	assert.deepEqual(queued[0]?.[2], consentState('denied', 'denied'));
	assert.equal(queued[1]?.[0], 'js');
	assert.deepEqual(queued[2], ['config', 'G-TEST']);
	assert.deepEqual(queued[3]?.[2], consentState('granted', 'denied'));
	assert.equal(dom.reloaded, false);
});

test('a saved necessary-only choice does not load ga4', async () => {
	const dom = installDom({
		consentNecessary: '1',
		consentStatistics: '0',
		consentMarketing: '0',
	});
	await start(GA4);

	assert.equal(dom.scripts.length, 0);
	assert.equal(dom.reloaded, false);
});

test('a statistics refusal before a ga4 grant does not reload', async () => {
	const dom = installDom();
	await start(GA4);
	dom.dispatch({ necessary: true, statistics: false, marketing: true });

	assert.equal(dom.scripts.length, 0);
	assert.equal(dom.reloaded, false);
	const update = commands(window.dataLayer).at(-1);
	assert.equal(update?.[0], 'consent');
	assert.equal(update?.[1], 'update');
	assert.deepEqual(update?.[2], consentState('denied', 'granted'));
});

test('a statistics refusal after a ga4 grant reloads the page', async () => {
	const dom = installDom();
	await start(GA4);
	dom.dispatch({ necessary: true, statistics: true, marketing: false });
	dom.dispatch({ necessary: true, statistics: false, marketing: false });

	assert.equal(dom.reloaded, true);
});

test('a marketing change after a ga4 grant does not reload', async () => {
	const dom = installDom();
	await start(GA4);
	dom.dispatch({ necessary: true, statistics: true, marketing: false });
	dom.dispatch({ necessary: true, statistics: true, marketing: true });

	assert.equal(dom.scripts.length, 1);
	assert.equal(dom.reloaded, false);
	const update = commands(window.dataLayer).at(-1);
	assert.deepEqual(update?.[2], consentState('granted', 'granted'));
});

test('an invalid tag does not load a script', async () => {
	const dom = installDom();
	const queued = await start({ vendor: 'ga4', id: 'not-an-id' });

	assert.equal(dom.scripts.length, 0);
	assert.deepEqual(queued, []);
	dom.dispatch({ necessary: true, statistics: true, marketing: true });
	assert.equal(dom.scripts.length, 0);
	assert.equal(dom.reloaded, false);
});

test('a saved statistics choice loads the tag manager container', async () => {
	const dom = installDom({
		consentNecessary: '1',
		consentStatistics: '1',
		consentMarketing: '0',
	});
	await start(GTM);
	const layerAtAppend = dom.layersAtAppend[0];

	assert.equal(dom.scripts.length, 1);
	assert.equal(
		dom.scripts[0]?.src,
		'https://www.googletagmanager.com/gtm.js?id=GTM-TEST',
	);
	assert.deepEqual(layerAtAppend?.[0], [
		'consent',
		'default',
		consentState('denied', 'denied'),
	]);
	assert.deepEqual(layerAtAppend?.[1], [
		'consent',
		'update',
		consentState('granted', 'denied'),
	]);
	assert.equal(gtmEvent(layerAtAppend?.[2]), 'gtm.js');
	assert.deepEqual(snapshot(window.dataLayer ?? []), layerAtAppend);
	assert.equal(dom.reloaded, false);
});

test('a marketing choice loads the tag manager container', async () => {
	const dom = installDom();
	await start(GTM);
	dom.dispatch({ necessary: true, statistics: false, marketing: true });

	assert.equal(dom.scripts.length, 1);
	assert.equal(dom.reloaded, false);
	assert.deepEqual(dom.layersAtAppend[0]?.[1], [
		'consent',
		'update',
		consentState('denied', 'granted'),
	]);
});

test('a necessary-only choice does not load the tag manager container', async () => {
	const dom = installDom();
	await start(GTM);
	dom.dispatch({ necessary: true, statistics: false, marketing: false });

	assert.equal(dom.scripts.length, 0);
	assert.equal(dom.reloaded, false);
});

test('a later marketing grant updates gtm consent after the container starts', async () => {
	const dom = installDom();
	await start(GTM);
	dom.dispatch({ necessary: true, statistics: true, marketing: false });
	dom.dispatch({ necessary: true, statistics: true, marketing: true });
	const layer = window.dataLayer ?? [];
	const startIndex = layer.findIndex((entry) => gtmEvent(entry) === 'gtm.js');
	const afterStart = commands(layer.slice(startIndex + 1));

	assert.equal(dom.scripts.length, 1);
	assert.equal(dom.reloaded, false);
	assert.deepEqual(afterStart, [
		['consent', 'update', consentState('granted', 'granted')],
	]);
});

test('a marketing refusal after a gtm grant reloads the page', async () => {
	const dom = installDom();
	await start(GTM);
	dom.dispatch({ necessary: true, statistics: false, marketing: true });
	dom.dispatch({ necessary: true, statistics: false, marketing: false });

	assert.equal(dom.reloaded, true);
});

test('a saved statistics choice loads matomo', async () => {
	const dom = installDom({
		consentNecessary: '1',
		consentStatistics: '1',
		consentMarketing: '1',
	});
	const queued = await start(MATOMO);

	assert.equal(dom.scripts.length, 1);
	assert.equal(dom.scripts[0]?.async, true);
	assert.equal(dom.scripts[0]?.referrerPolicy, 'no-referrer');
	assert.equal(dom.scripts[0]?.src, 'https://matomo.example/sub/matomo.js');
	assert.deepEqual(window._paq, [
		['requireConsent'],
		['setConsentGiven'],
		['setTrackerUrl', 'https://matomo.example/sub/matomo.php'],
		['setSiteId', '3'],
		['trackPageView'],
		['enableLinkTracking'],
	]);
	assert.deepEqual(queued, []);
	assert.equal(dom.reloaded, false);
});

test('a necessary-only choice does not load matomo', async () => {
	const dom = installDom();
	await start(MATOMO);
	dom.dispatch({ necessary: true, statistics: false, marketing: true });

	assert.equal(dom.scripts.length, 0);
	assert.equal(window._paq, undefined);
	assert.equal(dom.reloaded, false);
});

test('a statistics refusal after a matomo grant reloads the page', async () => {
	const dom = installDom();
	await start(MATOMO);
	dom.dispatch({ necessary: true, statistics: true, marketing: false });
	dom.dispatch({ necessary: true, statistics: false, marketing: false });

	assert.equal(dom.reloaded, true);
});
