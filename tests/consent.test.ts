import assert from 'node:assert/strict';
import test from 'node:test';
import {
	CONSENT_COOKIE,
	consentChoice,
	consentCookieValue,
} from '../src/scripts/cookie-consent.ts';

const valid = `${CONSENT_COOKIE}=necessary=1,statistics=1,marketing=0`;

test('a valid cookie returns the choice', () => {
	assert.deepEqual(consentChoice(valid), {
		necessary: true,
		statistics: true,
		marketing: false,
	});
	assert.deepEqual(
		consentChoice(
			`a=b; ${CONSENT_COOKIE}=necessary=1,statistics=0,marketing=1; c=d`,
		),
		{
			necessary: true,
			statistics: false,
			marketing: true,
		},
	);
	assert.deepEqual(
		consentChoice(`${CONSENT_COOKIE}=marketing=1,necessary=1,statistics=0`),
		{
			necessary: true,
			statistics: false,
			marketing: true,
		},
	);
});

test('a bad flag, a duplicate key, or a missing group returns null', () => {
	assert.equal(
		consentChoice(`${CONSENT_COOKIE}=necessary=0,statistics=1,marketing=1`),
		null,
	);
	assert.equal(
		consentChoice(`${CONSENT_COOKIE}=necessary=1,statistics=2,marketing=0`),
		null,
	);
	assert.equal(
		consentChoice(
			`${CONSENT_COOKIE}=necessary=1,statistics=1,statistics=0,marketing=0`,
		),
		null,
	);
	assert.equal(
		consentChoice(`${CONSENT_COOKIE}=necessary=1,statistics=1`),
		null,
	);
	assert.equal(
		consentChoice(
			`${CONSENT_COOKIE}=necessary=1,statistics=1,marketing=0,extra=1`,
		),
		null,
	);
	assert.equal(consentChoice(''), null);
	assert.equal(consentChoice('other=1'), null);
});

test('the cookie value sets path, max age, and SameSite', () => {
	assert.equal(
		consentCookieValue(
			{ necessary: true, statistics: true, marketing: false },
			false,
		),
		`${CONSENT_COOKIE}=necessary=1,statistics=1,marketing=0; Path=/; Max-Age=15552000; SameSite=Lax`,
	);
});

test('Secure is present only when the second argument is true', () => {
	const secure = consentCookieValue(
		{ necessary: true, statistics: false, marketing: false },
		true,
	);
	const plain = consentCookieValue(
		{ necessary: true, statistics: false, marketing: false },
		false,
	);

	assert.match(secure, /; Secure$/);
	assert.equal(plain.includes('Secure'), false);
});
