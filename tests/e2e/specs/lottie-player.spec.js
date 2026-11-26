// Editor → front end, the way a user meets the block:
//  1. insert "Lottie Player" from the inserter, publish, and the published post
//     hydrates the player and plays the animation (one test, so a retry redoes the whole flow)
//  2. a post created through REST (no editor involved) pins the 1.4.0 behaviour:
//     javascript: links never become a link, new-tab links are safe, the description
//     labels the player, lazy players wait for the viewport, reduced motion stops autoplay
const path = require('path');
const { test, expect } = require('@playwright/test');

// The default animation lives on lottiefiles.com; serve a local one so CI never depends on that CDN
const FIXTURE = path.join(__dirname, '..', 'fixtures', 'animation.json');
test.beforeEach(async ({ context }) => {
	await context.route(/lottiefiles\.com\/.*\.json/, route => route.fulfill({ path: FIXTURE, contentType: 'application/json' }));
});

const block = attributes => `<!-- wp:lpb/lottie-player ${JSON.stringify(attributes)} /-->`;

// The post editor renders blocks inside an iframe when every registered block supports it; fall back to the page otherwise.
const canvas = async page => {
	const iframe = page.locator('iframe[name="editor-canvas"]');
	return (await iframe.count()) ? page.frameLocator('iframe[name="editor-canvas"]') : page;
};

const collectPageErrors = page => {
	const errors = [];
	page.on('pageerror', err => errors.push(err.message));
	return errors;
};

// ?rest_route= works with plain permalinks too (wp-env's default), /wp-json/ does not
const createPost = async (page, title, content) => {
	await page.goto('/wp-admin/');
	const nonce = await (await page.request.get('/wp-admin/admin-ajax.php?action=rest-nonce')).text();

	const created = await page.request.post('/?rest_route=/wp/v2/posts', {
		headers: { 'X-WP-Nonce': nonce.trim() },
		data: { title, status: 'publish', content }
	});
	expect(created.ok(), await created.text()).toBeTruthy();
	return (await created.json()).link;
};

const players = page => page.locator('.wp-block-lpb-lottie-player');

test.describe('Lottie Player', () => {
	test('inserts the block in the editor, publishes and plays it on the front end', async ({ page }) => {
		const errors = collectPageErrors(page);

		await page.goto('/wp-admin/post-new.php');
		// Skip the welcome guide; both preference scopes have been used across WordPress versions
		await page.evaluate(() => {
			const prefs = window.wp?.data?.dispatch('core/preferences');
			prefs?.set('core/edit-post', 'welcomeGuide', false);
			prefs?.set('core', 'welcomeGuide', false);
		});
		await page.getByRole('dialog', { name: /welcome/i }).getByRole('button', { name: /close/i }).click({ timeout: 3_000 }).catch(() => {});

		await page.getByRole('button', { name: /block inserter/i }).first().click();
		await page.getByRole('searchbox', { name: /search/i }).fill('Lottie Player');
		await page.getByRole('option', { name: 'Lottie Player', exact: true }).click();

		const editor = await canvas(page);
		const inserted = editor.locator('[data-type="lpb/lottie-player"]').first();
		await expect(inserted).toBeVisible();
		await expect(inserted.locator('dotlottie-player').first()).toBeAttached();

		await page.getByRole('button', { name: 'Publish', exact: true }).click();
		await page.getByLabel('Editor publish').getByRole('button', { name: 'Publish', exact: true }).click();
		await expect(page.getByRole('link', { name: /view post/i }).first()).toBeVisible();
		// The editor URL stays post-new.php for a while after publishing; the store knows the id straight away
		const postId = await page.evaluate(() => window.wp.data.select('core/editor').getCurrentPostId());
		expect(postId, 'editor store carries the post id after publishing').toBeTruthy();
		expect(errors, 'uncaught JS errors in the editor').toEqual([]);

		await page.goto(`/?p=${postId}`);

		const wrapper = players(page).first();
		await expect(wrapper).not.toHaveAttribute('data-attributes', /.+/); // view.js removes it once hydrated
		const player = wrapper.locator('dotlottie-player');
		await expect(player).toHaveAttribute('autoplay', '');
		await expect.poll(() => player.evaluate(el => el.currentState), { message: 'the animation plays' }).toBe('playing');

		expect(errors, 'uncaught JS errors in the editor or on the front end').toEqual([]);
	});

	test('keeps links safe and labels the player', async ({ page }) => {
		const link = await createPost(page, 'E2E links', [
			block({ link: "javascript:alert('Lottie-XSS-Test')" }),
			block({ link: 'https://example.com/page', isLinkInNewTab: true }),
			block({ description: 'A bouncing square' })
		].join(''));

		const errors = collectPageErrors(page);
		let dialogs = 0;
		page.on('dialog', dialog => { dialogs++; dialog.dismiss(); });
		await page.goto(link);
		await expect(players(page).locator('dotlottie-player')).toHaveCount(3);

		// Stored XSS regression: the javascript: link is dropped on the server, so no link is rendered
		const unsafe = players(page).nth(0);
		await expect(unsafe.locator('a')).toHaveCount(0);
		await unsafe.locator('dotlottie-player').click({ force: true });
		expect(dialogs, 'clicking the player must not run script').toBe(0);

		const newTab = players(page).nth(1).locator('a');
		await expect(newTab).toHaveAttribute('href', 'https://example.com/page');
		await expect(newTab).toHaveAttribute('target', '_blank');
		await expect(newTab).toHaveAttribute('rel', /noopener/);

		// The description names the player for screen readers
		await expect(players(page).nth(2).getByRole('figure', { name: 'A bouncing square' })).toBeVisible();

		expect(errors, 'uncaught JS errors on the front end').toEqual([]);
	});

	test('lazy players wait for the viewport', async ({ page }) => {
		const link = await createPost(page, 'E2E lazy load', [
			block({}),
			'<!-- wp:spacer {"height":"3000px"} --><div style="height:3000px" aria-hidden="true" class="wp-block-spacer"></div><!-- /wp:spacer -->',
			block({ isLazyLoad: true })
		].join(''));

		await page.goto(link);
		await expect(players(page).nth(0).locator('dotlottie-player')).toBeAttached();

		const lazy = players(page).nth(1);
		await page.waitForTimeout(1_000);
		await expect(lazy.locator('dotlottie-player'), 'nothing renders far below the viewport').toHaveCount(0);
		await expect(lazy).toHaveAttribute('data-attributes', /.+/);

		await lazy.scrollIntoViewIfNeeded();
		await expect(lazy.locator('dotlottie-player')).toBeAttached();
	});

	test('reduced motion stops autoplay only where the block respects it', async ({ browser }) => {
		const context = await browser.newContext({ reducedMotion: 'reduce', storageState: 'playwright/.auth/admin.json', baseURL: test.info().project.use.baseURL });
		await context.route(/lottiefiles\.com\/.*\.json/, route => route.fulfill({ path: FIXTURE, contentType: 'application/json' }));
		const page = await context.newPage();

		const link = await createPost(page, 'E2E reduced motion', [
			block({ isReducedMotion: true }),
			block({ isReducedMotion: false })
		].join(''));

		await page.goto(link);
		const respecting = players(page).nth(0).locator('dotlottie-player');
		const ignoring = players(page).nth(1).locator('dotlottie-player');
		await expect(respecting).toBeAttached();
		await expect(ignoring).toBeAttached();

		await expect(respecting).not.toHaveAttribute('autoplay', /.*/);
		await expect(ignoring).toHaveAttribute('autoplay', '');

		await context.close();
	});
});
