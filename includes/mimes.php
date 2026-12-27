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
	 * animation and a .lottie file must be a dotLottie archive. Anything else is refused.
	 */
	class Mimes {
		const MIME = 'application/json';

		/**
		 * Hooks the upload filters.
		 */
		public function __construct() {
			add_filter( 'upload_mimes', [ $this, 'uploadMimes' ] );
			add_filter( 'wp_check_filetype_and_ext', [ $this, 'checkFileTypeAndExt' ], 10, 5 );
		}

		/**
		 * Adds the Lottie extensions to the allowed upload types.
		 *
		 * @param array $mimes Allowed mime types keyed by extension.
		 * @return array
		 */
		public function uploadMimes( $mimes ) {
			$mimes['json'] = self::MIME;
			$mimes['lottie'] = self::MIME;
			return $mimes;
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
				return self::isDotLottie( $file );
			}

			// A Lottie JSON animation is an object with layers and a frame range.
			$data = json_decode( (string) file_get_contents( $file ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents

			return is_array( $data ) && isset( $data['layers'], $data['op'] ) && is_array( $data['layers'] );
		}

		/**
		 * Checks that a .lottie file is a dotLottie archive: a zip whose manifest.json lists at least
		 * one animation that is also in the archive. Any other zip is refused.
		 *
		 * @param string $file Full path to the uploaded file.
		 * @return bool
		 */
		private static function isDotLottie( $file ) {
			// A zip archive starts with this signature.
			if ( "PK\x03\x04" !== file_get_contents( $file, false, null, 0, 4 ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
				return false;
			}

			list( $names, $manifest ) = self::readArchive( $file );
			$manifest = json_decode( $manifest, true );

			if ( ! is_array( $manifest ) || empty( $manifest['animations'] ) || ! is_array( $manifest['animations'] ) ) {
				return false;
			}

			foreach ( $manifest['animations'] as $animation ) {
				$id = is_array( $animation ) && isset( $animation['id'] ) && is_scalar( $animation['id'] ) ? (string) $animation['id'] : '';

				// dotLottie 1 keeps animations in animations/, dotLottie 2 in a/.
				if ( '' !== $id && array_intersect( [ "animations/$id.json", "a/$id.json" ], $names ) ) {
					return true;
				}
			}

			return false;
		}

		/**
		 * Reads the file names and the manifest.json of a zip archive. Nothing is extracted to disk.
		 *
		 * @param string $file Full path to the zip archive.
		 * @return array The list of file names, and the manifest content ('' when missing or over 1 MB).
		 */
		private static function readArchive( $file ) {
			$names = [];
			$manifest = '';
			$maxSize = 1048576;

			if ( class_exists( 'ZipArchive', false ) ) {
				$zip = new \ZipArchive();
				if ( true !== $zip->open( $file ) ) {
					return [ $names, $manifest ];
				}

				$count = $zip->count();
				for ( $i = 0; $i < $count; $i++ ) {
					$names[] = (string) $zip->getNameIndex( $i );
				}

				$manifest = (string) $zip->getFromName( 'manifest.json', $maxSize + 1 );
				$zip->close();

				return [ $names, strlen( $manifest ) > $maxSize ? '' : $manifest ];
			}

			// No zip extension: use the library WordPress ships for this case. It needs zlib.
			if ( ! function_exists( 'gzopen' ) ) {
				return [ $names, $manifest ];
			}

			require_once ABSPATH . 'wp-admin/includes/class-pclzip.php';
			$zip = new \PclZip( $file );
			$entries = $zip->listContent();

			foreach ( is_array( $entries ) ? $entries : [] as $entry ) {
				$names[] = $entry['filename'];

				if ( 'manifest.json' === $entry['filename'] && $entry['size'] <= $maxSize ) {
					$content = $zip->extract( PCLZIP_OPT_BY_NAME, 'manifest.json', PCLZIP_OPT_EXTRACT_AS_STRING );
					$manifest = isset( $content[0]['content'] ) ? (string) $content[0]['content'] : '';
				}
			}

			return [ $names, $manifest ];
		}
	}
	new Mimes();
}
