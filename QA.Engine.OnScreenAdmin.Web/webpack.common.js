const path = require('path');

module.exports = {
  entry: {
    main: './ClientApp/index.js',
  },
  output: {
    filename: '[name].js',
    path: path.resolve(__dirname, 'wwwroot/dist'),
    publicPath: '/dist/',
  },
  resolve: {
    extensions: ['.js', '.jsx'],
    modules: [
      'node_modules',
      path.resolve(__dirname, 'ClientApp'),
    ],
    alias: {
      '@babel/runtime/core-js': '@babel/runtime-corejs2/core-js',
      '@babel/runtime/helpers/builtin': path.resolve(__dirname, 'node_modules/@babel/runtime/helpers'),
    },
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.(jpg|jpeg|png|gif|svg|woff|woff2|eot|ttf|otf)$/,
        type: 'asset',
      },
    ],
  },
  optimization: {
    splitChunks: {
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendor',
          chunks: 'all',
          enforce: true,
        },
      },
    },
  },
};
