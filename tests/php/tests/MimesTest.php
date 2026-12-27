<?php
/**
 * Lottie uploads: allowed types and the content check.
 *
 * @package LPB
 */

use LPB\Mimes;

/**
 * .json and .lottie are allowed in the media library, but only when the file really is a
 * Lottie animation: a JSON animation, or a dotLottie archive.
 */
class MimesTest extends WP_UnitTestCase {

	/**
	 * Temporary files created by a test.
	 *
	 * @var string[]
	 */
	private $files = [];

	public function set_up() {
		parent::set_up();
		wp_set_current_user( self::factory()->user->create( [ 'role' => 'administrator' ] ) );
	}

	public function tear_down() {
		foreach ( $this->files as $file ) {
			if ( file_exists( $file ) ) {
				unlink( $file );
			}
		}
		parent::tear_down();
	}

	/**
	 * Writes a temporary file and returns its path.
	 *
	 * @param string $content File content.
	 * @return string
	 */
	private function tempFile( $content ) {
		$file          = wp_tempnam( 'lpb-test' );
		$this->files[] = $file;
		file_put_contents( $file, $content );

		return $file;
	}

	/**
	 * A minimal valid Lottie JSON animation.
	 *
	 * @return string
	 */
	private function lottieJSON() {
		return wp_json_encode(
			[
				'v'      => '5.7.4',
				'fr'     => 30,
				'ip'     => 0,
				'op'     => 60,
				'w'      => 100,
				'h'      => 100,
				'layers' => [],
			]
		);
	}

	/**
	 * The content of a zip archive.
	 *
	 * @param array $files File contents keyed by name.
	 * @return string
	 */
	private function zip( $files ) {
		$file = $this->tempFile( '' );
		$zip  = new ZipArchive();
		$zip->open( $file, ZipArchive::CREATE | ZipArchive::OVERWRITE );
		foreach ( $files as $name => $content ) {
			$zip->addFromString( $name, $content );
		}
		$zip->close();

		return file_get_contents( $file );
	}

	/**
	 * A minimal valid .lottie archive.
	 *
	 * @param string $folder Animations folder: animations (dotLottie 1) or a (dotLottie 2).
	 * @return string
	 */
	private function dotLottie( $folder = 'animations' ) {
		return $this->zip(
			[
				'manifest.json'      => '{"animations":[{"id":"one"}]}',
				"$folder/one.json" => $this->lottieJSON(),
			]
		);
	}

	public function test_json_and_lottie_uploads_are_allowed() {
		$mimes = get_allowed_mime_types();

		$this->assertSame( 'application/json', $mimes['json'] ?? null );
		$this->assertSame( 'application/json', $mimes['lottie'] ?? null );
	}

	public function test_lottie_json_is_accepted() {
		$result = wp_check_filetype_and_ext( $this->tempFile( $this->lottieJSON() ), 'anim.json' );

		$this->assertSame( 'json', $result['ext'] );
		$this->assertSame( 'application/json', $result['type'] );
	}

	public function test_dotlottie_zip_is_accepted() {
		$result = wp_check_filetype_and_ext( $this->tempFile( $this->dotLottie() ), 'anim.lottie' );

		$this->assertSame( 'lottie', $result['ext'] );
		$this->assertSame( 'application/json', $result['type'] );
	}

	public function test_dotlottie_2_archive_is_refused() {
		$result = wp_check_filetype_and_ext( $this->tempFile( $this->dotLottie( 'a' ) ), 'anim.lottie' );

		$this->assertFalse( $result['ext'] );
		$this->assertFalse( $result['type'] );
	}

