import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import DotLottiePlayer from './Components/Common/DotLottiePlayer';
import { prefix } from './utils/data';
import { sanitizeURL } from './utils/sanitize';

// The block's attributes, or null when the element has none or they can't be read (hand-typed HTML)
const readAttributes = playerEl => {
	try {
		const attributes = JSON.parse(playerEl.dataset.attributes);

		return attributes && 'object' === typeof attributes && !Array.isArray(attributes) ? attributes : null;
	} catch {
		return null;
	}
}

document.addEventListener('DOMContentLoaded', () => {
	const playerEls = document.querySelectorAll('.wp-block-lpb-lottie-player[data-attributes]');
	playerEls.forEach(playerEl => {
		const attributes = readAttributes(playerEl);
		if (!attributes) return;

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
	const { isAutoplay, isLinkInNewTab, interactivity, interactivityMode, interactivityActions, isReducedMotion } = attributes;

	const lottieEl = useRef(null);

	// Respect visitors reduced motion preference
	const prefersReducedMotion = isReducedMotion && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

	// Reduced motion overrides autoplay for the player element
	const playerAttributes = { ...attributes, isAutoplay: isAutoplay && !prefersReducedMotion };

	// Interactivity: runs the saved mode and actions, a mode without actions does nothing
	useEffect(() => {
		const player = lottieEl?.current;

		// Motion driven interactivity is disabled under reduced motion
		if (prefersReducedMotion) return;

		const hasActions = ['scroll', 'cursor'].includes(interactivityMode) && Array.isArray(interactivityActions) && interactivityActions.length;

		if (player && interactivity && 'noInteractivity' !== interactivity && hasActions && window.LottieInteractivity) {
			player.addEventListener('ready', () => {
				try {
					window.LottieInteractivity.create({
						player: player.getLottie(),
						container: `#${CSS.escape(id)}`,
						mode: interactivityMode,
						actions: interactivityActions
					});
				} catch {
					// A saved interactivity this player can't set up leaves the animation playing as is
				}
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
