export const CONSENT_COOKIE = 'varangian-consent';

// Fires when a choice is saved, and when a saved choice is read on load.
// The statistics and marketing data attributes are "1" or "0" after that.
// A script that starts later can read the attributes. Nothing fires before a choice.
export const CONSENT_EVENT = 'varangian:consent';

export interface ConsentChoice {
	necessary: true;
	statistics: boolean;
	marketing: boolean;
}

const MAX_AGE = 60 * 60 * 24 * 180;
const GROUPS = ['necessary', 'statistics', 'marketing'] as const;

let started = false;

function flag(value: boolean) {
	return value ? '1' : '0';
}

export function consentChoice(cookie: string): ConsentChoice | null {
	const prefix = `${CONSENT_COOKIE}=`;
	for (const part of cookie.split(';')) {
		const item = part.trim();
		if (!item.startsWith(prefix)) continue;
		const flags = new Map<string, string>();
		for (const pair of item.slice(prefix.length).split(',')) {
			const [key, value] = pair.split('=');
			if (!key || value === undefined || pair.split('=').length !== 2)
				return null;
			if (flags.has(key)) return null;
			flags.set(key, value);
		}
		if (flags.size !== GROUPS.length) return null;
		if (flags.get('necessary') !== '1') return null;
		const statistics = flags.get('statistics');
		const marketing = flags.get('marketing');
		if (statistics !== '0' && statistics !== '1') return null;
		if (marketing !== '0' && marketing !== '1') return null;
		return {
			necessary: true,
			statistics: statistics === '1',
			marketing: marketing === '1',
		};
	}
	return null;
}

export function consentCookieValue(
	choice: ConsentChoice,
	secure: boolean,
): string {
	const parts = [
		`${CONSENT_COOKIE}=necessary=1,statistics=${flag(choice.statistics)},marketing=${flag(choice.marketing)}`,
		'Path=/',
		`Max-Age=${MAX_AGE}`,
		'SameSite=Lax',
	];
	if (secure) parts.push('Secure');
	return parts.join('; ');
}

function gateNotice(gate: HTMLElement) {
	const notice = gate.querySelector('[data-consent-notice]');
	if (!(notice instanceof HTMLElement)) return null;
	return notice;
}

function groupAllowed(gate: HTMLElement, choice: ConsentChoice) {
	if (gate.dataset.consentGate === 'statistics') return choice.statistics;
	if (gate.dataset.consentGate === 'marketing') return choice.marketing;
	return false;
}

function showGate(gate: HTMLElement) {
	if (gate.querySelector('[data-consent-shown]')) return;
	const template = gate.querySelector(':scope > template');
	if (!(template instanceof HTMLTemplateElement)) return;
	const notice = gateNotice(gate);
	if (notice) notice.hidden = true;
	const fragment = template.content.cloneNode(true);
	for (const node of [...fragment.childNodes]) {
		if (!(node instanceof HTMLElement)) continue;
		node.dataset.consentShown = '';
		gate.append(node);
	}
}

function hideGate(gate: HTMLElement) {
	for (const node of gate.querySelectorAll('[data-consent-shown]'))
		node.remove();
	const notice = gateNotice(gate);
	if (notice) notice.hidden = false;
}

function publishConsent(choice: ConsentChoice) {
	const root = document.documentElement.dataset;
	root.consentNecessary = '1';
	root.consentStatistics = flag(choice.statistics);
	root.consentMarketing = flag(choice.marketing);
	document.dispatchEvent(
		new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: choice }),
	);
}

function applyGates(choice: ConsentChoice) {
	for (const gate of document.querySelectorAll('[data-consent-gate]')) {
		if (!(gate instanceof HTMLElement)) continue;
		if (groupAllowed(gate, choice)) showGate(gate);
		else hideGate(gate);
	}
}

function pointerIsOutside(event: PointerEvent, dialog: HTMLDialogElement) {
	const rect = dialog.getBoundingClientRect();
	return (
		event.clientX < rect.left ||
		event.clientX > rect.right ||
		event.clientY < rect.top ||
		event.clientY > rect.bottom
	);
}

