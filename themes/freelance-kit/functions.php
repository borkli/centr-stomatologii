<?php
/**
 * Theme setup for Freelance Kit (Центр Стоматологии).
 *
 * @package FreelanceKit
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function freelance_kit_theme_version(): string {
	$style_path = get_theme_file_path( 'style.css' );
	$mtime      = file_exists( $style_path ) ? (string) filemtime( $style_path ) : '1.0.0';
	return '1.0-' . $mtime;
}

add_action(
	'after_setup_theme',
	static function (): void {
		add_theme_support( 'editor-styles' );
		add_editor_style( 'style.css' );
	}
);

add_action(
	'wp_enqueue_scripts',
	static function (): void {
		wp_enqueue_style(
			'freelance-kit-style',
			get_stylesheet_uri(),
			array(),
			freelance_kit_theme_version()
		);

		$js_path = get_theme_file_path( 'assets/js/frontend.js' );
		$js_ver  = file_exists( $js_path ) ? '1.0-' . (string) filemtime( $js_path ) : freelance_kit_theme_version();
		wp_enqueue_script(
			'freelance-kit-frontend',
			get_theme_file_uri( 'assets/js/frontend.js' ),
			array(),
			$js_ver,
			true
		);
	}
);

add_action(
	'enqueue_block_editor_assets',
	static function (): void {
		wp_enqueue_style(
			'freelance-kit-editor-style',
			get_stylesheet_uri(),
			array(),
			freelance_kit_theme_version()
		);
	}
);

add_action(
	'init',
	static function (): void {
		remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
		remove_action( 'wp_print_styles', 'print_emoji_styles' );
	}
);

/**
 * Keep the front-page browser tab title clean: just «Центр Стоматологии».
 */
add_filter(
	'pre_get_document_title',
	static function ( string $title ): string {
		if ( is_front_page() ) {
			return 'Центр Стоматологии';
		}
		return $title;
	}
);

/**
 * Output clean SEO meta description, canonical, Open Graph, JSON-LD Dentist schema, and SVG favicon.
 */
add_action(
	'wp_head',
	static function (): void {
		if ( ! is_front_page() ) {
			return;
		}
		$desc     = 'Бесплатный первичный приём стоматолога в Казани на пр. Камалеева, 34. Профессиональная чистка, имплантация, лечение кариеса, рассрочка 0%.';
		$og_image = get_theme_file_uri( 'assets/images/dental-centre/hero-treatment.webp' );
		$home_url = home_url( '/' );
		echo '<link rel="canonical" href="' . esc_url( $home_url ) . '">' . "\n";
		echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n";
		echo '<meta property="og:type" content="website">' . "\n";
		echo '<meta property="og:locale" content="ru_RU">' . "\n";
		echo '<meta property="og:title" content="Центр Стоматологии">' . "\n";
		echo '<meta property="og:description" content="' . esc_attr( $desc ) . '">' . "\n";
		echo '<meta property="og:image" content="' . esc_url( $og_image ) . '">' . "\n";
		$favicon_url = get_theme_file_uri( 'assets/images/dental-centre/favicon.png' );
		echo '<link rel="icon" type="image/png" sizes="64x64" href="' . esc_url( $favicon_url ) . '">' . "\n";
		echo '<link rel="apple-touch-icon" href="' . esc_url( $favicon_url ) . '">' . "\n";
		$schema = array(
			'@context'        => 'https://schema.org',
			'@type'           => 'Dentist',
			'name'            => 'Центр Стоматологии',
			'url'             => $home_url,
			'telephone'       => '+7-843-207-27-52',
			'email'           => 'centrstomat@mail.ru',
			'address'         => array(
				'@type'           => 'PostalAddress',
				'addressLocality' => 'Казань',
				'streetAddress'   => 'проспект Камалеева, 34',
				'addressCountry'  => 'RU',
			),
			'openingHours'    => array( 'Mo-Fr 08:00-20:00', 'Sa-Su 09:00-15:00' ),
			'image'           => $og_image,
		);
		echo '<script type="application/ld+json">' . wp_json_encode( $schema, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) . '</script>' . "\n";
	},
	5
);
