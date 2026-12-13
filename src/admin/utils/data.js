import { __ } from '@wordpress/i18n';

import { gutenbergTabIcon } from './icons';

// Bundled with the plugin, so the dashboard loads no image from another server
import logo from '../images/icon.png';
import thumbnail from '../images/thumbnail.png';

const slug = 'embed-lottie-player';
const webSlug = 'lottie-player';

export const dashboardInfo = (info) => {
	const { version, startUrl, adminUrl = '', currentUser = null } = info;

	return {
		name: `Lottie Player`,
		displayName: `Lottie Player - ${__('Add Interactive Lottie Animations with Block Support', 'embed-lottie-player')}`,
		description: __('Embed any LottieFiles animations, .json or .dotlottie files to your WordPress Posts, Pages, Widgets, and more. This plugin is packed with many useful features. You can show your Lottie files exactly the way you want.', 'embed-lottie-player'),
		slug,
		version,
		adminUrl,
		currentUser,
		displayOurPlugins: true,
		media: {
			logo,
			thumbnail,
			video: 'https://www.youtube.com/watch?v=y9dLIYSr5G8',
			isYoutube: true
		},
		pages: {
			org: `https://wordpress.org/plugins/${slug}/`,
			// landing: `https://bplugins.com/products/${webSlug}/`,
			docs: `https://bplugins.com/docs/${webSlug}/`,
			pricing: `https://bplugins.com/products/${webSlug}/pricing/`,
		},
		freemius: {
			product_id: 14561,
			plan_id: 24322,
			public_key: 'pk_8be5ff74d8f915918e0992c8de37c'
		},
		startButton: {
			label: __('Start Now', 'embed-lottie-player'),
			url: startUrl
		}
	}
}

