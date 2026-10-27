const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const glob = require("glob");
const path = require("path");
const prefixSelector = require("postcss-prefix-selector");
const TerserPlugin = require("terser-webpack-plugin");
const autoprefixer = require("autoprefixer");

exports.common = {
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
    extensions: [".ts", ".js"],
  },
  entry: {
    // 'Bodi/shop/js/UpdatePopup': path.resolve(__dirname, './src/Bodi/Shop/index.js'),
    // 'Bodi/shop/Label/PromoTag': path.resolve(__dirname, './src/Bodi/Shop/Label/index.js'),
    // "Bodi/retail/js/shoporder": path.resolve(
    //   __dirname,
    //   "./src/Bodi/retail/index.js",
    // ),
    // 'setting/setting': path.resolve(__dirname, './src/setting/index.js'),
    // 'Accounting/expense': path.resolve(__dirname, './src/Accounting/expense/index.js'),
    // "Bakery/index": path.resolve(__dirname, "./src/Bakery/index.js"),
    // "production/production": path.resolve(__dirname, "./src/production/index.js"),
    // "Recipes/recipe": path.resolve(__dirname, "./src/Recipes/index.js"),
    // "manager/purchase": path.resolve(__dirname, "./src/manager/index.js"),
    // "Tasks/task": path.resolve(__dirname, "./src/Task/index.ts"),
    "bodiforbusiness/retail/retail": path.resolve(__dirname, "./src/bodiforbusiness/index.ts"),
    // "collection/js/addon": path.resolve(__dirname, "./src/collection/index.ts"),
    // "retail/js/addon": path.resolve(__dirname, "./src/retail/index.ts"),
  },
  output: {
    path: path.resolve(__dirname, ".."),
    filename: "[name].js",
    // sourceMapFilename: "_dev/src/[name].[contenthash].js.map",
  },
  externals: {
    jquery: "$",
    Calculation: "Calculation",
  },
  optimization: {
    minimize: false,
    // minimizer: [
    //   new TerserPlugin({
    //     terserOptions: {
    //       mangle: false,
    //       compress: {
    //         dead_code: true,
    //         unused: true,
    //       },
    //       format: {
    //         beautify: true,
    //         comments: false,
    //         ascii_only: false,
    //       },
    //     },
    //     extractComments: false,
    //   }),
    // ],
  },
};

exports.loadCSS = {
  module: {
    rules: [{ test: /\.css$/, use: ["style-loader", "css-loader"] }],
  },
};
exports.extractCSS = ({ options = {}, loaders = [] } = {}) => {
  return {
    module: {
      rules: [
        {
          test: /\.css$/,
          use: [
            { loader: MiniCssExtractPlugin.loader, options },
            {
              loader: "css-loader",
              options: {
                sourceMap: false,
              },
            },
          ].concat(loaders),
          sideEffects: true,
        },
        {
          test: /\.(scss)$/,
          use: [
            {
              // Adds CSS to the DOM by injecting a `<style>` tag
              loader: "style-loader",
            },
            {
              // Interprets `@import` and `url()` like `import/require()` and will resolve them
              loader: "css-loader",
            },
            {
              // Loader for webpack to process CSS with PostCSS
              loader: "postcss-loader",
              options: {
                postcssOptions: (loaderContext) => {
                  const plugins = [autoprefixer];
                  // only scope Bootstrap, not your own SCSS
                  if (
                    loaderContext.resourcePath.includes(
                      "node_modules/bootstrap",
                    )
                  ) {
                    plugins.push(
                      autoprefixer({
                        prefix: ".bs-scope",
                        transform(prefix, selector, prefixed) {
                          // :root / html / body rules apply to the scope element itself
                          if ([":root", "html", "body"].includes(selector))
                            return prefix;
                          // the backdrop is appended to <body>, outside your component
                          if (selector.startsWith(".modal-backdrop"))
                            return selector;
                          return prefixed;
                        },
                      }),
                    );
                  }
                  return { plugins };
                },
              },
            },
            {
              // Loads a SASS/SCSS file and compiles it to CSS
              loader: "sass-loader",
              options: {
                sourceMap: false,
                sassOptions: {
                  // Optional: Silence Sass deprecation warnings. See note below.
                  silenceDeprecations: [
                    "import",
                    "global-builtin",
                    "color-functions",
                    "if-function",
                  ],
                },
              },
            },
          ],
        },
      ],
    },
    plugins: [
      new MiniCssExtractPlugin({
        filename: (pathData) => {
          return pathData.chunk.name.replace("/js/", "/css/") + ".css";
        },
      }),
    ],
  };
};
const prefixMap = {
  ProductPopup: "#product-popup",
  SelectPopup: "#select-popup",
};
exports.tailwind = () => ({
  loader: "postcss-loader",
  options: {
    postcssOptions: (loaderContext) => {
      const file = loaderContext.resourcePath;
      const fileNameNoExt = path.basename(file, path.extname(file)); // "index"
      const match = Object.keys(prefixMap).find((key) => file.includes(key));
      const prefix = match ? prefixMap[match] : `#${fileNameNoExt}`;

      return {
        plugins: [
          ...(prefix ? [prefixSelector({ prefix, exclude: [prefix] })] : []),
        ],
      };
    },
  },
});
exports.bootstrap = () => ({
  loader: "postcss-loader",
});

exports.loadJavaScript = () => ({
  module: {
    rules: [
      {
        test: /\.js$/,
        include: path.join(__dirname, "src"),
        use: "babel-loader",
      },
      {
        test: /\.ts$/,
        include: path.join(__dirname, "src"),
        use: "ts-loader",
      },
    ],
  },
});
exports.preact = () => ({
  presets: [
    [
      "@babel/preset-react",
      {
        runtime: "automatic",
        importSource: "preact",
      },
    ],
  ],
});
exports.generateSourceMaps = ({ type }) => ({ devtool: type });
