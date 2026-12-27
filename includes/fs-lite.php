<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'lpb_fs' ) ) {
	/**
	 * Returns the Freemius instance for this plugin, creating it on first use.
	 *
	 * @return object
	 */
	function lpb_fs() {
		global $lpb_fs;

		if ( ! isset( $lpb_fs ) ) {
			require_once LPB_DIR_PATH . '/vendor/freemius-lite/start.php';

			$lpb_fs = fs_lite_dynamic_init(
				[
					'id'					=> '14561',
					'slug'					=> 'embed-lottie-player',
					'__FILE__'				=> LPB_DIR_PATH . 'plugin.php',
					'premium_slug'			=> 'embed-lottie-player-pro',
					'type'					=> 'plugin',
					'public_key'			=> 'pk_8be5ff74d8f915918e0992c8de37c',
					'is_premium'			=> false,
					'icon'					=> LPB_DIR_URL . 'public/images/icon-128x128.png', // Opt-in screen; bundled, no remote image.
					'menu'					=> [
						'slug'			=> 'lottie-player',
						'first-path'	=> 'tools.php?page=lottie-player',
						'parent'		=> [
							'slug'	=> 'tools.php',
						],
					],
				]
			);

			// When another plugin has loaded the full Freemius SDK, Freemius Lite hands over to it, and
			// the full SDK would deactivate this plugin when Lottie Player Pro is activated. Both stay active.
			if ( method_exists( $lpb_fs, 'add_filter' ) ) {
				$lpb_fs->add_filter( 'deactivate_on_activation', '__return_false' );
			}
		}

		return $lpb_fs;
	}

	lpb_fs();

	/*
	 * Close button of the SDK's "confirm your email" notice. WordPress adds these buttons when the page
	 * loads, before the SDK draws the notice, so it goes missing. Ask WordPress to add it once the notice
	 * is there; the SDK then remembers the click, so the notice stays closed.
	 */
	add_action(
		'admin_enqueue_scripts',
		static function () {
			$accounts = get_option( 'fs_lite_accounts' );
			if ( empty( $accounts['admin_notices']['embed-lottie-player']['activation_pending'] ) || ! current_user_can( 'manage_options' ) ) {
				return;
			}

			wp_add_inline_script(
				'common',
				'document.addEventListener( "DOMContentLoaded", function() {
					var notice = document.getElementById( "embed-lottie-playerFsLiteNotice" );
					var addButton = function() {
						var isDrawn = !! notice.querySelector( "p" );
						isDrawn && jQuery( document ).trigger( "wp-updates-notice-added" );
						return isDrawn;
					};

					if ( notice && ! addButton() ) {
						new MutationObserver( function( list, observer ) {
							addButton() && observer.disconnect();
						} ).observe( notice, { childList: true } );
					}
				} );'
			);
		}
	);

	do_action( 'lpb_fs_loaded' );
}