export const welcomeInfo = (adminUrl) => ({
	keywords: ['JSON', 'dotLottie', __('Animation', 'embed-lottie-player'), __('Interactive', 'embed-lottie-player')],
	keywordsLabel: __('Formats', 'embed-lottie-player'),
	gettingStarted: {
		tabs: [
			{
				key: 'gutenberg',
				label: 'Gutenberg',
				icon: gutenbergTabIcon,
				steps: [
					{
						num: 1,
						title: __('Add the Lottie Player Block', 'embed-lottie-player'),
						body: __('Open the block editor on any post or page. Click the <strong>+</strong> icon or type <strong>/Lottie Player</strong> to find and insert the Lottie Player block.', 'embed-lottie-player'),
						link: { url: `${adminUrl}post-new.php`, label: __('Open Editor', 'embed-lottie-player') }
					},
					{
						num: 2,
						title: __('Add Your Animation File', 'embed-lottie-player'),
						body: __('Upload a <strong>.json</strong> or <strong>.lottie</strong> animation from the WordPress media library, or paste its URL into the <strong>Lottie file url</strong> field in the block settings sidebar.', 'embed-lottie-player')
					},
					{
						num: 3,
						title: __('Configure Playback', 'embed-lottie-player'),
						body: __('Turn <strong>Autoplay</strong>, <strong>Loop</strong>, <strong>Hover</strong> and <strong>Show Controls</strong> on or off, and set the <strong>Mode</strong>, <strong>Direction</strong>, <strong>Count</strong> and <strong>Speed</strong>. Set the player width and alignment, and color the control bar to match your design.', 'embed-lottie-player')
					},
					{
						num: 4,
						title: __('Link & Publish', 'embed-lottie-player'),
						body: __('Optionally add a link to the player (in a new tab if you like) and play the animation when it becomes visible, then publish. Captions, play segments, and scroll, cursor and click <strong>Interactivity</strong> are available in Pro.', 'embed-lottie-player')
					}
				]
			}
		]
	},
	changelogs: [
		{
			version: '1.5.0 - 12 Dec 2026',
			type: 'update',
			list: [
				'<strong>Security:</strong> Block width, control height and colour values are now checked more strictly before they are used in the player\'s styles, so they can no longer add other CSS to the page.',
				'<strong>Security:</strong> The player now uses the lottie-web build without expressions, so a Lottie file can no longer run script on the page.',
				'<strong>Security:</strong> A usage-tracking opt-in link that did not start on this site\'s opt-in screen now asks the administrator to confirm, and saves nothing until they do.',
				'<strong>Fix:</strong> Deleting the plugin no longer ends in an error when Embed Lottie Player Pro was active while the plugin was deactivated.',
				'<strong>Fix:</strong> Autoplay off, Loop off, the loop count, Play on hover and Reduce motion now always apply. A player that started after the page had loaded, for example with Lazy Load, could ignore them.',
				'<strong>Fix:</strong> The block settings no longer fail to open in editors that have no post, such as the widget editors.',
				'<strong>Fix:</strong> The animation now also plays in the Customizer\'s widgets panel.',
				'<strong>Fix:</strong> The block settings have their styles back: tabs, spacing, labels and button groups.',
				'<strong>Fix:</strong> The Our Plugins tab of the dashboard no longer fails on WordPress 6.5 to 6.8.',
				'<strong>Update:</strong> dotLottie player 2.7.12 (was 1.4.0) and lottie-interactivity 1.6.2. The player loads only on pages that show it, also with classic themes, and its debug mode is off.',
				'<strong>Update:</strong> Freemius Lite SDK 2.3.2. It never deactivates plugins. The opt-in screen opens only once, after the plugin is activated on its own (not after a bulk activation), and uses only images bundled with the plugin. Its scripts load only on the screens that use them, and its page no longer depends on another plugin\'s menu.',
				'<strong>Improvement:</strong> The block\'s sample animation is now bundled with the plugin, so a new block loads nothing from another site. Blocks that still use the sample show the new one.',
				'<strong>Improvement:</strong> The block settings show only the free options. The Pro options, badges and upgrade notices are no longer in the editor.',
				'<strong>Improvement:</strong> Blocks saved with Pro keep their interactivity and loop interval while only the free plugin is active.',
				'<strong>Improvement:</strong> The dashboard loads nothing from other sites: the pricing details and images are bundled, and the demos, tutorial video and checkout open in a new tab.',
				'<strong>Improvement:</strong> The dashboard no longer hides other plugins\' admin notices, and Our Plugins links to the plugin installer instead of installing plugins itself.',
				'<strong>Improvement:</strong> Smaller editor and front-end scripts: unused code and icon files are no longer included.',
				'<strong>Improvement:</strong> The player scripts now have prefixed names and their real version numbers.',
				'<strong>Removed:</strong> The empty English (en_US) language files.',
				'<strong>Removed:</strong> The Black Friday 2026 deal page and banner. The sale has ended.',
				'<strong>Readme:</strong> New External services section, build steps naming the exact source of each release, and tested up to WordPress 7.2.'
			]
		},
		{
			version: '1.4.1 - 02 Dec 2026',
			type: 'update',
			list: [
				'<strong>Improvement:</strong> Admin dashboard and plugin page links updated.',
				'<strong>Improvement:</strong> Fix minor issues.'
			]
		},
		{
			version: '1.4.0 - 26 Nov 2026',
			type: 'security',
			list: [
				'<strong>Security:</strong> Fixed a stored XSS where a Contributor could set the player link to a javascript: URL that ran a script when someone clicked the player. Links now only allow http, https, mailto and tel.',
				'<strong>Security:</strong> Block settings are now encoded more strictly before they reach the page.',
				'<strong>New:</strong> Upload .json and .lottie files from the media library. Uploads are checked to be real Lottie animations.',
				'<strong>New:</strong> Hover play, Mode (normal or bounce), Direction, Count and Speed options',
				'<strong>New:</strong> Open the player link in a new tab',
				"<strong>New:</strong> 'Play animation when visible' interactivity",
				'<strong>New:</strong> Lazy Load - load the animation only when it is about to enter the viewport',
				'<strong>New:</strong> Accessibility - screen reader description and reduced motion support'
			]
		},
		{
			version: '1.3.1 - 17 Nov 2026',
			type: 'new',
			list: [
				'<strong>Improvement:</strong> Fix minor issues.'
			]
		},
		{
			version: '1.3.0 - 17 May 2026',
			type: 'update',
			list: [
				'<strong>Update:</strong> Freemius Lite SDK to v2.2.0',
				'<strong>Update:</strong> Block API version upgraded to v3',
				'<strong>Fix:</strong> Minor bug fixes and code improvements for better stability'
			]
		},
		{
			version: '1.2.4 - 05 Mar 2026',
			type: 'fix',
			list: [
				'<strong>Fix:</strong> SDK version mismatch.',
				'<strong>Update:</strong> Improved internationalization (i18n) by adding proper text domains.',
				'<strong>Fix:</strong> Caption position issues'
			]
		},
		{
			version: '1.2.3 - 23 Feb 2026',
			type: 'update',
			list: [
				'<strong>Update:</strong> Admin Dashboard - Improved UI with better navigation and clearer feature organization.'
			]
		},
		{
			version: '1.2.1 - 24 Nov 2025',
			type: 'new',
			list: [
				'<strong>Update:</strong> SDK',
				'<strong>New:</strong> Admin UI redesign'
			]
		},
		{
			version: '1.2.0 - 23 Apr 2025',
			type: 'fix',
			list: [
				'<strong>Fix:</strong> Removed mime types.'
			]
		},
		{
			version: '1.1.8 - 27 Jan 2025',
			type: 'update',
			list: [
				'<strong>Update:</strong> SDK.'
			]
		}
	],
	changelogsLimit: 2,
	changelogsReadMoreLabel: __('View More Changelogs', 'embed-lottie-player')
})

