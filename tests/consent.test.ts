import { expect, test } from 'vitest';
import {
	CONSENT_COOKIE,
	consentChoice,
	consentCookieValue,
	type ConsentChoice,
} from '../src/scripts/cookie-consent';

test('a valid cookie returns the choice', () => {
	expect(
		consentChoice(`${CONSENT_COOKIE}=necessary=1,statistics=1,marketing=0`),
	).toEqual({
		necessary: true,
		statistics: true,
		marketing: false,
	});
	expect(
		consentChoice(
			`a=b; ${CONSENT_COOKIE}=necessary=1,statistics=0,marketing=1; c=d`,
		),
	).toEqual({
		necessary: true,
		statistics: false,
		marketing: true,
	});
	expect(
		consentChoice(`${CONSENT_COOKIE}=marketing=1,necessary=1,statistics=0`),
	).toEqual({
		necessary: true,
		statistics: false,
		marketing: true,
	});
});

test('a bad flag, a duplicate key, or a missing group returns null', () => {
	const cookies = [
		`${CONSENT_COOKIE}=necessary=0,statistics=1,marketing=1`,
		`${CONSENT_COOKIE}=necessary=1,statistics=2,marketing=0`,
		`${CONSENT_COOKIE}=necessary=1,statistics=1,statistics=0,marketing=0`,
		`${CONSENT_COOKIE}=necessary=1,statistics=1`,
		`${CONSENT_COOKIE}=necessary=1,statistics=1,marketing=0,extra=1`,
		'',
		'other=1',
	];

	for (const cookie of cookies) {
		expect(consentChoice(cookie)).toBeNull();
	}
});

test('the cookie value sets path, max age, and SameSite', () => {
	expect(
		consentCookieValue(
			{ necessary: true, statistics: true, marketing: false },
			false,
		),
	).toBe(
		`${CONSENT_COOKIE}=necessary=1,statistics=1,marketing=0; Path=/; Max-Age=15552000; SameSite=Lax`,
	);
});

test('Secure is present only when the second argument is true', () => {
	const choice: ConsentChoice = {
		necessary: true,
		statistics: false,
		marketing: false,
	};
	const secure = consentCookieValue(choice, true);
	const plain = consentCookieValue(choice, false);

	expect(secure).toMatch(/; Secure$/);
	expect(plain.includes('Secure')).toBe(false);
});
