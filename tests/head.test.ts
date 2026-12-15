import assert from 'node:assert/strict';
import { afterEach, test, vi } from 'vitest';
import {
	CONSENT_EVENT,
	type ConsentChoice,
} from '../src/scripts/cookie-consent';
import { measurementId } from '../src/lib/head';

interface ScriptStub {
	async: boolean;
	fetchPriority: string;
	src: string;
}

interface Harness {
	scripts: ScriptStub[];
	commandsAtAppend: unknown[][];
	reloaded: boolean;
	dispatch(choice: ConsentChoice): void;
}

function commands(dataLayer: IArguments[] | undefined) {
	return (dataLayer ?? []).map((entry) =>
		Array.from(entry as ArrayLike<unknown>),
	);
}

function installDom(dataset: Record<string, string> = {}): Harness {
	const scripts: ScriptStub[] = [];
	const commandsAtAppend: unknown[][] = [];
	const listeners = new Map<string, Array<(event: Event) => void>>();
	let reloaded = false;
	const dataLayer: IArguments[] = [];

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
				commandsAtAppend.push(
					commands(
						(globalThis as { window?: { dataLayer?: IArguments[] } }).window
							?.dataLayer,
					),
				);
			},
		},
		createElement(tag: string) {
			assert.equal(tag, 'script');
			const script: ScriptStub = { async: false, fetchPriority: '', src: '' };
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
		commandsAtAppend,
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

async function start(value: string) {
	vi.resetModules();
	const analytics = await import('../src/scripts/google-analytics');
	analytics.startGoogleAnalytics(value);
	return commands(window.dataLayer);
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.resetModules();
});

test('measurementId keeps a GA4 id', () => {
	assert.equal(measurementId('G-ABC123'), 'G-ABC123');
	assert.equal(measurementId(undefined), undefined);
	assert.equal(measurementId(''), undefined);
	assert.equal(measurementId('G-'), undefined);
	assert.equal(measurementId('UA-123'), undefined);
	assert.equal(measurementId('G-abc_1'), undefined);
	assert.equal(measurementId(' G-ABC'), undefined);
});

test('a valid id waits for a statistics choice', async () => {
	const dom = installDom();
	const queued = await start('G-TEST');

	assert.equal(dom.scripts.length, 0);
	assert.deepEqual(queued, []);
	assert.equal(dom.reloaded, false);
});

test('a saved statistics choice loads the tag and then grants storage', async () => {
	const dom = installDom({
		consentNecessary: '1',
		consentStatistics: '1',
		consentMarketing: '0',
	});
	const queued = await start('G-TEST');

	assert.equal(dom.scripts.length, 1);
	assert.equal(dom.scripts[0]?.async, true);
	assert.equal(
		dom.scripts[0]?.src,
		'https://www.googletagmanager.com/gtag/js?id=G-TEST',
	);
	assert.deepEqual(dom.commandsAtAppend, [[]]);
	assert.deepEqual(queued[0]?.[2], {
		analytics_storage: 'denied',
		ad_storage: 'denied',
		ad_user_data: 'denied',
		ad_personalization: 'denied',
	});
	assert.equal(queued[1]?.[0], 'js');
	assert.deepEqual(queued[2], ['config', 'G-TEST']);
	assert.deepEqual(queued[3]?.[2], {
		analytics_storage: 'granted',
		ad_storage: 'denied',
		ad_user_data: 'denied',
		ad_personalization: 'denied',
	});
	assert.equal(dom.reloaded, false);
});

test('a saved necessary-only choice does not load the tag', async () => {
	const dom = installDom({
		consentNecessary: '1',
		consentStatistics: '0',
		consentMarketing: '0',
	});
	await start('G-TEST');

	assert.equal(dom.scripts.length, 0);
	assert.equal(dom.reloaded, false);
});

test('a statistics refusal before a grant does not reload', async () => {
	const dom = installDom();
	await start('G-TEST');
	dom.dispatch({ necessary: true, statistics: false, marketing: true });

	assert.equal(dom.scripts.length, 0);
	assert.equal(dom.reloaded, false);
	const update = commands(window.dataLayer).at(-1);
	assert.equal(update?.[0], 'consent');
	assert.equal(update?.[1], 'update');
	assert.deepEqual(update?.[2], {
		analytics_storage: 'denied',
		ad_storage: 'granted',
		ad_user_data: 'granted',
		ad_personalization: 'granted',
	});
});

test('a statistics refusal after a grant reloads the page', async () => {
	const dom = installDom();
	await start('G-TEST');
	dom.dispatch({ necessary: true, statistics: true, marketing: false });
	dom.dispatch({ necessary: true, statistics: false, marketing: false });

	assert.equal(dom.reloaded, true);
});

test('an invalid id does not load gtag', async () => {
	const dom = installDom();
	const queued = await start('not-an-id');

	assert.equal(dom.scripts.length, 0);
	assert.deepEqual(queued, []);
	dom.dispatch({ necessary: true, statistics: true, marketing: true });
	assert.equal(dom.scripts.length, 0);
	assert.equal(dom.reloaded, false);
});
