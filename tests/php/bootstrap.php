<?php
/**
 * PHPUnit bootstrap: loads the plugin into the WordPress test suite.
 *
 * wp-env ships the suite at WP_TESTS_DIR (/wordpress-phpunit) in its containers;
 * anywhere else, point WP_TESTS_DIR at a checkout of wordpress-develop/tests/phpunit.
 *
 * @package LPB
 */

$lpbTestsDir = getenv( 'WP_TESTS_DIR' );
if ( ! $lpbTestsDir ) {
	$lpbTestsDir = '/wordpress-phpunit';
}

if ( ! file_exists( $lpbTestsDir . '/includes/functions.php' ) ) {
	echo "WordPress test suite not found at $lpbTestsDir. Set WP_TESTS_DIR.\n";
	exit( 1 );
}

// Yoast polyfills: the core suite refuses to start without them.
require_once __DIR__ . '/vendor/autoload.php';

require_once $lpbTestsDir . '/includes/functions.php';

tests_add_filter(
	'muplugins_loaded',
	function () {
		require dirname( __DIR__, 2 ) . '/plugin.php';
	}
);

require $lpbTestsDir . '/includes/bootstrap.php';
