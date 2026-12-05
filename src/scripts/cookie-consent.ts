export const CONSENT_COOKIE = 'varangian-consent';

// Fires when a choice is saved, and when a saved choice is read on load.
// document.documentElement.dataset.consentMedia is "1" or "0" after that.
// A script that starts later can read the attribute. Nothing fires before a choice.
export const CONSENT_EVENT = 'varangian:consent';

export interface ConsentChoice {
	media: boolean;
}

const MAX_AGE = 60 * 60 * 24 * 180;

let started = false;

export function consentMedia(cookie: string): boolean | null {
	const prefix = `${CONSENT_COOKIE}=`;
	for (const part of cookie.split(';')) {
		const item = part.trim();
		if (!item.startsWith(prefix)) continue;
		if (item === `${prefix}media=1`) return true;
		if (item === `${prefix}media=0`) return false;
		return null;
	}
	return null;
}

export function consentCookieValue(media: boolean, secure: boolean): string {
	const parts = [
		`${CONSENT_COOKIE}=media=${media ? '1' : '0'}`,
		'Path=/',
		`Max-Age=${MAX_AGE}`,
		'SameSite=Lax',
	];
	if (secure) parts.push('Secure');
	return parts.join('; ');
}

function youtubeNotice(gate: HTMLElement) {
	const notice = gate.querySelector('[data-youtube-notice]');
	if (!(notice instanceof HTMLElement)) return null;
	return notice;
}

function showPlayer(gate: HTMLElement) {
	if (gate.querySelector('iframe')) return;
	const template = gate.querySelector('template');
	if (!(template instanceof HTMLTemplateElement)) return;
	const notice = youtubeNotice(gate);
	if (notice) notice.hidden = true;
	gate.append(template.content.cloneNode(true));
}

function hidePlayer(gate: HTMLElement) {
	gate.querySelector('iframe')?.remove();
	const notice = youtubeNotice(gate);
	if (notice) notice.hidden = false;
}

function publishConsent(media: boolean) {
	document.documentElement.dataset.consentMedia = media ? '1' : '0';
	document.dispatchEvent(
		new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: { media } }),
	);
}

function applyMedia(allowed: boolean) {
	for (const gate of document.querySelectorAll('[data-youtube-gate]')) {
		if (!(gate instanceof HTMLElement)) continue;
		if (allowed) showPlayer(gate);
		else hidePlayer(gate);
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
	mediaInput: HTMLInputElement;
}

function findConsentElements(): ConsentElements | null {
	const dialog = document.querySelector('#cookie-consent');
	const banner = document.querySelector('[data-cookie-banner]');
	const mediaInput = document.querySelector('[data-consent-media]');
	if (!(dialog instanceof HTMLDialogElement)) return null;
	if (!(banner instanceof HTMLElement)) return null;
	if (!(mediaInput instanceof HTMLInputElement)) return null;
	return { dialog, banner, mediaInput };
}

function bindConsentUi(elements: ConsentElements) {
	const { dialog, banner, mediaInput } = elements;

	const writeConsent = (media: boolean) => {
		document.cookie = consentCookieValue(media, location.protocol === 'https:');
		mediaInput.checked = media;
		applyMedia(media);
		publishConsent(media);
		hideBanner(banner);
	};

	const openDialog = () => {
		mediaInput.checked = consentMedia(document.cookie) === true;
		if (!dialog.open) dialog.showModal();
	};

	enableLightDismiss(dialog);

	dialog.addEventListener('close', () => {
		const choice = dialog.returnValue;
		dialog.returnValue = '';
		if (choice === 'accept') writeConsent(true);
		else if (choice === 'reject') writeConsent(false);
		else if (choice === 'save') writeConsent(mediaInput.checked);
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
		if (choice.dataset.consentChoice === 'accept') writeConsent(true);
		else if (choice.dataset.consentChoice === 'reject') writeConsent(false);
	});
}

function applySavedConsent(banner: HTMLElement) {
	const saved = consentMedia(document.cookie);
	if (saved === null) {
		banner.hidden = false;
		const reject = banner.querySelector('[data-consent-choice="reject"]');
		if (reject instanceof HTMLElement) reject.focus();
		return;
	}
	applyMedia(saved);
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
