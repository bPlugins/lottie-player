import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import DotLottiePlayer from './Components/Common/DotLottiePlayer';
import { toggleAttr } from './utils/functions';
import { prefix } from './utils/data';
import { sanitizeURL } from '../../bpl-tools/utils/common';

// Only this interactivity runs in the free version
const viewInteractivities = ['playAnimationWhenVisible'];

document.addEventListener('DOMContentLoaded', () => {
	const playerEls = document.querySelectorAll('.wp-block-lpb-lottie-player');
	playerEls.forEach(playerEl => {
		const attributes = JSON.parse(playerEl.dataset.attributes);

		const renderPlayer = () => {
			createRoot(playerEl).render(<>
				<Style attributes={attributes} id={playerEl.id} />

				<RenderLottiePlayer attributes={attributes} id={playerEl.id} />
			</>);

			playerEl?.removeAttribute('data-attributes')
		}

		// Lazy Load - render the player only when it is about to enter the viewport
		if (attributes.isLazyLoad && 'IntersectionObserver' in window) {
			const observer = new IntersectionObserver(entries => {
				entries.forEach(entry => {
					if (entry.isIntersecting) {
						renderPlayer();
						observer.unobserve(playerEl);
					}
				});
			}, { rootMargin: '300px' });

			observer.observe(playerEl);
		} else {
			renderPlayer();
		}
	});
});

const RenderLottiePlayer = ({ attributes, id }) => {
	const link = sanitizeURL(attributes.link); // null for javascript:, data:, etc.
	const { isControls, isAutoplay, isLoop, isHover, count, isLinkInNewTab, interactivity, interactivityMode, interactivityActions, isReducedMotion } = attributes;

	const lottieEl = useRef(null);

	// Respect visitors reduced motion preference
	const prefersReducedMotion = isReducedMotion && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

	useEffect(() => {
		const lottiePlayer = document.querySelector(`#${id} .${prefix} lottie-player`);

		const loopCount = 0 < count ? count : true;
		const loopVal = isLoop ? loopCount : false;

		toggleAttr(lottiePlayer, isControls, 'controls', '');
		toggleAttr(lottiePlayer, isAutoplay && !prefersReducedMotion, 'autoplay', '');
		toggleAttr(lottiePlayer, isLoop, 'loop', loopVal);
		toggleAttr(lottiePlayer, isHover, 'hover', '');
	}, []);

	// Reduced motion overrides autoplay for the player element
	const playerAttributes = { ...attributes, isAutoplay: isAutoplay && !prefersReducedMotion };

	// Interactivity (Play animation when visible)
	useEffect(() => {
		const player = lottieEl?.current;

		// Motion driven interactivity is disabled under reduced motion
		if (prefersReducedMotion) return;

		if (player && viewInteractivities.includes(interactivity) && window.LottieInteractivity) {
			player.addEventListener('ready', () => {
				window.LottieInteractivity.create({
					player: player.getLottie(),
					container: `#${id}`,
					mode: interactivityMode,
					actions: interactivityActions
				});
			});
		}
	}, [lottieEl?.current]);

	return <div className={prefix}>
		{link ?
			<a href={link} target={isLinkInNewTab ? '_blank' : '_self'} rel='noopener noreferrer'>
				<DotLottiePlayer ref={lottieEl} attributes={playerAttributes} />
			</a> :
			<DotLottiePlayer ref={lottieEl} attributes={playerAttributes} />}
	</div>
}
