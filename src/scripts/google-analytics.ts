import { measurementId } from '../lib/head';
import { CONSENT_EVENT, type ConsentChoice } from './cookie-consent';

declare global {
	interface Window {
		dataLayer?: IArguments[];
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

function loadAnalytics(id: string) {
	if (loaded) return;
	const script = document.createElement('script');
	script.async = true;
	script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
	document.head.append(script);
	loaded = true;
	gtag('consent', 'default', consentState(false, false));
	gtag('js', new Date());
	gtag('config', id);
}

function updateConsent(choice: ConsentChoice) {
	gtag('consent', 'update', consentState(choice.statistics, choice.marketing));
}

function onChoice(id: string, choice: ConsentChoice) {
	// A statistics refusal reloads the page so the loaded tag stops.
	if (loaded && !choice.statistics) {
		window.location.reload();
		return;
	}
	if (choice.statistics) loadAnalytics(id);
	updateConsent(choice);
}

export function startGoogleAnalytics(value: string) {
	const id = measurementId(value);
	if (!id || listening) return;
	listening = true;
	document.addEventListener(CONSENT_EVENT, (event) => {
		if (!(event instanceof CustomEvent) || !isChoice(event.detail)) return;
		onChoice(id, event.detail);
	});
	const saved = choiceFromDataset();
	if (saved) onChoice(id, saved);
}
