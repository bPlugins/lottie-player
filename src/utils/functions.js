export const toggleAttr = (selector, condition, attribute, value) => {
	condition && selector?.setAttribute(attribute, value);
	!condition && selector?.removeAttribute(attribute, value);
}

// The player draws the animation in a role="img" box inside its shadow DOM with no name, so give it the description
export const labelAnimation = (player, description) => {
	if (!player) return;

	const label = () => {
		const animation = player.shadowRoot?.querySelector('#animation-container');

		description ? animation?.setAttribute('aria-label', description) : animation?.removeAttribute('aria-label');
	}

	player.updateComplete ? player.updateComplete.then(label) : label();
}

export const actionsOnInteractivityChange = val => {
	const actions = {
		noInteractivity: [],
		playAnimationWhenVisible: [{
			visibility: [0.50, 1.0],
			type: 'play'
		}]
	};

	return actions[val] || [];
}
