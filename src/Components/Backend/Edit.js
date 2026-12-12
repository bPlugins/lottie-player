import { useEffect, useRef } from 'react';
import { useBlockProps } from '@wordpress/block-editor';

import useIframeAssetSync from '../../../../bpl-tools/hooks/useIframeAssetSync';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import DotLottiePlayer from '../Common/DotLottiePlayer';
import { toggleAttr, labelAnimation } from '../../utils/functions';
import { prefix } from '../../utils/data';

const Edit = props => {
	const { attributes, setAttributes } = props;
	const { file, isControls, isAutoplay, isLoop, isHover, mode, direction, count, speed, intermission = 0, description, background } = attributes;

	const blockProps = useBlockProps();

	useIframeAssetSync(['lpb-lottie-player-editor-style-css', 'lpb-lottie-player-style-css']);

	const lottieEl = useRef(null);

	// Set or Remove attributes
	const lottieWrapper = document.querySelector(`#${blockProps.id} .${prefix}`);

	useEffect(() => {
		lottieWrapper ? lottieWrapper.innerHTML = '' : '';

		const loopCount = 0 < count ? count : true;
		const loopVal = isLoop ? loopCount : false;

		const reInitPlayer = document.createElement('dotlottie-player');
		toggleAttr(reInitPlayer, file, 'src', file);
		toggleAttr(reInitPlayer, isControls, 'controls', '');
		toggleAttr(reInitPlayer, isAutoplay, 'autoplay', '');
		toggleAttr(reInitPlayer, isLoop, 'loop', loopVal);
		toggleAttr(reInitPlayer, isHover, 'hover', '');
		toggleAttr(reInitPlayer, mode, 'playmode', mode);
		toggleAttr(reInitPlayer, speed, 'speed', speed);
		toggleAttr(reInitPlayer, true, 'direction', direction);
		toggleAttr(reInitPlayer, true, 'intermission', intermission * 1000);
		toggleAttr(reInitPlayer, background, 'background', background);
		toggleAttr(reInitPlayer, description, 'description', description);
		toggleAttr(reInitPlayer, description, 'aria-label', description);
		toggleAttr(reInitPlayer, description, 'role', 'figure');
		toggleAttr(reInitPlayer, true, 'light', ''); // lottie-web without expressions

		lottieWrapper ? lottieWrapper.appendChild(reInitPlayer) : '';
		labelAnimation(reInitPlayer, description);
	}, [file, isControls, isAutoplay, isLoop, isHover, mode, direction, count, speed, intermission, description, background]);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} />

		<div {...blockProps}>
			<Style attributes={attributes} id={blockProps.id} />

			<div className={prefix}>
				<DotLottiePlayer ref={lottieEl} attributes={attributes} />
			</div>
		</div>
	</>;
};
export default Edit;