	/**
	 * @dataProvider uploadHooks
	 *
	 * @param string $hook Filter WordPress runs before it handles the file.
	 */
	public function test_only_a_dotlottie_2_upload_gets_the_message( $hook ) {
		$upload = function ( $content, $name, $error = 0 ) use ( $hook ) {
			return apply_filters( $hook, [ 'name' => $name, 'tmp_name' => $this->tempFile( $content ), 'error' => $error ] )['error'];
		};

		$this->assertStringContainsString( 'dotLottie 2', $upload( $this->dotLottie( 'a' ), 'anim.lottie' ) );
		$this->assertStringContainsString( 'dotLottie 2', $upload( $this->dotLottie( 'a' ), 'ANIM.LOTTIE' ) );
		$this->assertSame( 0, $upload( $this->dotLottie(), 'anim.lottie' ) );
		$this->assertSame( 0, $upload( $this->lottieJSON(), 'anim.json' ) );
		$this->assertSame( 0, $upload( $this->dotLottie( 'a' ), 'archive.zip' ) );
		$this->assertSame( 'earlier error', $upload( $this->dotLottie( 'a' ), 'anim.lottie', 'earlier error' ) );
	}

	/**
	 * The filters that run before an upload is handled.
	 *
	 * @return array
	 */
	public function uploadHooks() {
		return [
			'form upload' => [ 'wp_handle_upload_prefilter' ],
			'sideload'    => [ 'wp_handle_sideload_prefilter' ],
		];
	}

	public function test_other_zip_archives_named_lottie_are_refused() {
		$archives = [
			'no manifest'       => [ 'evil.php' => '<?php echo 1;' ],
			'other manifest'    => [ 'manifest.json' => '{"name":"extension"}' ],
			'no animations'     => [ 'manifest.json' => '{"animations":[]}' ],
			'missing animation' => [ 'manifest.json' => '{"animations":[{"id":"one"}]}' ],
			'first is missing'  => [ 'manifest.json' => '{"animations":[{"id":"one"},{"id":"two"}]}', 'animations/two.json' => $this->lottieJSON() ],
			'active is missing' => [ 'manifest.json' => '{"activeAnimationId":"one","animations":[{"id":"two"},{"id":"one"}]}', 'animations/two.json' => $this->lottieJSON() ],
			'active not listed' => [ 'manifest.json' => '{"activeAnimationId":"x","animations":[{"id":"one"}]}', 'animations/x.json' => $this->lottieJSON() ],
			'junk animation'    => [ 'manifest.json' => '{"animations":[{"id":"one"}]}', 'animations/one.json' => 'junk', 'evil.php' => '<?php echo 1;' ],
			'broken manifest'   => [ 'manifest.json' => 'not json' ],
		];

		foreach ( $archives as $label => $files ) {
			$result = wp_check_filetype_and_ext( $this->tempFile( $this->zip( $files ) ), 'fake.lottie' );

			$this->assertFalse( $result['ext'], $label );
			$this->assertFalse( $result['type'], $label );
		}
	}

	/**
	 * @dataProvider rejectedFiles
	 *
	 * @param string $content  File content.
	 * @param string $filename Uploaded file name.
	 */
	public function test_non_lottie_files_are_refused( $content, $filename ) {
		$result = wp_check_filetype_and_ext( $this->tempFile( $content ), $filename );

		$this->assertFalse( $result['ext'] );
		$this->assertFalse( $result['type'] );
	}

	/**
	 * Uploads that must be refused.
	 *
	 * @return array
	 */
	public function rejectedFiles() {
		return [
			'html named .json'      => [ '<html><script>alert(1)</script></html>', 'evil.json' ],
			'plain JSON'            => [ '{"name":"not an animation"}', 'plain.json' ],
			'JSON list'             => [ '[1,2,3]', 'list.json' ],
			'layers not a list'     => [ '{"layers":"x","op":60}', 'odd.json' ],
			'php named .lottie'     => [ '<?php echo 1;', 'fake.lottie' ],
			'zip signature only'    => [ "PK\x03\x04" . str_repeat( "\0", 26 ), 'fake.lottie' ],
			'empty .lottie'         => [ '', 'empty.lottie' ],
			'upper case extension'  => [ '<svg onload=alert(1)>', 'EVIL.JSON' ],
		];
	}

	public function test_other_file_types_are_left_to_core() {
		$data = [
			'ext'             => 'txt',
			'type'            => 'text/plain',
			'proper_filename' => false,
		];

		$this->assertSame( $data, ( new Mimes() )->checkFileTypeAndExt( $data, $this->tempFile( 'hello' ), 'note.txt', null ) );
	}

