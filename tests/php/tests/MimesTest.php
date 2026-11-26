<?php
/**
 * Lottie uploads: allowed types and the content check.
 *
 * @package LPB
 */

use LPB\Mimes;

/**
 * .json and .lottie are allowed in the media library, but only when the file really is a
 * Lottie animation: a JSON animation, or a .lottie zip archive.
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
		$result = wp_check_filetype_and_ext( $this->tempFile( "PK\x03\x04" . str_repeat( "\0", 26 ) ), 'anim.lottie' );

		$this->assertSame( 'lottie', $result['ext'] );
		$this->assertSame( 'application/json', $result['type'] );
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

	public function test_missing_file_is_not_a_lottie() {
		$this->assertFalse( Mimes::isLottieFile( '/no/such/file.json', 'json' ) );
		$this->assertFalse( Mimes::isLottieFile( '', 'json' ) );
		$this->assertFalse( Mimes::isLottieFile( null, 'lottie' ) );
	}
}
