module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.resolve.extensions = [
        ".tsx", ".ts", ".js", ".jsx", ".json"
      ];
      return webpackConfig;
    },
  },
};
