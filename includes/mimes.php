<?php
namespace LPB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'LPB\Mimes' ) ) {
	/**
	 * Lets users who can upload files add Lottie animations (.json and .lottie) to the media library.
	 *
	 * The file content is checked before WordPress accepts it: a .json file must be a Lottie
	 * animation and a .lottie file must be a dotLottie 1 archive. Anything else is refused.
	 */
	class Mimes {
		const MIME = 'application/json';

		/**
		 * Hooks the upload filters.
		 */
		public function __construct() {
			add_filter( 'upload_mimes', [ $this, 'uploadMimes' ] );
			add_filter( 'wp_check_filetype_and_ext', [ $this, 'checkFileTypeAndExt' ], 10, 5 );
			add_filter( 'wp_handle_upload_prefilter', [ $this, 'explainDotLottie2' ] );
			add_filter( 'wp_handle_sideload_prefilter', [ $this, 'explainDotLottie2' ] );
		}

		/**
		 * Says why a dotLottie 2 file is refused. Without this, WordPress only shows its general
		 * "not allowed to upload this file type" message.
		 *
		 * @param array $file The uploaded file: name, tmp_name, error and so on.
		 * @return array
		 */
		public function explainDotLottie2( $file ) {
			if ( ! is_array( $file ) || ! empty( $file['error'] ) || empty( $file['name'] ) || empty( $file['tmp_name'] ) ) {
				return $file;
			}

			$isLottie = 'lottie' === strtolower( pathinfo( (string) $file['name'], PATHINFO_EXTENSION ) );

			if ( $isLottie && is_readable( $file['tmp_name'] ) && 2 === self::dotLottieVersion( $file['tmp_name'] ) ) {
				$file['error'] = __( 'This .lottie file uses the dotLottie 2 format, which the Lottie Player can\'t play yet. Export the animation as Lottie JSON (.json) or dotLottie 1, then upload that file.', 'embed-lottie-player' );
			}

			return $file;
		}

		/**
		 * Adds the Lottie extensions to the allowed upload types.
		 *
		 * @param array $mimes Allowed mime types keyed by extension.
		 * @return array
		 */
		public function uploadMimes( $mimes ) {
			// + keeps the type another plugin already set for the same extension.
			return $mimes + [
				'json'   => self::MIME,
				'lottie' => self::MIME,
			];
		}

		/**
		 * Confirms the type of a .json or .lottie upload from its content.
		 *
		 * @param array       $data     Values for the extension, mime type, and corrected filename.
		 * @param string      $file     Full path to the uploaded file.
		 * @param string      $filename The name of the file.
		 * @param array|null  $mimes    Allowed mime types keyed by extension.
		 * @param string|bool $realMime The actual mime type or false if the type cannot be determined.
		 * @return array
		 */
		public function checkFileTypeAndExt( $data, $file, $filename, $mimes, $realMime = null ) {
			$ext = strtolower( pathinfo( (string) $filename, PATHINFO_EXTENSION ) );

			if ( ! in_array( $ext, [ 'json', 'lottie' ], true ) ) {
				return $data;
			}

			// This upload doesn't allow the type (an images-only form, for example): keep WordPress's refusal.
			if ( ! wp_check_filetype( (string) $filename, $mimes )['ext'] ) {
				return $data;
			}

			// Not a real Lottie animation, so refuse the upload.
			if ( ! self::isLottieFile( $file, $ext ) ) {
				// Another plugin or this form allows .json for its own files: WordPress's own check decides.
				if ( 'json' === $ext && $this->isAllowedElsewhere( (string) $filename, $mimes ) ) {
					return $data;
				}

				return [
					'ext'             => false,
					'type'            => false,
					'proper_filename' => false,
				];
			}

			return [
				'ext'             => $ext,
				'type'            => self::MIME,
				'proper_filename' => false,
			];
		}

		/**
		 * Whether the file type is allowed by something other than this plugin: the upload form's own
		 * list of types, or another upload_mimes filter.
		 *
		 * @param string     $filename The name of the file.
		 * @param array|null $mimes    Allowed mime types passed by the upload, if any.
		 * @return bool
		 */
		private function isAllowedElsewhere( $filename, $mimes ) {
			if ( empty( $mimes ) || get_allowed_mime_types() === $mimes ) {
				remove_filter( 'upload_mimes', [ $this, 'uploadMimes' ] );
				$mimes = get_allowed_mime_types();
				add_filter( 'upload_mimes', [ $this, 'uploadMimes' ] );
			}

			return (bool) wp_check_filetype( $filename, $mimes )['ext'];
		}

