import { __ } from '@wordpress/i18n';

export const sourceTypes = [
	{ label: __('Upload', 'embed-lottie-player'), value: 'upload' },
	{ label: __('Link', 'embed-lottie-player'), value: 'link' }
];

export const modes = [
	{ label: __('Normal', 'embed-lottie-player'), value: 'normal', icon: __('Normal', 'embed-lottie-player') },
	{ label: __('Bounce', 'embed-lottie-player'), value: 'bounce', icon: __('Bounce', 'embed-lottie-player') }
];

export const directions = [
	{ label: __('Forward', 'embed-lottie-player'), value: 1, icon: __('Forward', 'embed-lottie-player') },
	{ label: __('Backward', 'embed-lottie-player'), value: -1, icon: __('Backward', 'embed-lottie-player') }
];

// Only these run in the free version, the rest are listed as Pro
export const freeInteractivities = ['noInteractivity', 'playAnimationWhenVisible'];

export const interactivities = [
	{ label: __('No Interactivity', 'embed-lottie-player'), value: 'noInteractivity' },
	{ label: __('Play animation when visible', 'embed-lottie-player'), value: 'playAnimationWhenVisible' },
	{ label: __('Sync with scroll', 'embed-lottie-player'), value: 'syncWithScroll' },
	{ label: __('Scroll relative to container', 'embed-lottie-player'), value: 'scrollRelativeToContainer' },
	{ label: __('Scroll with offset', 'embed-lottie-player'), value: 'scrollWithOffset' },
	{ label: __('Sync animation with cursor position', 'embed-lottie-player'), value: 'syncAnimationWithCursorPosition' },
	{ label: __('Sync animation with cursor horizontal movement', 'embed-lottie-player'), value: 'syncAnimationWithCursorHorizontalMovement' },
	{ label: __('Play animation on click', 'embed-lottie-player'), value: 'playAnimationOnClick' }
];

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'embed-lottie-player') },
	{ name: 'style', title: __('Style', 'embed-lottie-player') }
]
