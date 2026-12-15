const MEASUREMENT_ID = /^G-[A-Za-z0-9]+$/;

/** A Google Analytics 4 measurement id, or `undefined` when the value is not one. */
export function measurementId(value: string | undefined): string | undefined {
	if (!value || !MEASUREMENT_ID.test(value)) return undefined;
	return value;
}
