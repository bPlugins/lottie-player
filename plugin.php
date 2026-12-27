<?php
/**
 * Plugin Name: Embed Lottie Player
 * Description: Embed Lottie player for display lottie files.
 * Version: 1.5.1
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * Plugin URI: https://bplugins.com/products/lottie-player/
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: embed-lottie-player
 * Requires at least: 6.5
 * Requires PHP: 7.4
 */

// ABS PATH
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// When Embed Lottie Player Pro is active it provides the block, so this copy stays idle. It deactivates nothing.
if ( ! function_exists( 'lpb_fs' ) ) {
	define( 'LPB_VERSION', '1.5.1' );
	define( 'LPB_DIR_URL', plugin_dir_url( __FILE__ ) );
	define( 'LPB_DIR_PATH', plugin_dir_path( __FILE__ ) );

	require_once LPB_DIR_PATH . 'includes/fs-lite.php';
	require_once LPB_DIR_PATH . 'includes/admin/SubMenu.php';
	require_once LPB_DIR_PATH . 'includes/mimes.php';

	if ( ! class_exists( 'LPBPlugin' ) ) {
		/**
		 * Main plugin class: registers the Lottie Player block and the admin dashboard.
		 */
		class LPBPlugin {
			/**
			 * Hooks the block, assets, plugin links and the create-page URL filters.
			 */
			public function __construct() {
				add_action( 'init', [ $this, 'onInit' ] );
				add_filter( 'block_categories_all', [ $this, 'blockCategories' ] );
				add_action( 'admin_enqueue_scripts', [ $this, 'adminEnqueueScripts' ] );
				add_action( 'enqueue_block_assets', [ $this, 'enqueueBlockAssets' ] );

				add_filter( 'plugin_action_links', [ $this, 'pluginActionLinks' ], 10, 2 );
				add_filter( 'default_title', [ $this, 'defaultTitle' ], 10, 2 );
				add_filter( 'default_content', [ $this, 'defaultContent' ], 10, 2 );
			}

			/**
			 * Prefills the title of a new page opened from the dashboard "Start" button.
			 *
			 * @param string  $title Default title.
			 * @param WP_Post $post  Post being created.
			 * @return string
			 */
			public function defaultTitle( $title, $post ) {
				if ( 'page' === $post->post_type && isset( $_GET['title'] ) ) {
					$nonce = isset( $_GET['nonce'] ) ? sanitize_text_field( wp_unslash( $_GET['nonce'] ) ) : '';

					if ( wp_verify_nonce( $nonce, 'lpbCreatePage' ) ) {
						return sanitize_text_field( wp_unslash( $_GET['title'] ) );
					}
				}
				return $title;
			}

			/**
			 * Prefills the content of a new page opened from the dashboard "Start" button.
			 *
			 * @param string  $content Default content.
			 * @param WP_Post $post    Post being created.
			 * @return string
			 */
			public function defaultContent( $content, $post ) {
				if ( 'page' === $post->post_type && isset( $_GET['content'] ) ) {
					$nonce = isset( $_GET['nonce'] ) ? sanitize_text_field( wp_unslash( $_GET['nonce'] ) ) : '';

					if ( wp_verify_nonce( $nonce, 'lpbCreatePage' ) ) {
						return wp_kses_post( wp_unslash( $_GET['content'] ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
					}
				}
				return $content;
			}

			/**
			 * Adds the Help & Demos link to this plugin's row on the Plugins screen.
			 *
			 * @param array  $links Action links.
			 * @param string $file  Plugin basename of the row.
			 * @return array
			 */
			public function pluginActionLinks( $links, $file ) {
				if ( plugin_basename( __FILE__ ) === $file ) {
					$helpDemosLink = admin_url( 'tools.php?page=lottie-player#/welcome' );

					$links['help-and-demos'] = sprintf( '<a href="%s" style="%s">%s</a>', esc_url( $helpDemosLink ), 'color:#FF7A00;font-weight:bold', esc_html__( 'Help & Demos', 'embed-lottie-player' ) );
				}

				return $links;
			}

			/**
			 * Registers the block and its script translations.
			 *
			 * @return void
			 */
			public function onInit() {
				add_filter( 'block_type_metadata', [ $this, 'defaultAnimation' ] );
				register_block_type( __DIR__ . '/build' );
				remove_filter( 'block_type_metadata', [ $this, 'defaultAnimation' ] );

				// Core registers block.json scripts without a path, so local JSONs need this explicitly
				wp_set_script_translations( 'lpb-lottie-player-editor-script', 'embed-lottie-player', LPB_DIR_PATH . 'languages' );
				wp_set_script_translations( 'lpb-lottie-player-view-script', 'embed-lottie-player', LPB_DIR_PATH . 'languages' );
			}

			/**
			 * Uses the animation bundled with the plugin as the block's default.
			 * block.json can't hold the plugin's URL; the default is never saved into posts, so it follows the plugin if the site moves.
			 *
			 * @param array $metadata Block metadata read from block.json.
			 * @return array
			 */
			public function defaultAnimation( $metadata ) {
				if ( 'lpb/lottie-player' === ( $metadata['name'] ?? '' ) && isset( $metadata['attributes']['file'] ) ) {
					$metadata['attributes']['file']['default'] = LPB_DIR_URL . 'public/animations/default.json';
				}
				return $metadata;
			}

			/**
			 * Adds the Lottie Player block category.
			 *
			 * @param array $categories Block categories.
			 * @return array
			 */
			public function blockCategories( $categories ) {
				return array_merge(
					[
						[
							'slug'	=> 'LPBlock',
							'title'	=> __( 'Lottie Player Block', 'embed-lottie-player' ),
						],
					],
					$categories
				);
			}

			/**
			 * Loads the dashboard app on the plugin's admin page.
			 *
			 * @param string $hook Current admin page hook.
			 * @return void
			 */
			public function adminEnqueueScripts( $hook ) {
				if ( strpos( $hook, 'lottie-player' ) ) {
					wp_enqueue_style( 'lpb-admin-dashboard', LPB_DIR_URL . 'build/admin/dashboard.css', [], LPB_VERSION );

					$asset_file = include LPB_DIR_PATH . 'build/admin/dashboard.asset.php';
					// wp-core-data: Our Plugins reads the installed plugins from the core data store, which WordPress before 6.9 doesn't load on every admin page
					wp_enqueue_script( 'lpb-admin-dashboard', LPB_DIR_URL . 'build/admin/dashboard.js', array_merge( $asset_file['dependencies'], [ 'wp-core-data' ] ), LPB_VERSION, true );
					wp_set_script_translations( 'lpb-admin-dashboard', 'embed-lottie-player', LPB_DIR_PATH . 'languages' );
				}
			}

			/**
			 * Registers the player scripts the block depends on.
			 *
			 * @return void
			 */
			public function enqueueBlockAssets() {
				// Loads @dotlottie/player-component 2.7.12 (public/js/dotlottie-player/) only where a player is shown.
				// The plugin version is part of the URL, so an update never runs a cached copy. The player imports its chunk files
				// without a version: after editing one, rename it (chunk-ODPU3M3Z-lpb1.js holds our toolbar style changes).
				wp_register_script( 'embed-lottie-player-dotlottie', LPB_DIR_URL . 'public/js/dotlottie-player-loader.js', [], '2.7.12-' . LPB_VERSION, true );
				// @lottiefiles/lottie-interactivity 1.6.2
				wp_register_script( 'embed-lottie-player-interactivity', LPB_DIR_URL . 'public/js/lottie-interactivity.min.js', [ 'embed-lottie-player-dotlottie' ], '1.6.2', true );
			}

			/**
			 * Renders the dashboard container for the React app.
			 *
			 * @return void
			 */
			public static function renderDashboard() {
				$lpbInfo = wp_json_encode(
					[
						'version' => LPB_VERSION,
						'adminUrl' => admin_url(),
						'currentUser' => [
							'name' => wp_get_current_user()->display_name,
						],
						'startUrl' => admin_url( 'post-new.php?post_type=page&title=' . rawurlencode( 'Lottie Player' ) . '&content=' . rawurlencode( '<!-- wp:lpb/lottie-player /-->' ) . '&nonce=' . wp_create_nonce( 'lpbCreatePage' ) ),
					]
				);
				?>
				<div
					id='lpbDashboard'
					data-info='<?php echo esc_attr( $lpbInfo ); ?>'
				></div>
				<?php
			}
		}
		new LPBPlugin();
	}
}