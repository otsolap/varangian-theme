import { measurementId as validMeasurementId } from '../lib/head';
import { CONSENT_EVENT, type ConsentChoice } from './cookie-consent';

// gtag.js reads an Arguments object from the queue. An array is not that object.
type GtagArguments = IArguments;

declare global {
	interface Window {
		dataLayer?: GtagArguments[];
	}
}

let listening = false;
let loaded = false;

function gtag() {
	window.dataLayer = window.dataLayer ?? [];
	// gtag.js reads an Arguments object. A rest array is a different object.
	// eslint-disable-next-line prefer-rest-params
	window.dataLayer.push(arguments);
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

function choiceFromDataset(): ConsentChoice | null {
	const root = document.documentElement.dataset;
	if (root.consentNecessary !== '1') return null;
	if (root.consentStatistics !== '0' && root.consentStatistics !== '1')
		return null;
	if (root.consentMarketing !== '0' && root.consentMarketing !== '1')
		return null;
	return {
		necessary: true,
		statistics: root.consentStatistics === '1',
		marketing: root.consentMarketing === '1',
	};
}

function loadAnalytics(id: string) {
	if (loaded) return;
	const script = document.createElement('script');
	script.async = true;
	script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
	document.head.append(script);
	loaded = true;
	gtag('consent', 'default', {
		analytics_storage: 'denied',
		ad_storage: 'denied',
		ad_user_data: 'denied',
		ad_personalization: 'denied',
	});
	gtag('js', new Date());
	gtag('config', id);
}

function consentUpdate(id: string, choice: ConsentChoice) {
	if (choice.statistics) loadAnalytics(id);
	const marketing = choice.marketing ? 'granted' : 'denied';
	gtag('consent', 'update', {
		analytics_storage: choice.statistics ? 'granted' : 'denied',
		ad_storage: marketing,
		ad_user_data: marketing,
		ad_personalization: marketing,
	});
}

function onChoice(id: string, choice: ConsentChoice) {
	// The script stays out until statistics is allowed. After it loads, a
	// refusal reloads the page so the tag stops.
	if (loaded && !choice.statistics) {
		window.location.reload();
		return;
	}
	consentUpdate(id, choice);
}

export function startGoogleAnalytics(value: string) {
	const id = validMeasurementId(value);
	if (!id || listening) return;
	listening = true;
	document.addEventListener(CONSENT_EVENT, (event) => {
		if (!(event instanceof CustomEvent) || !isChoice(event.detail)) return;
		onChoice(id, event.detail);
	});
	const saved = choiceFromDataset();
	if (saved) onChoice(id, saved);
}
