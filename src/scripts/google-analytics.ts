import { CONSENT_EVENT, type ConsentChoice } from './cookie-consent';

// gtag.js reads an Arguments object from the queue. An array is not that object.
type GtagArguments = IArguments;

declare global {
	interface Window {
		dataLayer?: GtagArguments[];
	}
}

const MEASUREMENT_ID = /^G-[A-Za-z0-9]+$/;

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

function consentUpdate(choice: ConsentChoice) {
	const marketing = choice.marketing ? 'granted' : 'denied';
	gtag('consent', 'update', {
		analytics_storage: 'granted',
		ad_storage: marketing,
		ad_user_data: marketing,
		ad_personalization: marketing,
	});
}

function loadAnalytics(measurementId: string, choice: ConsentChoice) {
	window.dataLayer = window.dataLayer ?? [];
	const script = document.createElement('script');
	script.async = true;
	script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
	document.head.append(script);
	loaded = true;
	gtag('consent', 'default', {
		analytics_storage: 'denied',
		ad_storage: 'denied',
		ad_user_data: 'denied',
		ad_personalization: 'denied',
	});
	consentUpdate(choice);
	gtag('js', new Date());
	gtag('config', measurementId);
}

function onChoice(measurementId: string, choice: ConsentChoice) {
	if (!choice.statistics) {
		// The tag stays in the page until a new load. Leave it unloaded when
		// statistics was never allowed.
		if (loaded) window.location.reload();
		return;
	}
	if (!loaded) loadAnalytics(measurementId, choice);
	else consentUpdate(choice);
}

export function startGoogleAnalytics(measurementId: string) {
	if (!MEASUREMENT_ID.test(measurementId)) return;
	if (!listening) {
		listening = true;
		document.addEventListener(CONSENT_EVENT, (event) => {
			if (!(event instanceof CustomEvent) || !isChoice(event.detail)) return;
			onChoice(measurementId, event.detail);
		});
	}
	const saved = choiceFromDataset();
	if (saved) onChoice(measurementId, saved);
}
