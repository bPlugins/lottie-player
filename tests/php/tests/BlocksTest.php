<?php
/**
 * Block registration and server-side rendering.
 *
 * @package LPB
 */

/**
 * The block renders an empty wrapper whose data-attributes JSON the front-end script hydrates,
 * so this is where the link sanitising and the JSON encoding are pinned.
 */
class BlocksTest extends WP_UnitTestCase {

	/**
	 * Renders the block with the given attributes and returns the decoded data-attributes.
	 *
	 * @param array $attributes Block attributes.
	 * @return array
	 */
	private function renderAttributes( $attributes ) {
		$json = $attributes ? serialize_block_attributes( $attributes ) . ' ' : '';
		$html = do_blocks( '<!-- wp:lpb/lottie-player ' . $json . '/-->' );

		$this->assertSame( 1, preg_match( "/data-attributes='([^']*)'/", $html, $m ), 'data-attributes stays a single-quoted attribute' );
		$data = json_decode( html_entity_decode( $m[1], ENT_QUOTES ), true );
		$this->assertIsArray( $data );

		return $data;
	}

	public function test_block_is_registered_and_dynamic() {
		$block = WP_Block_Type_Registry::get_instance()->get_registered( 'lpb/lottie-player' );

		$this->assertInstanceOf( WP_Block_Type::class, $block );
		$this->assertTrue( $block->is_dynamic(), 'lpb/lottie-player renders through render.php' );
		$this->assertContains( 'embed-lottie-player-dotlottie', $block->script_handles );
		$this->assertContains( 'embed-lottie-player-interactivity', $block->view_script_handles );
	}

	public function test_player_scripts_are_registered() {
		do_action( 'enqueue_block_assets' );

		$this->assertTrue( wp_script_is( 'embed-lottie-player-dotlottie', 'registered' ) );
		$this->assertTrue( wp_script_is( 'embed-lottie-player-interactivity', 'registered' ) );
		$this->assertContains( 'embed-lottie-player-dotlottie', wp_scripts()->registered['embed-lottie-player-interactivity']->deps );
	}

	public function test_renders_wrapper_with_unique_id_and_defaults() {
		$html = do_blocks( '<!-- wp:lpb/lottie-player /--><!-- wp:lpb/lottie-player /-->' );

		$this->assertStringContainsString( 'wp-block-lpb-lottie-player', $html );
		$this->assertSame( 2, preg_match_all( "/id='(lpbLottiePlayer-\d+)'/", $html, $m ) );
		$this->assertNotSame( $m[1][0], $m[1][1], 'Every instance gets its own id' );

		$data = $this->renderAttributes( [] );
		$this->assertSame( LPB_DIR_URL . 'public/animations/default.json', $data['file'], 'The bundled default animation reaches the front end' );
		$this->assertFalse( $data['isLazyLoad'] );
		$this->assertFalse( $data['isReducedMotion'] );
		$this->assertSame( [ 'enabled' => false, 'start' => 0, 'end' => 0 ], $data['segment'] );
	}

	/**
	 * Stored XSS regression: a contributor could save a javascript: link that became the player's href.
	 *
	 * @dataProvider unsafeLinks
	 *
	 * @param string $link Unsafe link.
	 */
	public function test_unsafe_link_schemes_are_dropped( $link ) {
		$data = $this->renderAttributes( [ 'link' => $link ] );

		// Read the scheme the way a browser does: entities decoded, whitespace and control characters ignored
		$scheme = strtolower( preg_replace( '/[\x00-\x20]+/', '', html_entity_decode( $data['link'], ENT_QUOTES | ENT_HTML5 ) ) );
		$this->assertDoesNotMatchRegularExpression( '/^(javascript|data|vbscript):/', $scheme );
	}

	/**
	 * Links that must not survive render.php.
	 *
	 * @return array
	 */
	public function unsafeLinks() {
		return [
			'javascript'       => [ "javascript:alert('Lottie-XSS-Test')" ],
			'mixed case'       => [ 'JaVaScRiPt:alert(1)' ],
			'leading space'    => [ '  javascript:alert(1)' ],
			'tab in scheme'    => [ "java\tscript:alert(1)" ],
			'newline'          => [ "java\nscript:alert(1)" ],
			'data uri'         => [ 'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==' ],
			'vbscript'         => [ 'vbscript:msgbox(1)' ],
			'entity encoded'   => [ 'javascript&#58;alert(1)' ],
		];
	}

	/**
	 * @dataProvider safeLinks
	 *
	 * @param string $link     Link as saved.
	 * @param string $expected Link the front end receives.
	 */
	public function test_safe_links_are_kept( $link, $expected ) {
		$this->assertSame( $expected, $this->renderAttributes( [ 'link' => $link ] )['link'] );
	}

	/**
	 * Links that must reach the front end.
	 *
	 * @return array
	 */
	public function safeLinks() {
		return [
			'https'    => [ 'https://example.com/page?a=1&b=2', 'https://example.com/page?a=1&b=2' ],
			'http'     => [ 'http://example.com', 'http://example.com' ],
			'relative' => [ '/contact', '/contact' ],
			'anchor'   => [ '#section', '#section' ],
			'mailto'   => [ 'mailto:hi@example.com', 'mailto:hi@example.com' ],
			'tel'      => [ 'tel:+123456', 'tel:+123456' ],
			'empty'    => [ '', '' ],
		];
	}

	public function test_non_string_link_becomes_empty() {
		$this->assertSame( '', $this->renderAttributes( [ 'link' => [ 'javascript:alert(1)' ] ] )['link'] );
	}

	public function test_markup_in_attributes_is_hex_encoded() {
		$html = do_blocks( '<!-- wp:lpb/lottie-player ' . serialize_block_attributes( [ 'description' => "</div><script>alert('x')</script>&quot;" ] ) . ' /-->' );

		$this->assertStringNotContainsString( '<script>', $html );
		$this->assertStringNotContainsString( '</div><', $html );
		$this->assertStringContainsString( '\u003Cscript\u003E', $html, 'JSON_HEX_TAG' );
		$this->assertStringContainsString( '\u0027', $html, 'JSON_HEX_APOS: a quote cannot end the attribute' );
		$this->assertStringContainsString( '\u0026quot;', $html, 'JSON_HEX_AMP: entities stay text' );

		$this->assertSame( 1, preg_match( "/data-attributes='([^']*)'/", $html, $m ) );
		$data = json_decode( html_entity_decode( $m[1], ENT_QUOTES ), true );
		$this->assertSame( "</div><script>alert('x')</script>&quot;", $data['description'], 'The script still gets the original text back' );
	}
}
