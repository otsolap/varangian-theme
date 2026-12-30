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
	previousLabel: 'Previous image',
	nextLabel: 'Next image',
	regionLabel: 'Images',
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
