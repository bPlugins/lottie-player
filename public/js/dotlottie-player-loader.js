/**
 * Embed Lottie Player: loads the dotLottie player only where a Lottie player can be shown.
 *
 * The player (@dotlottie/player-component, ./dotlottie-player/) is a set of ES modules. Importing it from here
 * defines the <dotlottie-player> element in this window, so it also works inside the block editor's iframe.
 * Classic themes print block scripts on every page, so on the front end the player is imported only when the
 * page has the block. Editors add blocks after the page loads, so there it is always imported.
 */
( function () {
	var script = document.currentScript;
	if ( ! script || ! script.src ) {
		return;
	}

	var src = new URL( script.src );
	var player = new URL( 'dotlottie-player/dotlottie-player.js' + src.search, src ); // same ?ver= as this file

	var start = function () {
		var hasPlayer = document.querySelector( '.wp-block-lpb-lottie-player, dotlottie-player' );
		// wp.blocks is there in every block editor, also those outside wp-admin such as the Customizer's widgets panel
		var isEditor = window.frameElement || document.body.classList.contains( 'wp-admin' ) || !! ( window.wp && window.wp.blocks );

		if ( hasPlayer || isEditor ) {
			import( player.href );
		}
	};

	if ( 'loading' === document.readyState ) {
		document.addEventListener( 'DOMContentLoaded', start );
	} else {
		start();
	}
} )();
