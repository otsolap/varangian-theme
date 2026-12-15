import { analyticsTag, type AnalyticsTag } from '../lib/head';
import { CONSENT_EVENT, type ConsentChoice } from './cookie-consent';

declare global {
	interface Window {
		dataLayer?: unknown[];
		_paq?: unknown[][];
	}
}

let listening = false;
let loaded = false;
let active: ConsentChoice | null = null;

function dataLayer(): unknown[] {
	window.dataLayer = window.dataLayer ?? [];
	return window.dataLayer;
}

function gtag() {
	// gtag.js reads an Arguments object. A rest array is a different object.
	// eslint-disable-next-line prefer-rest-params
	dataLayer().push(arguments);
}

function isChoice(value: unknown): value is ConsentChoice {
	if (!value || typeof value !== 'object') return false;
	const choice = value as Partial<ConsentChoice>;
	return (
		choice.necessary === true &&
		typeof choice.statistics === 'boolean' &&
		typeof choice.marketing === 'boolean'
	);
}

function isFlag(value: string | undefined): value is '0' | '1' {
	return value === '0' || value === '1';
}

function choiceFromDataset(): ConsentChoice | null {
	const root = document.documentElement.dataset;
	const statistics = root.consentStatistics;
	const marketing = root.consentMarketing;
	if (root.consentNecessary !== '1') return null;
	if (!isFlag(statistics) || !isFlag(marketing)) return null;
	return {
		necessary: true,
		statistics: statistics === '1',
		marketing: marketing === '1',
	};
}

function consentValue(allowed: boolean) {
	return allowed ? 'granted' : 'denied';
}

function consentState(statistics: boolean, marketing: boolean) {
	const marketingState = consentValue(marketing);
	return {
		analytics_storage: consentValue(statistics),
		ad_storage: marketingState,
		ad_user_data: marketingState,
		ad_personalization: marketingState,
	};
}

function appendScript(src: string) {
	const script = document.createElement('script');
	script.async = true;
	script.referrerPolicy = 'no-referrer';
	script.src = src;
	document.head.append(script);
}

function loadGa4(id: string) {
	appendScript(`https://www.googletagmanager.com/gtag/js?id=${id}`);
	gtag('consent', 'default', consentState(false, false));
	gtag('js', new Date());
	gtag('config', id);
}

function loadGtm(id: string, choice: ConsentChoice) {
	gtag('consent', 'default', consentState(false, false));
	// The grant must sit before gtm.js. The container fires tags at that event.
	updateConsent(choice);
	dataLayer().push({
		'gtm.start': new Date().getTime(),
		event: 'gtm.js',
	});
	appendScript(`https://www.googletagmanager.com/gtm.js?id=${id}`);
}

function loadMatomo(url: string, id: string) {
	const queue = (window._paq = window._paq ?? []);
	queue.push(
		['requireConsent'],
		['setConsentGiven'],
		['setTrackerUrl', `${url}matomo.php`],
		['setSiteId', id],
		['trackPageView'],
		['enableLinkTracking'],
	);
	appendScript(`${url}matomo.js`);
}

function updateConsent(choice: ConsentChoice) {
	gtag('consent', 'update', consentState(choice.statistics, choice.marketing));
}

function allowed(tag: AnalyticsTag, choice: ConsentChoice) {
	if (tag.vendor === 'gtm') return choice.statistics || choice.marketing;
	return choice.statistics;
}

function refused(tag: AnalyticsTag, choice: ConsentChoice) {
	if (!loaded || !active) return false;
	const statisticsRefused = active.statistics && !choice.statistics;
	if (tag.vendor !== 'gtm') return statisticsRefused;
	const marketingRefused = active.marketing && !choice.marketing;
	return statisticsRefused || marketingRefused;
}

function load(tag: AnalyticsTag, choice: ConsentChoice) {
	if (loaded) return;
	loaded = true;
	switch (tag.vendor) {
		case 'ga4':
			loadGa4(tag.id);
			return;
		case 'gtm':
			loadGtm(tag.id, choice);
			return;
		case 'matomo':
			loadMatomo(tag.url, tag.id);
			return;
	}
}

function onChoice(tag: AnalyticsTag, choice: ConsentChoice) {
	// A refusal reloads the page so the loaded tag stops.
	if (refused(tag, choice)) {
		window.location.reload();
		return;
	}
	const starting = !loaded && allowed(tag, choice);
	if (starting) load(tag, choice);
	// The first GTM grant is queued inside loadGtm, before gtm.js.
	if (tag.vendor === 'ga4' || (tag.vendor === 'gtm' && !starting))
		updateConsent(choice);
	active = choice;
}

export function startAnalytics(value: unknown) {
	const tag = analyticsTag(value);
	if (!tag || listening) return;
	listening = true;
	document.addEventListener(CONSENT_EVENT, (event) => {
		if (!(event instanceof CustomEvent) || !isChoice(event.detail)) return;
		onChoice(tag, event.detail);
	});
	const saved = choiceFromDataset();
	if (saved) onChoice(tag, saved);
}
