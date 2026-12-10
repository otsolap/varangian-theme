import { CONSENT_COOKIE } from '../scripts/cookie-consent';

export function withDefaults<T extends object>(
	defaults: T,
	overrides?: Partial<T>,
): T {
	const next = { ...defaults };
	if (!overrides) return next;

	for (const key of Object.keys(overrides) as (keyof T)[]) {
		const value = overrides[key];
		if (value !== undefined) next[key] = value;
	}

	return next;
}

/** Insert `value` for `token`. A `$` in the value stays as written. */
export function fillToken(template: string, token: string, value: string) {
	return template.split(token).join(value);
}

export interface NavigationLabels {
	menu: string;
	close: string;
	primary: string;
	mobile: string;
}

export const navigationLabels: NavigationLabels = {
	menu: 'Menu',
	close: 'Close',
	primary: 'Primary',
	mobile: 'Mobile',
};

export interface CookieConsentLabels {
	regionLabel: string;
	bannerTitle: string;
	summary: string;
	detailsHref: string;
	detailsLabel: string;
	necessaryOnly: string;
	settings: string;
	acceptAll: string;
	closeLabel: string;
	groupsLegend: string;
	necessaryName: string;
	necessaryDetail: string;
	statisticsName: string;
	statisticsDetail: string;
	marketingName: string;
	marketingDetail: string;
	save: string;
}

export const cookieConsentLabels: CookieConsentLabels = {
	regionLabel: 'Cookies',
	bannerTitle: 'This site uses cookies',
	summary:
		'This site uses necessary cookies to work. Statistics and marketing cookies are optional. You can change this choice later.',
	detailsHref: '/cookies',
	detailsLabel: 'Read more about the cookies we use.',
	necessaryOnly: 'Necessary only',
	settings: 'Cookie settings',
	acceptAll: 'Accept all',
	closeLabel: 'Close',
	groupsLegend: 'Cookie groups',
	necessaryName: 'Necessary',
	necessaryDetail: 'Needed for the site to work. Always on.',
	statisticsName: 'Statistics',
	statisticsDetail: 'Counts how this site is used.',
	marketingName: 'Marketing',
	marketingDetail:
		'Shows content from other sites. Those sites can set their own cookies.',
	save: 'Save',
};

export interface FooterLabels {
	aboutCookies: string;
	cookieSettings: string;
}

export const footerLabels: FooterLabels = {
	aboutCookies: 'About cookies',
	cookieSettings: 'Cookie settings',
};

export interface LayoutLabels
	extends NavigationLabels, CookieConsentLabels, FooterLabels {}

export interface CookiePageCopy {
	title: string;
	intro: string;
	persistent: string;
	choice: string;
	changeSettings: string;
	tableTitle: string;
	tableIntro: string;
	columnCookie: string;
	columnPurpose: string;
	columnLifetime: string;
	moreTitle: string;
	linkHttp: string;
	linkGoogle: string;
	linkTraficom: string;
}

export interface CookieRowText {
	purpose: string;
	lifetime: string;
}

export const COOKIE_ROW_NAMES = [
	CONSENT_COOKIE,
	'_ga',
	'_ga_*',
	'YSC',
	'VISITOR_INFO1_LIVE',
	'__Secure-YNID',
	'PREF',
] as const;

export type CookieRowName = (typeof COOKIE_ROW_NAMES)[number];

export interface CookiePageLabels extends CookiePageCopy {
	rows: Record<CookieRowName, CookieRowText>;
}

export const cookiePageCopy: CookiePageCopy = {
	title: 'About cookies',
	intro:
		'This site uses cookies so the site can work. A cookie can also let another site store data when you allow that.',
	persistent:
		'A persistent cookie stays on your device and is still there when you return. A session cookie is removed when you close the browser.',
	choice:
		'The cookie from this site stores only your choice. It does not store your name or your contact details.',
	changeSettings: 'Change your cookie settings',
	tableTitle: 'Cookies used on this site',
	tableIntro:
		'The statistics rows are set only after you allow statistics cookies. The YouTube rows are set only after you allow marketing cookies and a video loads. Those sites can change their cookies. This site does not read them.',
	columnCookie: 'Cookie',
	columnPurpose: 'Purpose',
	columnLifetime: 'Type and lifetime',
	moreTitle: 'More about cookies',
	linkHttp: 'HTTP cookie',
	linkGoogle: 'How Google uses cookies',
	linkTraficom: 'Finnish Transport and Communications Agency: cookies',
};

