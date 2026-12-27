const path = require('path');
const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');

const plugins = defaultConfig.plugins.filter(p => {
	if (Object.values(p).length === 2 && Object.values(p)?.[1]['filename'] && Object.values(p)?.[1]['filename'] === '[name]-rtl.css') {
		return false;
	}
	return true;
});

module.exports = {
	...defaultConfig,
	resolve: {
		...defaultConfig.resolve,
		// The shared components have their own node_modules; use this plugin's immer for both, so the bundle holds one copy
		alias: {
			...defaultConfig.resolve?.alias,
			immer$: path.resolve(__dirname, 'node_modules/immer')
		}
	},
	entry: {
		...defaultConfig.entry(),
		'admin/dashboard': './src/admin/dashboard.js'
	},
	plugins: [
		...plugins,
		new ESLintPlugin()
	],
	optimization: {}
};