	public function test_an_upload_limited_to_other_types_refuses_lottie_files() {
		$images = [ 'jpg|jpeg|jpe' => 'image/jpeg' ];

		foreach ( [ 'anim.json' => $this->lottieJSON(), 'anim.lottie' => $this->dotLottie() ] as $name => $content ) {
			$result = wp_check_filetype_and_ext( $this->tempFile( $content ), $name, $images );

			$this->assertFalse( $result['ext'], $name );
			$this->assertFalse( $result['type'], $name );
		}
	}

	public function test_an_upload_limited_to_json_accepts_a_lottie_json() {
		$result = wp_check_filetype_and_ext( $this->tempFile( $this->lottieJSON() ), 'anim.json', [ 'json' => 'application/json' ] );

		$this->assertSame( 'json', $result['ext'] );
	}

	public function test_json_allowed_by_another_plugin_is_left_to_core() {
		$file  = $this->tempFile( '{"name":"not an animation"}' );
		$core  = [
			'ext'             => 'json',
			'type'            => 'text/plain',
			'proper_filename' => false,
		];
		$allow = function ( $mimes ) {
			$mimes['json'] = 'text/plain';
			return $mimes;
		};

		$this->assertFalse( apply_filters( 'wp_check_filetype_and_ext', $core, $file, 'data.json', null, 'text/plain' )['ext'] );

		foreach ( [ 5, 20 ] as $priority ) {
			add_filter( 'upload_mimes', $allow, $priority );
			$this->assertSame( 'text/plain', get_allowed_mime_types()['json'] );
			$this->assertSame( $core, apply_filters( 'wp_check_filetype_and_ext', $core, $file, 'data.json', null, 'text/plain' ) );
			remove_filter( 'upload_mimes', $allow, $priority );
		}

		$this->assertFalse( apply_filters( 'wp_check_filetype_and_ext', $core, $file, 'data.json', null, 'text/plain' )['ext'] );
	}

	public function test_a_form_with_its_own_json_type_accepts_other_json() {
		$file = $this->tempFile( '{"name":"not an animation"}' );
		$html = $this->tempFile( '<html><script>alert(1)</script></html>' );
		$own  = [ 'json' => 'application/json' ];
		$core = [
			'ext'             => 'json',
			'type'            => 'application/json',
			'proper_filename' => false,
		];

		$this->assertSame( $core, apply_filters( 'wp_check_filetype_and_ext', $core, $file, 'data.json', $own, 'application/json' ) );
		$this->assertFalse( wp_check_filetype_and_ext( $html, 'evil.json', $own )['ext'] );
		$this->assertFalse( wp_check_filetype_and_ext( $file, 'data.json', get_allowed_mime_types() )['ext'] );
	}

	public function test_the_active_animation_of_an_archive_is_checked() {
		$archive = $this->zip(
			[
				'manifest.json'       => '{"activeAnimationId":"two","animations":[{"id":"one"},{"id":"two"}]}',
				'animations/two.json' => $this->lottieJSON(),
			]
		);

		$this->assertTrue( Mimes::isLottieFile( $this->tempFile( $archive ), 'lottie' ) );
	}

	public function test_lottie_json_with_a_byte_order_mark_is_accepted() {
		$result = wp_check_filetype_and_ext( $this->tempFile( "\xEF\xBB\xBF" . $this->lottieJSON() ), 'anim.json' );

		$this->assertSame( 'json', $result['ext'] );
		$this->assertFalse( Mimes::isLottieFile( $this->tempFile( "\xEF\xBB\xBF<html>" ), 'json' ) );
	}

	public function test_missing_file_is_not_a_lottie() {
		$this->assertFalse( Mimes::isLottieFile( '/no/such/file.json', 'json' ) );
		$this->assertFalse( Mimes::isLottieFile( '', 'json' ) );
		$this->assertFalse( Mimes::isLottieFile( null, 'lottie' ) );
	}
}
