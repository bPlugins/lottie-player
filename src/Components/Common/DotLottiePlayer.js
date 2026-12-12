import { useEffect, forwardRef } from 'react';

import { toggleAttr, labelAnimation } from '../../utils/functions';

const DotLottiePlayer = ({ attributes }, ref) => {
	const { file, isControls, isAutoplay, isLoop, isHover, mode, direction = 1, count, speed, intermission = 0, background, description } = attributes;

	useEffect(() => {
		if (ref?.current) {
			const loopCount = 0 < count ? count : true;
			const loopVal = isLoop ? loopCount : false;

			toggleAttr(ref?.current, isControls, 'controls', '');
			toggleAttr(ref?.current, isAutoplay, 'autoplay', '');
			toggleAttr(ref?.current, isLoop, 'loop', loopVal);
			toggleAttr(ref?.current, isHover, 'hover', '');
		}
	}, [ref]);

	useEffect(() => {
		labelAnimation(ref?.current, description);
	}, [ref, description]);

	return <dotlottie-player
		ref={ref}
		src={file}
		autoplay
		loop
		mode={mode}
		speed={speed}
		direction={direction}
		intermission={intermission * 1000}
		background={background}
		description={description || undefined}
		role={description ? 'figure' : undefined}
		aria-label={description || undefined}
		debug
	></dotlottie-player>
}
export default forwardRef(DotLottiePlayer);
