const webpack = require('webpack');
const { merge } = require('webpack-merge');
const MinimizerPlugin = require('minimizer-webpack-plugin');
const common = require('./webpack.common');

module.exports = merge(common, {
  mode: 'production',
  devtool: 'cheap-source-map',
  optimization: {
    minimizer: [new MinimizerPlugin()],
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env.NODE_ENV': JSON.stringify('production'),
      'process.env': JSON.stringify({ NODE_ENV: 'production' }),
      process: JSON.stringify({ env: { NODE_ENV: 'production' } }),
    }),
  ],
});
