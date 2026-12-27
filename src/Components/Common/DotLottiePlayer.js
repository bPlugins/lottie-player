import { useEffect, useRef, forwardRef } from 'react';

import { toggleAttr, labelAnimation } from '../../utils/functions';
import { sanitizeCSSValue } from '../../utils/sanitize';

const setRef = (ref, value) => {
	if ('function' === typeof ref) {
		ref(value);
	} else if (ref) {
		ref.current = value;
	}
}

/**
 * The player reads its options once, when it loads, and does not react to later attribute changes. So the element
 * is built here with every attribute already set and only then put in the page, and built again when an option
 * changes. React renders just the mount point: it would set `light=''` as a property under React 19 (an empty
 * string is false), and an element it rendered could already be upgraded before an effect corrected it.
 */
const DotLottiePlayer = ({ attributes }, ref) => {
	const { file, isControls, isAutoplay, isLoop, isHover, mode, direction = 1, count, speed, intermission = 0, background, description } = attributes;

	const mountRef = useRef(null);

	useEffect(() => {
		const mount = mountRef.current;
		if (!mount) return;

		const loopCount = 0 < count ? count : true;

		// Created in the mount's own document, so it also works inside the block editor's iframe
		const player = mount.ownerDocument.createElement('dotlottie-player');
		toggleAttr(player, file, 'src', file);
		toggleAttr(player, isControls, 'controls', '');
		toggleAttr(player, isAutoplay, 'autoplay', '');
		toggleAttr(player, isLoop, 'loop', loopCount);
		toggleAttr(player, isHover, 'hover', '');
		toggleAttr(player, mode, 'playmode', mode);
		toggleAttr(player, speed, 'speed', speed);
		toggleAttr(player, true, 'direction', direction);
		toggleAttr(player, true, 'intermission', intermission * 1000);
		const playerBG = sanitizeCSSValue(background); // the player prints it in a style attribute as is
		toggleAttr(player, playerBG, 'background', playerBG);
		toggleAttr(player, description, 'description', description);
		toggleAttr(player, description, 'aria-label', description);
		toggleAttr(player, description, 'role', 'figure');
		player.setAttribute('light', ''); // the lottie-web build without expressions, so an animation file can't run script on the page

		mount.appendChild(player);
		setRef(ref, player);
		labelAnimation(player, description);

		return () => {
			setRef(ref, null);
			player.remove();
		};
	}, [file, isControls, isAutoplay, isLoop, isHover, mode, direction, count, speed, intermission, background, description]);

	// display: contents keeps the player itself the flex item of .lpbLottiePlayer, as before
	return <span ref={mountRef} className='lpbPlayerMount' style={{ display: 'contents' }} />;
}
export default forwardRef(DotLottiePlayer);
