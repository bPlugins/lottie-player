/**
 * The block's own copies of three bpl-tools 2.3.1 helpers: sanitizeURL and sanitizeCSSValue
 * (utils/common.js) and isValidCSS (utils/getCSS.js). Importing those files would also put
 * bpl-tools' SVG sanitizer into the front-end script, and the block never uses it.
 * Keep the logic the same as bpl-tools when either side changes.
 */

/**
 * Returns the URL when its scheme is allowed (http, https, mailto, tel by default) or it has no
 * scheme, and null otherwise (javascript:, data:, vbscript:…).
 *
 * @param {*} inputUrl                  URL to check.
 * @param {string[]} allowedProtocols   Allowed schemes, with the colon.
 * @return {?string} The URL, or null.
 */
export const sanitizeURL = (inputUrl, allowedProtocols = ['http:', 'https:', 'mailto:', 'tel:']) => {
	if (typeof inputUrl !== 'string') {
		return null;
	}

	// Browsers ignore tabs/newlines inside URLs (java\nscript:), so drop control characters before checking
	// eslint-disable-next-line no-control-regex
	const value = inputUrl.replace(/[\u0000-\u001F\u007F]/g, '').trim();

	if (!value) {
		return null;
	}

	try {
		// Absolute URL (https://…, javascript:…, mailto:…)
		const url = new URL(value);

		return allowedProtocols.includes(url.protocol) ? url.toString() : null;
	} catch (err) {
		// No scheme, so it resolves against the current page and can't be javascript:, data:, etc.
		return value;
	}
}

/**
 * Returns a value that stays one CSS value: it can't end its declaration (;), its rule ({ }) or the
 * <style> element it is printed in (< >), can't hide characters behind CSS escapes (\) or comment
 * out what follows, and can't make the browser load anything. Control characters become spaces;
 * numbers are kept; a value that would load a resource, and anything that is not a string, becomes ''.
 *
 * @param {*} value CSS value.
 * @return {string} The cleaned value, or ''.
 */
export const sanitizeCSSValue = value => {
	if ('number' === typeof value) {
		return Number.isFinite(value) ? String(value) : '';
	}
	if ('string' !== typeof value) {
		return '';
	}

	const clean = value
		// eslint-disable-next-line no-control-regex
		.replace(/[\u0000-\u001F\u007F]+/g, ' ')
		.replace(/\/\*|\*\//g, '')
		.replace(/[{}<>;\\]/g, '')
		.trim();

	// Removing characters can join a new comment opener, which would switch off the styles after it
	return /\/\*|(?:url|src|image|image-set|cross-fade|element|expression|paint)\s*\(|@import|javascript:/i.test(clean) ? '' : clean;
}

// bpl-tools utils/common.js isExist: 0, blank strings and empty arrays or objects count as no value
const isExist = (value) => {
	if (value === undefined || value === null || value === '') {
		return false;
	}
	if (Array.isArray(value) && value.length === 0) {
		return false;
	}
	if (typeof value === 'object' && Object.keys(value).length === 0) {
		return false;
	}
	if (typeof value === 'string' && value.trim() === '') {
		return false;
	}
	if (typeof value === 'number' && value === 0) {
		return false;
	}
	return true;
}

/**
 * Returns "property: value;" with the value cleaned by sanitizeCSSValue, or '' when nothing is left.
 *
 * @param {string} p CSS property.
 * @param {*} v      CSS value.
 * @return {string} The declaration, or ''.
 */
export const isValidCSS = (p, v) => {
	const value = isExist(v) ? sanitizeCSSValue(v) : '';

	return '' !== value ? `${p}: ${value};` : '';
};
