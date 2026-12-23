const path = require('path');
const webpack = require('webpack');
const CopyWebpackPlugin = require('copy-webpack-plugin');

const phaserModule = path.join(__dirname, 'node_modules/phaser');
const phaser = path.join(phaserModule, 'build/custom/phaser-split.js');
const pixi = path.join(phaserModule, 'build/custom/pixi.js');
const p2 = path.join(phaserModule, 'build/custom/p2.js');

module.exports = {
 entry: {
  vendor: ['pixi', 'p2', 'phaser', 'webfontloader'],
  app: { import: './src/index.ts', dependOn: 'vendor' },
 },
 output: { filename: '[name].bundle.js', path: path.resolve(__dirname, 'dist'), publicPath: '/', clean: true },
 devServer: { hot: false, compress: true },
 plugins: [
  new webpack.DefinePlugin({ __DEV__: JSON.stringify(process.env.BUILD_DEV !== 'false') }),
  new CopyWebpackPlugin({ patterns: [
   { from: 'src/assets', to: 'assets' },
   { from: 'index.html', to: 'index.html' },
  ] }),
 ],
 module: { rules: [
  { test: /pixi\.js$/, use: { loader: 'expose-loader', options: { exposes: ['PIXI'] } } },
  { test: /phaser-split\.js$/, use: { loader: 'expose-loader', options: { exposes: ['Phaser'] } } },
  { test: /p2\.js$/, use: { loader: 'expose-loader', options: { exposes: ['p2'] } } },
  { test: /\.tsx?$/, use: 'ts-loader', exclude: /node_modules/ },
 ] },
 resolve: { extensions: ['.ts', '.js'], alias: { phaser, pixi, p2 }, fallback: { fs: false, net: false, tls: false } },
};
