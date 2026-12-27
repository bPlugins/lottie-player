import { isValidCSS } from '../../utils/sanitize';

import { prefix } from '../../utils/data';

const Style = ({ attributes, id }) => {
	const { playerAlign, link, width, controlsHeight, controlsBG, controlsIconColor, controlsIconHoverColor, controlsIconActiveColor, controlsTrackColor, controlsThumbColor } = attributes;

	// Escaped: on the front end the id comes from the page's HTML, which an author can type
	const lottiePlayerSl = `#${CSS.escape(id)} .${prefix}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${lottiePlayerSl}{
			${isValidCSS('align-items', 'left' === playerAlign ? 'flex-start' : 'right' === playerAlign ? 'flex-end' : 'center')}
		}
		${lottiePlayerSl} dotlottie-player{
			${isValidCSS('width', width)}
			${isValidCSS('cursor', link ? 'pointer' : 'auto')}
			${isValidCSS('--lottie-player-toolbar-height', controlsHeight)}
			${isValidCSS('--lottie-player-toolbar-background-color', controlsBG)}
			${isValidCSS('--lottie-player-toolbar-icon-color', controlsIconColor)}
			${isValidCSS('--lottie-player-toolbar-icon-hover-color', controlsIconHoverColor)}
			${isValidCSS('--lottie-player-toolbar-icon-active-color', controlsIconActiveColor)}
			${isValidCSS('--lottie-player-seeker-track-color', controlsTrackColor)}
			${isValidCSS('--lottie-player-seeker-thumb-color', controlsThumbColor)}
		}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;