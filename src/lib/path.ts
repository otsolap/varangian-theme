export function isCurrentPath(pathname: string, href: string): boolean {
	if (/^[a-z][a-z\d+.-]*:/i.test(href)) return false;

	const normalize = (value: string) => {
		const path = value.split(/[?#]/)[0] || '/';
		return path === '/' ? '/' : path.replace(/\/+$/, '');
	};

	return normalize(pathname) === normalize(href);
}