export const demoInfo = {
	// allInOneLabel: 'See All Demos',
	// allInOneLink: '',
	demos: [
		{
			icon: <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><path d='M64 64c0-17.7-14.3-32-32-32S0 46.3 0 64V400c0 44.2 35.8 80 80 80H480c17.7 0 32-14.3 32-32s-14.3-32-32-32H80c-8.8 0-16-7.2-16-16V64zm406.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L320 210.7l-57.4-57.4c-12.5-12.5-32.8-12.5-45.3 0l-112 112c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L240 221.3l57.4 57.4c12.5 12.5 32.8 12.5 45.3 0l128-128z' /></svg>,
			title: __('Default Player', 'embed-lottie-player'),
			url: 'https://lpb.bplugins.com/demo/default/',
			category: 'Player'
		},
		{
			icon: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><path d='M367.2 412.5L99.5 144.8C77.1 176.1 64 214.5 64 256c0 106 86 192 192 192c41.5 0 79.9-13.1 111.2-35.5zm45.3-45.3C434.9 335.9 448 297.5 448 256c0-106-86-192-192-192c-41.5 0-79.9 13.1-111.2 35.5L412.5 367.2zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256z'/></svg>`,
			title: __('Without Controls & Caption', 'embed-lottie-player'),
			url: 'https://lpb.bplugins.com/demo/without-controls-and-caption/',
			category: 'Minimal'
		},
		{
			icon: <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><path d='M48.5 224H40c-13.3 0-24-10.7-24-24V72c0-9.7 5.8-18.5 14.8-22.2s19.3-1.7 26.2 5.2L98.6 96.6c87.6-86.5 228.7-86.2 315.8 1c87.5 87.5 87.5 229.3 0 316.8s-229.3 87.5-316.8 0c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0c62.5 62.5 163.8 62.5 226.3 0s62.5-163.8 0-226.3c-62.2-62.2-162.7-62.5-225.3-1L185 183c6.9 6.9 8.9 17.2 5.2 26.2s-12.5 14.8-22.2 14.8H48.5z' /></svg>,
			title: __('Bounce Mode', 'embed-lottie-player'),
			url: 'https://lpb.bplugins.com/demo/bounce-mode/',
			category: 'Effect'
		},
		{
			icon: <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><path d='M75 75L41 41C25.9 25.9 0 36.6 0 57.9V168c0 13.3 10.7 24 24 24H134.1c21.4 0 32.1-25.9 17-41l-30.8-30.8C155 85.5 203 64 256 64c106 0 192 86 192 192s-86 192-192 192c-40.8 0-78.6-12.7-109.7-34.4c-14.5-10.1-34.4-6.6-44.6 7.9s-6.6 34.4 7.9 44.6C151.2 495 201.7 512 256 512c141.4 0 256-114.6 256-256S397.4 0 256 0C185.3 0 121.3 28.7 75 75zm181 53c-13.3 0-24 10.7-24 24V256c0 6.4 2.5 12.5 7 17l72 72c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-65-65V152c0-13.3-10.7-24-24-24z' /></svg>,
			title: __('Backward Direction', 'embed-lottie-player'),
			url: 'https://lpb.bplugins.com/demo/backward-direction/',
			category: 'Direction'
		},
		{
			icon: <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><path d='M0 416c0 17.7 14.3 32 32 32l54.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 448c17.7 0 32-14.3 32-32s-14.3-32-32-32l-246.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 384c-17.7 0-32 14.3-32 32zm128 0a32 32 0 1 1 64 0 32 32 0 1 1 -64 0zM320 256a32 32 0 1 1 64 0 32 32 0 1 1 -64 0zm32-80c-32.8 0-61 19.7-73.3 48L32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l246.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48l54.7 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-54.7 0c-12.3-28.3-40.5-48-73.3-48zM192 128a32 32 0 1 1 0-64 32 32 0 1 1 0 64zm73.3-64C253 35.7 224.8 16 192 16s-61 19.7-73.3 48L32 64C14.3 64 0 78.3 0 96s14.3 32 32 32l86.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 128c17.7 0 32-14.3 32-32s-14.3-32-32-32L265.3 64z' /></svg>,
			title: __('Custom Controls & Caption (caption in Pro)', 'embed-lottie-player'),
			url: 'https://lpb.bplugins.com/demo/customize-player-controls-and-caption/',
			category: 'Customization'
		},
		{
			icon: <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path d='M0 55.2V426c0 12.2 9.9 22 22 22c6.3 0 12.4-2.7 16.6-7.5L121.2 346l58.1 116.3c7.9 15.8 27.1 22.2 42.9 14.3s22.2-27.1 14.3-42.9L179.8 320H297.9c12.2 0 22.1-9.9 22.1-22.1c0-6.3-2.7-12.3-7.4-16.5L38.6 37.9C34.3 34.1 28.9 32 23.2 32C10.4 32 0 42.4 0 55.2z' /></svg>,
			title: __('Scroll Interactivity (Pro)', 'embed-lottie-player'),
			url: 'https://lpb.bplugins.com/demo/interactivity/',
			category: 'Interactive'
		}
	]
}

export const pricingInfo = {
	pluginId: 14561,
	planId: 24322,
	licenses: [
		1,
		3,
		null
	],
	button: {
		label: __('Buy Now ➜', 'embed-lottie-player')
	},
	featured: {
		selected: 3 // choose from licenses item
	}
}

/**
 * Lottie Player's plans, prices and features for the Pricing and Feature Comparison pages.
 * Bundled with the plugin (built from bPlugins' product data for product 14561 on 12 Dec 2026), so those
 * pages request nothing from another server. The feature lists follow the plugin itself: everything the
 * free plugin does is listed under Free too. Update it here when the plans or prices change; the checkout
 * always shows the current price.
 */
export const productInfo = {
	id: 14561,
	plans: [
		{
			id: 24321,
			name: 'free',
			title: 'Free',
			description: null,
			features: [
				{ title: 'Support for .lottie and .json file types' },
				{ title: 'Upload Lottie files from the media library' },
				{ title: 'Controls to allow users to interact with the player' },
				{ title: 'Autoplay to start the animation automatically' },
				{ title: 'Loop to make the animation repeat seamlessly' },
				{ title: 'Play on Hover' },
				{ title: 'Playback Modes: normal or bounce' },
				{ title: 'Forward or Backward Direction' },
				{ title: 'Animation Count' },
				{ title: 'Adjust Animation Speed' },
				{ title: 'Link the player, optionally in a new tab' },
				{ title: 'Play the animation when it becomes visible' },
				{ title: 'Lazy Load the animation' },
				{ title: 'Reduced motion support & screen reader description' },
				{ title: 'Width and Align the player to match your desired design' },
				{ title: 'Customize the player controls' }
			]
		},
		{
			id: 24322,
			name: 'pro',
			title: 'Pro',
			description: null,
			pricing: [
				{ licenses: 1, lifetime: 29 },
				{ licenses: 3, lifetime: 79 },
				{ licenses: null, lifetime: 199 }
			],
			features: [
				{ title: 'Support for .lottie and .json file types' },
				{ title: 'Upload Lottie files from the media library' },
				{ title: 'Controls to allow users to interact with the player' },
				{ title: 'Autoplay to start the animation automatically' },
				{ title: 'Loop to make the animation repeat seamlessly' },
				{ title: 'Interval between Animation loops' },
				{ title: 'Play on Hover' },
				{ title: 'Playback Modes: normal or bounce' },
				{ title: 'Forward or Backward Direction' },
				{ title: 'Animation Count' },
				{ title: 'Adjust Animation Speed' },
				{ title: 'Play a segment with start and end frames' },
				{ title: 'Link the player, optionally in a new tab' },
				{ title: 'Play the animation when it becomes visible' },
				{ title: 'Scroll, cursor and click Interactivity' },
				{ title: 'Lazy Load the animation' },
				{ title: 'Reduced motion support & screen reader description' },
				{ title: 'Width and Align the player to match your desired design' },
				{ title: 'Customize the player controls' },
				{ title: 'Caption and its styles' },
				{ title: 'Shortcode to display the player anywhere' }
			]
		}
	]
};
