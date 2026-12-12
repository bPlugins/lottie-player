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

export const interactivities = [
	{ label: __('No Interactivity', 'embed-lottie-player'), value: 'noInteractivity' },
	{ label: __('Play animation when visible', 'embed-lottie-player'), value: 'playAnimationWhenVisible' }
];

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'embed-lottie-player') },
	{ name: 'style', title: __('Style', 'embed-lottie-player') }
]