		/**
		 * Checks that the file really is a Lottie animation.
		 *
		 * @param string $file Full path to the uploaded file.
		 * @param string $ext  File extension, json or lottie.
		 * @return bool
		 */
		public static function isLottieFile( $file, $ext ) {
			if ( ! is_string( $file ) || '' === $file || ! is_readable( $file ) ) {
				return false;
			}

			if ( 'lottie' === $ext ) {
				return 1 === self::dotLottieVersion( $file ); // the bundled player can't play dotLottie 2
			}

			return self::isLottieJSON( (string) file_get_contents( $file ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
		}

		/**
		 * Checks that the text is a Lottie JSON animation: an object with layers and a frame range.
		 *
		 * @param string $json JSON text.
		 * @return bool
		 */
		private static function isLottieJSON( $json ) {
			// Some editors save a byte order mark first. Browsers skip it, json_decode() doesn't.
			$data = json_decode( preg_replace( '/^\xEF\xBB\xBF/', '', $json ), true );

			return is_array( $data ) && isset( $data['layers'], $data['op'] ) && is_array( $data['layers'] );
		}

		/**
		 * Finds the dotLottie version of a .lottie file: a zip whose manifest.json lists animations. The
		 * one the player starts with must be in the archive and really be a Lottie animation.
		 * dotLottie 1 keeps animations in animations/, dotLottie 2 in a/.
		 *
		 * @param string $file Full path to the uploaded file.
		 * @return int 1 or 2, or 0 when the file is not a dotLottie archive.
		 */
		private static function dotLottieVersion( $file ) {
			// A zip archive starts with this signature.
			if ( "PK\x03\x04" !== file_get_contents( $file, false, null, 0, 4 ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
				return 0;
			}

			list( $names, $manifest ) = self::readArchive( $file, 'manifest.json', MB_IN_BYTES );
			$manifest = json_decode( $manifest, true );

			if ( ! is_array( $manifest ) || empty( $manifest['animations'] ) || ! is_array( $manifest['animations'] ) ) {
				return 0;
			}

			$ids = [];
			foreach ( $manifest['animations'] as $animation ) {
				$ids[] = is_array( $animation ) && isset( $animation['id'] ) && is_string( $animation['id'] ) ? $animation['id'] : '';
			}

			// The player starts with the active animation, or else the first one. Only one file is ever read.
			$active = isset( $manifest['activeAnimationId'] ) && is_string( $manifest['activeAnimationId'] ) ? $manifest['activeAnimationId'] : $ids[0];
			$name = "animations/$active.json";

			if ( in_array( $active, $ids, true ) && in_array( $name, $names, true ) ) {
				return self::isLottieJSON( self::readArchive( $file, $name, 20 * MB_IN_BYTES )[1] ) ? 1 : 0;
			}

			foreach ( $ids as $id ) {
				if ( in_array( "a/$id.json", $names, true ) ) {
					return self::isLottieJSON( self::readArchive( $file, "a/$id.json", 20 * MB_IN_BYTES )[1] ) ? 2 : 0;
				}
			}

			return 0;
		}

		/**
		 * Reads the file names of a zip archive and the content of one file in it. Nothing is extracted to disk.
		 *
		 * @param string $file    Full path to the zip archive.
		 * @param string $entry   Name of the file to read.
		 * @param int    $maxSize Largest content to read, in bytes.
		 * @return array The list of file names, and the content ('' when missing or larger than $maxSize).
		 */
		private static function readArchive( $file, $entry, $maxSize ) {
			$names = [];
			$content = '';

			if ( class_exists( 'ZipArchive', false ) ) {
				$zip = new \ZipArchive();
				if ( true !== $zip->open( $file ) ) {
					return [ $names, $content ];
				}

				$count = $zip->count();
				for ( $i = 0; $i < $count; $i++ ) {
					$names[] = (string) $zip->getNameIndex( $i );
				}

				$content = (string) $zip->getFromName( $entry, $maxSize + 1 );
				$zip->close();

				return [ $names, strlen( $content ) > $maxSize ? '' : $content ];
			}

			// No zip extension: use the library WordPress ships for this case. It needs zlib.
			if ( ! function_exists( 'gzopen' ) ) {
				return [ $names, $content ];
			}

			require_once ABSPATH . 'wp-admin/includes/class-pclzip.php';
			$zip = new \PclZip( $file );
			$list = $zip->listContent();

			foreach ( is_array( $list ) ? $list : [] as $item ) {
				$names[] = $item['filename'];

				if ( $entry === $item['filename'] && $item['size'] <= $maxSize ) {
					$read = $zip->extract( PCLZIP_OPT_BY_NAME, $entry, PCLZIP_OPT_EXTRACT_AS_STRING );
					$content = isset( $read[0]['content'] ) ? (string) $read[0]['content'] : '';
				}
			}

			return [ $names, $content ];
		}
	}
	new Mimes();
}