export const cookiePageRows: Record<CookieRowName, CookieRowText> = {
	[CONSENT_COOKIE]: {
		purpose: 'Stores your cookie choice on this browser.',
		lifetime: 'First-party cookie, 180 days. Necessary. Set after you choose.',
	},
	_ga: {
		purpose: 'Google Analytics uses this cookie to tell visitors apart.',
		lifetime:
			'First-party cookie, 2 years. Statistics. Set after you allow statistics cookies.',
	},
	'_ga_*': {
		purpose: 'Google Analytics uses this cookie to keep the visit.',
		lifetime:
			'First-party cookie, 2 years. Statistics. Set after you allow statistics cookies.',
	},
	YSC: {
		purpose:
			'YouTube uses this cookie to check that requests in one visit come from you.',
		lifetime:
			'Third-party session cookie. Marketing. Removed when you close the browser.',
	},
	VISITOR_INFO1_LIVE: {
		purpose:
			'YouTube uses this cookie for the player. Google is replacing it with __Secure-YNID.',
		lifetime: 'Third-party cookie, 6 months. Marketing.',
	},
	'__Secure-YNID': {
		purpose:
			'YouTube uses this cookie for the player and to find problems in the service.',
		lifetime: 'Third-party cookie, 6 months. Marketing.',
	},
	PREF: {
		purpose:
			'YouTube uses this cookie for playback choices, such as player size.',
		lifetime: 'Third-party cookie. Marketing. YouTube sets the lifetime.',
	},
};

export interface CookiePageLabelInput extends Partial<CookiePageCopy> {
	rows?: Partial<Record<CookieRowName, Partial<CookieRowText>>>;
}

export function cookiePageText(input?: CookiePageLabelInput): CookiePageLabels {
	const rows = {} as Record<CookieRowName, CookieRowText>;
	for (const name of COOKIE_ROW_NAMES) {
		rows[name] = withDefaults(cookiePageRows[name], input?.rows?.[name]);
	}

	const { rows: _rows, ...copy } = input ?? {};
	return {
		...withDefaults(cookiePageCopy, copy),
		rows,
	};
}

export interface CookieGateLabels {
	statisticsName: string;
	marketingName: string;
	notice: string;
	changeSettings: string;
}

export const cookieGateLabels: CookieGateLabels = {
	statisticsName: 'Statistics',
	marketingName: 'Marketing',
	notice: 'To show this content, allow the {group} cookie group.',
	changeSettings: 'Change your cookie settings',
};

export const videoEmbedLabels = {
	frameTitle: 'YouTube video',
};

export const contactFormLabels = {
	nameLabel: 'Full name',
	emailLabel: 'Email',
	messageLabel: 'Reason for contacting',
	sendLabel: 'Send',
	companyLabel: 'Company',
	missingMessage: 'Full name, email, and message are required.',
	invalidMessage: 'Check the form fields and try again.',
};

export const subscribeFormLabels = {
	emailLabel: 'Email',
	companyLabel: 'Company',
};

export const imageLabels = {
	closeLabel: 'Close',
};

export const archiveLabels = {
	categoriesLabel: 'Categories',
	emptyLabel: 'No items found',
	paginationLabel: 'Pagination',
};

export const contentsLabels = {
	title: 'Table of Contents',
};

export const articleCardLabels = {
	readMoreLabel: 'Read more about {title}',
	fallbackTitle: 'this post',
};

export const blogPostLabels = {
	revisionLabel: 'This post was last updated in {revisionNotice}.',
};
