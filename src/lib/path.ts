function hrefPath(value: string): string {
	const path = value.split(/[?#]/)[0] || '/';
	return path === '/' ? '/' : path.replace(/\/+$/, '');
}

export function isCurrentPath(pathname: string, href: string): boolean {
	if (/^[a-z][a-z\d+.-]*:/i.test(href)) return false;
	return hrefPath(pathname) === hrefPath(href);
}

/** Same menu target, including an absolute URL. */
export function sameHref(left: string, right: string): boolean {
	return hrefPath(left) === hrefPath(right);
}
