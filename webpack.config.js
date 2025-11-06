const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const webpack = require("webpack");
// const CircularDependencyPlugin = require("circular-dependency-plugin");

module.exports = {
  cache: {
    type: "filesystem",
    buildDependencies: {
      config: [__filename],
    },
  },
  mode: "development",
  entry: "./index.web.js",
  target: "web",
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "bundle.js",
    libraryTarget: "commonjs", // ✅ add this line
    globalObject: "this", // 👈 important
    publicPath: "/", // <--- add this
  },

  // optimization: {
  //   splitChunks: {
  //     chunks: "all",
  //   },
  // },

  module: {
    rules: [
      // ✅ SVG as React Components
      {
        test: /react-native-tab-view[\\/].*\.js$/,
        type: "javascript/auto",
      },
      {
        test: /\.(js|jsx|ts|tsx)$/,
        include: [
          path.resolve(__dirname, "src"),
          path.resolve(__dirname, "node_modules/react-native-tab-view"), // <-- add this line
          path.resolve(
            __dirname,
            "node_modules/@react-navigation/material-top-tabs"
          ),
        ],
        use: {
          loader: "babel-loader",
        },
      },

      {
        test: /\.svg$/,
        issuer: /\.[jt]sx?$/,
        use: ["@svgr/webpack"],
      },

      // ✅ PNG, JPG, GIF as static assets
      {
        test: /\.(png|jpe?g|gif)$/i,
        type: "asset/resource",
        generator: {
          filename: "assets/[name]-[hash][ext]", // ✅ Add a unique hash
        },
      },

      // ✅ JS, TS, JSX, TSX transpilation
      {
        test: /\.(js|jsx|ts|tsx)$/,
        exclude:
          /node_modules\/(?!(@expo\/html-elements|@gluestack-ui\/.*|react-native-svg|react-native|reactotron-react-native))/,
        use: "babel-loader",
      },

      // ✅ react-native-web internal support
      {
        test: /\.js$/,
        include: /node_modules\/@react-native\/assets-registry/,
        use: [
          path.resolve(__dirname, "ignore-types-loader.js"),
          "babel-loader",
        ],
      },
      {
        test: /\.m?js$/,
        resolve: {
          fullySpecified: false,
        },
      },
      {
        test: /\.(js|jsx|ts|tsx)$/,
        use: {
          loader: "babel-loader",
          options: {
            sourceType: "unambiguous", // 🔥 Add this line
            presets: [
              "@babel/preset-env", // 🔁 Add this if not present for proper module handling
              "@babel/preset-react",
            ],
            plugins: ["@babel/plugin-proposal-class-properties"],
          },
        },
      },
      {
        test: /\.(ttf|woff|woff2|eot|otf)$/,
        type: "asset/resource",
        generator: {
          filename: "fonts/[name]",
        },
      },
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },

      // all files with a `.ts` or `.tsx` extension will be handled by `ts-loader`
      // { test: /\.tsx?$/, loader: "ts-loader" },
    ],
  },

  plugins: [
    new HtmlWebpackPlugin({
      template: "./index.html",
    }),
    new webpack.DefinePlugin({
      __DEV__: JSON.stringify(true),
      "process.env": JSON.stringify({}),
    }),
    new webpack.ProvidePlugin({
      process: "process/browser",
    }),

    // new CircularDependencyPlugin({
    //   exclude: /node_modules/,
    //   failOnError: true,
    // }),
  ],

  resolve: {
    fallback: {
      crypto: require.resolve("crypto-browserify"),
      process: require.resolve("process/browser"),
      exports: false,
      fs: false,
      path: false,
      util: false,
    },
    alias: {
      assets: path.resolve(__dirname, "assets"),
      "lodash-es": "lodash",
      "react-native$": "react-native-web",
      "react-native-share": false,
      "react-native-autocomplete-dropdown": false,
      "react-native-date-picker": false,
      "react-native-youtube-iframe": false,
      "react-native-view-shot": false,
      "react-native-three-dots-loader": false,
      "react-native-maps": false,
      "react-native-fs": false,
      "@react-native-community/blur": false,
      "react-native-inappbrowser-reborn": false,
      "@10play/tentap-editor": false,
      "react-native-google-mobile-ads": false,
      "react-native-adapty": false,
      "rn-emoji-keyboard": false,
      "react-i18next": path.resolve(__dirname, "src/i18nMock.ts"),
      i18next: path.resolve(__dirname, "src/i18next.ts"),
      "react-native-linear-gradient": "react-native-web-linear-gradient",
      "@babel/runtime/helpers/esm/extends": path.resolve(
        __dirname,
        "mocks/extends.js"
      ),
      "../Utilities/Platform": path.resolve(
        __dirname,
        "node_modules/react-native-web/dist/exports/Platform"
      ),
      "../../../../Libraries/Utilities/Platform": path.resolve(
        __dirname,
        "node_modules/react-native-web/dist/exports/Platform"
      ),
      "./RCTNetworking": path.resolve(__dirname, "mocks/RCTNetworking.js"),
      crypto: false,
      "react-native-video": "@creationdose/react-native-web-video",
    },
    extensions: [".web.js", ".js", ".jsx", ".ts", ".tsx"],
    fullySpecified: false,
    mainFields: ["browser", "module", "main"],
  },

  devServer: {
    static: path.join(__dirname, "dist"),
    compress: true,
    port: 9000,
  },
};