function enableLightDismiss(dialog: HTMLDialogElement) {
	if ('closedBy' in HTMLDialogElement.prototype) return;

	let pressedOutside = false;
	dialog.addEventListener('pointerdown', (event) => {
		pressedOutside = pointerIsOutside(event, dialog);
	});
	dialog.addEventListener('pointerup', (event) => {
		if (!pressedOutside || !pointerIsOutside(event, dialog)) return;
		dialog.close();
	});
}

function hideBanner(banner: HTMLElement) {
	if (banner.hidden) return;
	banner.hidden = true;
	// Wait until the browser drops focus from the hidden bar.
	setTimeout(() => {
		const active = document.activeElement;
		const bannerLostFocus =
			active === document.body ||
			(active instanceof Node && banner.contains(active));
		if (!bannerLostFocus) return;
		const settings = document.querySelector('footer [data-consent-open]');
		if (settings instanceof HTMLElement) settings.focus();
	}, 0);
}

interface ConsentElements {
	dialog: HTMLDialogElement;
	banner: HTMLElement;
	statisticsInput: HTMLInputElement;
	marketingInput: HTMLInputElement;
}

function findConsentElements(): ConsentElements | null {
	const dialog = document.querySelector('#cookie-consent');
	const banner = document.querySelector('[data-cookie-banner]');
	const statisticsInput = dialog?.querySelector('[data-consent-statistics]');
	const marketingInput = dialog?.querySelector('[data-consent-marketing]');
	if (!(dialog instanceof HTMLDialogElement)) return null;
	if (!(banner instanceof HTMLElement)) return null;
	if (!(statisticsInput instanceof HTMLInputElement)) return null;
	if (!(marketingInput instanceof HTMLInputElement)) return null;
	return { dialog, banner, statisticsInput, marketingInput };
}

const ACCEPT_ALL: ConsentChoice = {
	necessary: true,
	statistics: true,
	marketing: true,
};

const NECESSARY_ONLY: ConsentChoice = {
	necessary: true,
	statistics: false,
	marketing: false,
};

function bindConsentUi(elements: ConsentElements) {
	const { dialog, banner, statisticsInput, marketingInput } = elements;

	const savedChoice = (): ConsentChoice => ({
		necessary: true,
		statistics: statisticsInput.checked,
		marketing: marketingInput.checked,
	});

	const writeConsent = (choice: ConsentChoice) => {
		document.cookie = consentCookieValue(
			choice,
			location.protocol === 'https:',
		);
		statisticsInput.checked = choice.statistics;
		marketingInput.checked = choice.marketing;
		applyGates(choice);
		publishConsent(choice);
		hideBanner(banner);
	};

	const openDialog = () => {
		const saved = consentChoice(document.cookie);
		statisticsInput.checked = saved?.statistics === true;
		marketingInput.checked = saved?.marketing === true;
		if (!dialog.open) dialog.showModal();
	};

	enableLightDismiss(dialog);

	dialog.addEventListener('close', () => {
		const choice = dialog.returnValue;
		dialog.returnValue = '';
		if (choice === 'accept') writeConsent(ACCEPT_ALL);
		else if (choice === 'reject') writeConsent(NECESSARY_ONLY);
		else if (choice === 'save') writeConsent(savedChoice());
	});

	document.addEventListener('click', (event) => {
		const target = event.target;
		if (!(target instanceof Element)) return;
		if (target.closest('[data-consent-open]')) {
			openDialog();
			return;
		}
		const choice = target.closest('[data-consent-choice]');
		if (!(choice instanceof HTMLElement)) return;
		if (choice.dataset.consentChoice === 'accept') writeConsent(ACCEPT_ALL);
		else if (choice.dataset.consentChoice === 'reject')
			writeConsent(NECESSARY_ONLY);
	});
}

function applySavedConsent(banner: HTMLElement) {
	const saved = consentChoice(document.cookie);
	if (saved === null) {
		banner.hidden = false;
		const reject = banner.querySelector('[data-consent-choice="reject"]');
		if (reject instanceof HTMLElement) reject.focus();
		return;
	}
	applyGates(saved);
	publishConsent(saved);
}

export function startCookieConsent() {
	if (started) return;
	const elements = findConsentElements();
	if (!elements) return;
	started = true;
	bindConsentUi(elements);
	applySavedConsent(elements.banner);
}
